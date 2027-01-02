import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {palaceAnchor} from './anchor.mjs'
let inside=false,opening=null
const ranges=[]
export function retailScope(o,glass,fn){
 if(o.index!==1||!new URLSearchParams(location.search).has('palaceP2'))return fn()
 if(opening||o.w!==3.35||o.hi!==4.85||o.lo!==.3||!o.omega)throw Error('V41 bay changed')
 opening={o,glass};inside=true
 try{return fn()}finally{inside=false}
}
export function markBay(g){if(inside)g.userData.retailSlot=true}
export function retainRanges(mesh,list){
 let start=0
 for(const g of list){
  const count=g.attributes.position.count
  if(g.userData.retailSlot)ranges.push({mesh,start,count})
  start+=count
 }
}
export async function install({scene,wgroup,worldEN}){
 if(!opening||!ranges.length)throw Error('Requires exact V41 retail')
 const grade=wgroup.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade
 const basis=palaceAnchor(worldEN,grade),inverse=basis.clone().invert()
 const glb=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./palace-p2/insert.glb')
 const group=glb.scene
 group.name='P2 retail only';group.matrixAutoUpdate=false;group.matrix.copy(basis)
 const bounds=new T.Box3().setFromObject(group)
 if(bounds.min.y<.2999||bounds.max.y>4.851||bounds.max.z>-.1||bounds.min.z<-.84||Math.max(-bounds.min.x,bounds.max.x)>1.676)throw Error('Insert outside opening')
 const edits=[],prior=new T.Box3(),v=new T.Vector3()
 for(const {mesh,start,count} of ranges){
  const pos=mesh.geometry.attributes.position
  if(!wgroup.children.includes(mesh)||mesh.geometry.index||count%3)throw Error('Incompatible source batch')
  for(let i=start;i<start+count;i++)prior.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(inverse))
  edits.push({pos,start,original:pos.array.slice(start*3,(start+count)*3)})
 }
 if(prior.min.x< -1.8||prior.max.x>1.8||prior.max.z>.02||prior.min.y<.21||prior.max.y>4.94)throw Error('Unexpected source extent '+JSON.stringify(prior))
 const luminous=[],tinted=[]
 group.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(m.name==='Glass'){
   // Keep only exterior-facing triangles. V39 is double sided, so another
   // back sheet would apply the native Fresnel attenuation twice.
   const g=o.geometry,n=g.attributes.normal,idx=g.index.array,visible=[]
   for(let i=0;i<idx.length;i+=3)if(n.getZ(idx[i])>.99)visible.push(idx[i],idx[i+1],idx[i+2])
   if(visible.length!==18)throw Error('Expected three display panes')
   g.setIndex(visible);o.material=opening.glass;m.dispose()
  }else{
   if(m.name==='Luminous trim'||m.name==='Ruby')luminous.push([m,m.name==='Ruby'])
   else if(['Ivory','Oak','Satin brass','Brushed silver','Dial','Indigo','Velour'].includes(m.name)){
    // Local case-light falloff only. No scene-wide point lights or extra probes.
    const falloff={value:0};tinted.push(falloff)
    m.customProgramCacheKey=()=> 'P2case'
    m.onBeforeCompile=s=>{
     s.uniforms.p2Gain=falloff
     s.vertexShader='varying vec3 casePoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncasePoint=position;')
     s.fragmentShader='varying vec3 casePoint;uniform float p2Gain;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
       float u=mod(casePoint.x+.52,1.04)-.52;
       vec3 L=vec3(-u,2.48-casePoint.y,-.514-casePoint.z);
       float attenuation=1./(.74+dot(L,L));
       float cosineP=max(0.,dot(normalize(mat3(viewMatrix)*mat3(p2Basis)*L),normal));
       reflectedLight.directDiffuse+=p2Gain*diffuseColor.rgb*vec3(1.,.77,.52)*attenuation*(.21+.79*cosineP);
      `)
     s.uniforms.p2Basis={value:basis};s.fragmentShader='uniform mat4 p2Basis;\n'+s.fragmentShader
    }
   }
  }
 })
 scene.add(group);group.updateMatrixWorld(true)
 const ray=new T.Raycaster(),depths=[]
 for(const x of [-1.04,0,1.04]){
  ray.set(new T.Vector3(x,1.7,2).applyMatrix4(basis),new T.Vector3(0,0,-1).transformDirection(basis))
  const hit=ray.intersectObject(group,true)[0]
  if(hit?.object.material!==opening.glass||Math.abs(hit.distance-2.304)>.005)throw Error('Missing recessed pane')
  depths.push(hit.distance-2)
 }
 const interior=[]
 for(const x of [-1.13,0,1.08]){
  ray.set(new T.Vector3(x,2.1,2).applyMatrix4(basis),new T.Vector3(0,0,-1).transformDirection(basis))
  const h=ray.intersectObject(group,true).find(q=>q.object.material!==opening.glass)
  if(!h||h.distance>2.84)throw Error('Cabinet beyond native backing')
  interior.push(h.distance-2)
 }
 const audit={interior,grade,old:prior,insert:bounds,depths,oldTriangles:edits.reduce((s,e)=>s+e.original.length/9,0),ranges:ranges.length,anchor:basis.toArray()}
 function set(on){
  for(const {pos,start,original} of edits){
   if(on){
    // Degenerate just the matched contiguous V41 runs, in place. Keep
    // position allocation, material order, all unrelated data and bounds.
    const collapsed=original.subarray(0,3)
    for(let i=0;i<original.length;i+=3)pos.array.set(collapsed,start*3+i)
   }else pos.array.set(original,start*3)
   pos.needsUpdate=true
  }
  group.visible=on
 }
 set(true)
 function mode(m){
  for(const f of tinted)f.value=m==='day'?.41:1.07
  for(const [a,sign] of luminous)a.emissiveIntensity=sign?(m==='day'?.55:1.38):(m==='day'?.44:1.07)
 }
 return {audit,set,mode}
}
