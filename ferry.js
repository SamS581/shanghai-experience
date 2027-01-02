import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {ferryTerminalPose} from './bund-frame.js'

// Vessel local -Z forward, upper walking surface Y=0, origin amidships.
// Leave 12.5 m from each terminal reference to the provisional centre.
export function crossing(t){
 const {world,heading}=ferryTerminalPose(t)
 const distance=Math.hypot(...ferryTerminalPose(1).world.map((v,i)=>v-ferryTerminalPose(0).world[i]))
 const u=Math.max(0,Math.min(1,t)), inset=12.5*(1-2*u*u*(3-2*u))
 return {x:world[0]+Math.sin(heading)*inset,z:world[2]-Math.cos(heading)*inset,yaw:-heading,distance}
}
// Only the existing folded tour compresses the geographic chord into 600 m.
const start=crossing(0)
export function legacyDeckZ(t){
 const p=crossing(t)
 return -600*Math.hypot(p.x-start.x,p.z-start.z)/(start.distance-25)
}
function paint(color,roughness=.42,metalness=.1,options={}){
 return new T.MeshStandardMaterial({color,roughness,metalness,...options})
}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function tread(){
 const map=texture(512,512,g=>{
  let seed=71
  g.fillStyle='#748080';g.fillRect(0,0,512,512)
  for(let i=0;i<45000;i++){
   seed=Math.imul(seed,1664525)+1013904223>>>0
   g.fillStyle=seed&1?'#ffffff23':'#20282938'
   g.fillRect(seed>>>23,seed>>10&511,2,2)
  }
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
   g.save();g.translate(16+32*i,16+32*j);g.rotate((i+j)%2?.78:-.78)
   g.fillStyle='#465152';g.fillRect(-10,-2,21,6)
   g.fillStyle='#9eacab';g.fillRect(-11,-3,21,4);g.restore()
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 return paint(0xffffff,.64,.21,{map,bumpMap:map,bumpScale:.027})
}
function kit(){
 const root=new T.Group(),parts=new Map()
 function add(m,g,x,y,z,rotation){
  if(g.index)g=g.toNonIndexed()
  if(rotation)g.applyQuaternion(rotation)
  g.translate(x,y,z)
  if(!parts.has(m))parts.set(m,[])
  parts.get(m).push(g)
 }
 function slab(m,x,y,z,w,h,d,r=0){
  const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
  if(m.bumpMap){
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX()*w,uv.getY()*d)
  }
  add(m,g,x,y,z)
 }
 function pipe(m,a,b,r=.025){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  add(m,new T.CylinderGeometry(r,r,v.length(),10),...a.map((n,i)=>(n+b[i])/2),
   new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 }
 function finish(){
  for(const [m,list] of parts){
   const mesh=new T.Mesh(mergeGeometries(list),m)
   mesh.castShadow=!m.transparent;mesh.receiveShadow=true;root.add(mesh)
  }
  return root
 }
 return {add,slab,pipe,finish}
}
function sign(label){
 const map=texture(1024,128,g=>{
  g.fillStyle='#144579';g.fillRect(0,0,1024,128)
  g.fillStyle='white';g.textAlign='center';g.font='bold 64px sans-serif'
  g.fillText(label,512,86,988)
 })
 return paint(0xffffff,.5,0,{map,emissiveMap:map,emissive:0xaaaaaa})
}
export function buildCrossing(){
 const red=paint(0xdf303b),ivory=paint(0xfff3da),rubber=paint(0x1b232d,.86),
 steel=paint(0xbecdd3,.27,.39),yellow=paint(0xffb521),blue=paint(0x124979),
 glass=paint(0x67a8ad,.14,.12,{transparent:true,opacity:.32,depthWrite:false}),
 lamp=paint(0xffedd4,.3,0,{emissive:0xffdfae,emissiveIntensity:2.6}),floor=tread()
 lamp.userData.fixture=true
 const {slab,pipe,add,finish}=kit()
 // Loft a double-ended chine and continuous rubbing strakes.
 function shell(m,y0,y1,w0,w1,length){
  const pos=[]
  function point(i,y,w){
   const a=i*Math.PI/48,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.39)
   return [w*f(Math.cos(a)),y,length*f(Math.sin(a))]
  }
  for(let i=0;i<96;i++){
   const a=point(i,y0,w0),b=point(i,y1,w1),c=point(i+1,y1,w1),d=point(i+1,y0,w0)
   pos.push(...a,...b,...c,...a,...c,...d)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2))
  g.computeVertexNormals();add(m,g,0,0,0)
 }
 shell(rubber,-5,-3.18,3.55,4.35,12.5)
 shell(ivory,-3.18,-2.82,4.35,4.4,12.5)
 shell(rubber,-2.91,-2.72,4.46,4.46,12.54)
 slab(red,0,-1.47,0,8.48,2.52,23.8,.36)
 slab(floor,0,-.11,0,7.96,.22,25)
 for(let i=-9;i<=9;i++){
  const a=i*.049
  add(red,new T.BoxGeometry(.435,.18,16.3),8.5*Math.sin(a),2.52+8.5*(Math.cos(a)-.9),0,
   new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-a))
 }
 for(const end of [-1,1]){
  const cap=new T.Shape()
  cap.moveTo(-3.78,2.37)
  for(let i=-10;i<=10;i++)cap.lineTo(i*.378,3.38-.0088*i*i)
  cap.lineTo(3.78,2.37)
  add(red,new T.ExtrudeGeometry(cap,{depth:.08,bevelEnabled:false}),0,0,end*8.04)
 }
 for(let z=-12;z<=12;z+=2)slab(rubber,0,.001,z,7.84,.002,.013)
 for(const x of [-2.77,2.77]){
  for(let z=-7;z<8;z++){
   pipe(steel,[x,2.38,z],[x,1.93,z],.017)
   add(yellow,new T.TorusGeometry(.098,.014,8,24),x,1.85,z)
  }
  for(const z of [-8,8]){
   slab(ivory,x,1.46,z,.83,.03,.27)
   for(const dz of [-.16,.16])for(let i=-3;i<=3;i++)
    add(steel,new T.SphereGeometry(.018,8,6),x+i*.18,.54,z+dz)
  }
 }
 slab(ivory,0,2.4,0,7.39,.06,16)
 for(const side of [-1,1]){
  const x=side*3.59
  slab(red,x,.39,0,.15,.78,16)
  slab(red,x,2.23,0,.16,.28,16)
  slab(yellow,side*2.88,.006,0,.055,.012,24.9)
  for(let i=-8;i<=8;i++){
   const z=i*.96
   slab(rubber,side*4.235,-1.33,z,.05,1.3,.87,.024)
   slab(steel,side*4.27,-1.33,z,.025,1.21,.8)
   slab(blue,side*4.29,-1.33,z,.02,1.15,.74)
  }
  for(let z=-8;z<=8;z++){
   slab(red,x,1.43,z,.19,1.42,.112)
   slab(ivory,x*.97,1.43,z,.055,1.44,.145)
   if(z===8)continue
   slab(glass,x,1.43,z+.5,.016,1.34,.9)
   for(const y of [.8,2.06])slab(steel,x*.97,y,z+.5,.08,.06,1)
  }
  for(let z=-7;z<=7;z+=2){
   slab(steel,side*3.19,.41,z,.56,.07,1.87,.032)
   for(let j=-1;j<=1;j++){
    slab(blue,side*3.19,.49,z+j*.6,.54,.11,.57,.05)
    slab(blue,side*3.41,.84,z+j*.6,.11,.67,.57,.05)
   }
   for(const dz of [-.7,.7])pipe(steel,[side*3.2,0,z+dz],[side*3.2,.43,z+dz],.05)
   pipe(steel,[side*2.98,0,z-.95],[side*2.98,2.4,z-.95],.037)
   slab(lamp,side*1.72,2.35,z,.16,.06,1.49)
   slab(ivory,0,2.34,z+1,7.06,.1,.09)
  }
  pipe(steel,[side*2.98,1.93,-8],[side*2.98,1.93,8],.032)
  for(const end of [-1,1]){
   const z=end*8
   slab(red,side*2.63,1.19,z,1.94,2.38,.19,.09)
   slab(rubber,side*2.62,1.43,z,1.37,1.4,.22,.1)
   slab(blue,side*2.62,1.43,z,1.28,1.31,.24,.1)
   for(let i=0;i<=5;i++){
    const p=end*(8+i*.88)
    pipe(ivory,[x,0,p],[x,1.12,p],.04)
    slab(steel,x,.04,p,.17,.08,.17)
   }
   for(const y of [.16,.47,.77,1.12]){
    pipe(y===1.12?steel:ivory,[x,y,z],[x,y,end*12.4],.032)
    pipe(ivory,[x,y,end*12.4],[side*1.66,y,end*12.4])
   }
   pipe(ivory,[side*1.66,0,end*12.4],[side*1.66,1.12,end*12.4],.045)
   const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2)
   for(let i=0;i<8;i++)add(i%2?ivory:red,new T.TorusGeometry(.32,.083,10,12,Math.PI/4).rotateZ(i*Math.PI/4),side*3.46,.69,end*10,q)
  }
 }
 for(const end of [-1,1]){
  slab(red,0,2.11,end*8,3.4,.36,.19)
  slab(sign(end<0?'东昌路   DONGCHANG RD   →':'金陵东路   E. JINLING RD'),0,2.12,end*8,3.12,.33,.21)
 }
 const vessel=finish()
 for(const z of [-9,-4,0,4,9]){
  const light=new T.PointLight(0xffe6c1, z===0?10:12,6,2)
  light.position.set(0,2.12,z)
  vessel.add(light)
 }
 const gates=[1,-1].map(end=>{
  const k=kit()
  for(const y of [.42,.8,1.12])k.pipe(y===1.12?yellow:steel,[-1.66,y,0],[1.66,y,0])
  const group=k.finish();group.position.z=end*12.4;vessel.add(group);return group
 })
 function pier(end){
  const k=kit()
  k.slab(floor,0,-.14,0,4,.28,12)
  for(const side of [-1,1]){
   const x=side*1.92
   k.slab(blue,x,.15,0,.15,.3,12)
   for(let i=-6;i<=6;i+=2){
    k.pipe(steel,[x,0,i],[x,2.7,i],.065)
    if(i<6)k.pipe(steel,[x,.16,i],[x,1.27,i+2],.067)
    k.slab(ivory,0,2.7,i,4,.11,.13)
    k.slab(lamp,0,2.61,i,1.65,.06,.12)
   }
   for(const y of [.6,1.27,2.63])k.pipe(steel,[x,y,-6],[x,y,6],.048)
   k.slab(yellow,side*1.55,.006,0,.065,.012,12)
  }
  k.slab(blue,0,2.8,0,4.3,.12,12)
  for(const z of [-3,3]){
   for(const x of [-1.4,1.4])k.pipe(ivory,[x,2.66,z],[x,2.35,z],.026)
  }
  k.slab(sign(end>0?'东金线   DONGJIN   →':'出口   EXIT   →'),0,2.35,0,3.8,.46,.12)
  const group=k.finish();group.position.z=end*18.5;return group
 }
 return {vessel,west:pier(1),east:pier(-1),update(t){
  // The two barriers telescope independently near each landing.
  const close=Math.min(1,Math.max(0,t*82/1.6))
  const approach=Math.min(1,Math.max(0,(1-t)*82/1.6))
  for(const [index,f] of [close,approach].entries()){
   const gate=gates[index]
   gate.visible=f>0
   gate.scale.x=Math.max(.001,f*f*(3-2*f))
   gate.position.x=1.66*(1-gate.scale.x)
  }
 }}
}
