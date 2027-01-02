// Review only. Track WebGL allocations from context creation, including Three's
// fallback images and render targets. No per-draw readbacks or GPU timers.
import * as T from 'three'
import {bundFrame,fromWorld} from './bund-frame.js'

export function bytesAt(w,h,d,block,bytes){
 return Math.ceil(w/block)*Math.ceil(h/block)*d*bytes
}
export function instrument(canvas){
 const get=canvas.getContext.bind(canvas)
 let meter
 canvas.getContext=(...args)=>{
  const gl=get(...args)
  if(gl&&args[0]==='webgl2'&&!meter)meter=observe(gl)
  return gl
 }
 return ()=>meter
}
function observe(gl){
 const live=new Map(),bound=new Map(),targets=new Map(),issues=new Set()
 const formats=new Map()
 for(const [bytes,names] of [[1,'R8 RED ALPHA'],[2,'RG8 R16F DEPTH_COMPONENT16'],[3,'RGB RGB8 SRGB8'],
 [4,'RGBA RGBA8 SRGB8_ALPHA8 RG16F R32F DEPTH_COMPONENT24 DEPTH_COMPONENT32F DEPTH24_STENCIL8'],
 [6,'RGB16F'],[8,'RGBA16F RG32F'],[16,'RGBA32F']])
  for(const name of names.split(' '))formats.set(gl[name],[name,1,bytes])
 for(const [id,name,size] of [[36492,'BC7',16],[36493,'BC7_SRGB',16],[33776,'BC1',8],[33779,'BC3',16],
 [37492,'ETC2_RGB',8],[37493,'ETC2_SRGB',8],[37496,'ETC2_RGBA',16],[37497,'ETC2_SRGBA',16],
 [37808,'ASTC4',16],[37840,'ASTC4_SRGB',16]])formats.set(id,[name,4,size])
 let unit=gl.TEXTURE0,fb=null,frame
 function hook(name,fn){
  const original=gl[name].bind(gl)
  gl[name]=(...args)=>{const result=original(...args);fn(...args);return result}
 }
 const cube=t=>t>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z
 const key=t=>unit+'/'+(cube(t)?gl.TEXTURE_CUBE_MAP:t)
 hook('activeTexture',u=>unit=u)
 hook('bindTexture',(t,obj)=>bound.set(key(t),obj))
 hook('deleteTexture',obj=>live.delete(obj))
 function alloc(t,level,f,w,h,d=1,type){
  const obj=bound.get(key(t))
  if(!obj||!formats.has(f)||!(w*h*d>0)||([gl.RGBA,gl.RGB].includes(f)&&type!==gl.UNSIGNED_BYTE)){
   issues.add('unknown allocation '+[t,level,f,w,h,d,type]);return
  }
  if(!live.has(obj))live.set(obj,new Map())
  const [name,b,n]=formats.get(f)
  live.get(obj).set(t+'/'+level,{t,level,f,w,h,d,type,name,bytes:bytesAt(w,h,d,b,n)})
 }
 function chain(t,levels,f,w,h,d=1,type,start=0){
  for(let i=start;i<levels;i++){
   const shrink=n=>Math.max(1,n>>i)
   alloc(t,i,f,shrink(w),shrink(h),t===gl.TEXTURE_3D?shrink(d):d,type)
  }
 }
 hook('texStorage2D',(t,...a)=>{
  if(t===gl.TEXTURE_CUBE_MAP)for(let i=0;i<6;i++)chain(gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,...a)
  else chain(t,...a)
 })
 hook('texStorage3D',chain)
 hook('texImage2D',(...a)=>{
  const [t,l,f,w,h,src]=a
  if(a.length===6)alloc(t,l,f,src.width,src.height,1,h)
  else alloc(t,l,f,w,h,1,a[7])
 })
 hook('texImage3D',(...a)=>alloc(...a.slice(0,6),a[8]))
 hook('compressedTexImage2D',(t,l,f,w,h)=>alloc(t,l,f,w,h))
 hook('compressedTexImage3D',(t,l,f,w,h,d)=>alloc(t,l,f,w,h,d))
 hook('copyTexImage2D',(t,l,f,x,y,w,h)=>alloc(t,l,f,w,h))
 hook('generateMipmap',target=>{
  const images=live.get(bound.get(key(target)))
  if(!images)return issues.add('missing mip source')
  for(const {t,level,f,w,h,d,type} of [...images.values()])if(!level)
   chain(t,1+Math.floor(Math.log2(Math.max(w,h,t===gl.TEXTURE_3D?d:1))),f,w,h,d,type,1)
 })
 function textures(){
  const formats={},out={textures:live.size,bytes:0,formats}
  for(const images of live.values())for(const {name,level,bytes} of images.values()){
   const group=formats[name]??={bytes:0,imagesByMip:{}}
   out.bytes+=bytes;group.bytes+=bytes
   group.imagesByMip[level]=(group.imagesByMip[level]||0)+1
  }
  return out
 }
 hook('bindFramebuffer',(target,obj)=>{
  if(target!==gl.READ_FRAMEBUFFER)fb=obj
  if(obj&&!targets.has(obj))targets.set(obj,'target'+targets.size)
 })
 for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])
  hook(fn,(mode,...args)=>{
   if(!frame)return
   const name=fb?targets.get(fb):'canvas'
   let pass=frame.passes.at(-1)
   if(!pass||pass.name!==name)frame.passes.push(pass={name,calls:0,triangles:0})
   const n=args[fn.includes('Arrays')?1:0],instances=fn.endsWith('Instanced')?args.at(-1):1
   pass.calls++
   pass.triangles+=instances*(mode===gl.TRIANGLES?Math.floor(n/3):
    mode===gl.TRIANGLE_FAN||mode===gl.TRIANGLE_STRIP?Math.max(n-2,0):0)
  })
 return {
  begin(){frame={passes:[],before:textures()}},
  end(info){
   const out={...frame,after:textures(),issues:[...issues],glError:gl.getError(),three:{...info.render}}
   for(const k of ['calls','triangles'])out[k]=frame.passes.reduce((a,p)=>a+p[k],0)
   frame=null
   return out
  }
 }
}
const deg=180/Math.PI
export function sights(cam,canvas,tops){
 const [east,south,y]=fromWorld(...cam.position.toArray())
 return bundFrame.heroes.map(({id,name,roofOrAxisXZ:[e,s],publishedOrMappedHeight:h})=>{
  const expected=[Math.atan2(e-east,south-s)*deg,Math.atan2(h-y,Math.hypot(e-east,s-south))*deg]
  const tag=tops.get(id)
  if(!tag?.mesh?.visible)return {id,name,expected,missing:true}
  const m=new T.Matrix4()
  tag.mesh.getMatrixAt(tag.i,m)
  const top=new T.Vector3(0,.5,0).applyMatrix4(m).applyMatrix4(tag.mesh.matrixWorld)
  const p=top.clone().project(cam)
  const pixel=[(1+p.x)*canvas.width/2,(1-p.y)*canvas.height/2]
  const ray=new T.Vector3(2*pixel[0]/canvas.width-1,1-2*pixel[1]/canvas.height,.5)
   .unproject(cam).sub(cam.position).normalize()
  const measured=[Math.atan2(-ray.x,ray.z)*deg,Math.asin(ray.y)*deg]
  return {id,name,expected,top:top.toArray(),pixel,onScreen:Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=1,
   measured,error:measured.map((v,i)=>Math.abs((v-expected[i]+540)%360-180))}
 })
}
export function support(scene,cam){
 const caster=new T.Raycaster(cam.position,new T.Vector3(0,-1,0),0,2.5)
 const objects=[]
 scene.traverseVisible(o=>{if(o.isMesh&&o.material.visible)objects.push(o)})
 const hit=caster.intersectObjects(objects,false)[0]
 return hit?.distance??null
}
