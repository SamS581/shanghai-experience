import {storefronts} from './storefronts.js'
import {buildCrossing} from './ferry.js'
import {surface as scannedMaterial} from './materials.js'
import {bicycles} from './cyclists.js'
import {trees} from './plane-trees.js'
import {streetscape} from './corner.js'
import {mansion} from './wukang.js'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {center,ease} from './route.js'
export function world(scene,arcade,physical=false,streamArcade=false){
let seed=3395
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const boxG=new T.BoxGeometry(),ballG=new T.SphereGeometry(.5,12,8),pipeG=new T.CylinderGeometry(.5,.5,1,16)
const batches=new Map(),moving=[],mat=(color,opts)=>new T.MeshStandardMaterial({color,...opts})
function tex(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
function masonry(brick){
 return tex(1024,1024,(g,w,h)=>{
 g.fillStyle=brick?'#907466':'#5d5954';g.fillRect(0,0,w,h)
 let dy=brick?16:128,dx=brick?64:256
 for(let y=0;y<h;y+=dy)for(let x=-(y/dy%2)*dx/2;x<w;x+=dx){
 const l=brick?29+rand()*16:49+rand()*7
 g.fillStyle='hsl('+(brick?14:32)+' '+(brick?38:9)+'% '+l+'%)';g.fillRect(x+1,y+1,dx-2,dy-2)
 g.fillStyle='#ffecce33';g.fillRect(x+1,y+1,dx-2,1)
 }
 for(let i=0;i<140000;i++){g.fillStyle=rand()<.5?'#12090022':'#fff4d422';g.fillRect(rand()*w,rand()*h,rand()*4,rand()*3)}
 })
}
const stone=mat(0xffffff,{map:masonry(false)}),brick=scannedMaterial('red_brick',1.4,0xe8c5b9,.65)
const lamp=new T.MeshBasicMaterial({color:0xffd697}),eaves=mat(0xd38c40),red=mat(0xa32a19)
const glass=mat(0x293d49,{roughness:.21,metalness:.32}),cream=0xd4bfa2,iron=0x26272a,wood=0x692c20
const deck=new T.Group(),lift=new T.Group();scene.add(deck,lift)
let parent=scene,scope=""
const arcadePlacements=[],arcadeFallback=[],arcadeNative=[]
const slot=streamArcade?{place(x,y,s,w,h,d,ry){const obj=new T.Object3D();obj.position.set(x,y,-s);obj.rotation.y=ry;obj.scale.set(w,h,d);obj.updateMatrix();arcadePlacements.push({matrix:obj.matrix.clone(),zone:Math.floor(s/60)})},fallback(fn){const previous=scope;scope="arcade-fallback";try{return fn()}finally{scope=previous}}}:null
const tops=new Map(),topIds=new Map()
function part(geo,color,x,y,s,w,h,d,ry=0,rz=0,rx=0){
 const obj=new T.Object3D();obj.position.set(x,y,-s);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
 const key=[geo.uuid,color.uuid||"tinted",parent.id,parent===scene?Math.floor(s/60):0,scope].join('/')
 if(!batches.has(key))batches.set(key,{geo,color,parent,scope,items:[],tints:[]})
 const batch=batches.get(key);batch.items.push(obj.matrix);if(!color.isMaterial)batch.tints.push(color)
 return obj.matrix
}
const box=(...a)=>part(boxG,...a),pole=(...a)=>part(pipeG,...a),oval=(...a)=>part(ballG,...a)
function beam(c,a,b,r){
 const v=new T.Vector3(...a),u=new T.Vector3(...b),m=v.clone().lerp(u,.5)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize())
 const rot=new T.Euler().setFromQuaternion(q,'YXZ')
 box(c,m.x,m.y,-m.z,r,new T.Vector3(...a).distanceTo(new T.Vector3(...b)),r,rot.y,rot.z,rot.x)
}
function sign(label,x,y,s,angle,w,h,bg='#5d2019'){
 const map=tex(512,128,(g,W,H)=>{
 g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='#e7bb78';g.strokeRect(6,6,W-12,H-12)
 g.font='bold 76px serif';g.fillStyle='#ffe1a3';g.textAlign='center';g.fillText(label,256,89,480)
 })
 box(new T.MeshBasicMaterial({map}),x,y,s,w,h,.1,angle)
}
function arch(x,s,r,top,ang){
 for(let i=0;i<24;i++){
 const a=(i+.5)*Math.PI/24,k=r*Math.cos(a)
 box(cream,x+k*Math.cos(ang),top+r*Math.sin(a),s+k*Math.sin(ang),r*.14,.38,.8,ang,a+Math.PI/2)
 }
}
function gate(s){
 for(let side of [-1,1])box(wood,side*7,4,s,10,8,7)
 box(wood,0,6.6,s,4,3.8,7)
 for(let z of [s-3.5,s+3.5])arch(0,z,2,2.7,0)
 box(lamp,0,4.55,s,.6,.1,.6)
}
function lantern(x,y,s){
 oval(red,x,y,s,.68,.83,.68);pole(lamp,x,y-.45,s,.32,.11,.32);pole(wood,x,y+.55,s,.08,.42,.08)
 for(let j=-2;j<=2;j++)pole(eaves,x,y+.13*j,s,.69-.027*j*j,.02,.69-.027*j*j)
}
function street(s,n,w){
 for(let j=0;j<n;j+=4)for(let x=-w;x<w;x+=4)box(stone,x+2,-.12,s+j+2,4,.24,4)
}
street(100,12,4);street(168,72,4);street(320,160,4)
gate(100);gate(177)
mansion({box,part,mat,tex,brick,iron,pole,arcade,arcadeSlot:slot})
storefronts({box,pole,oval,part,beam,tex,mat})
const {planeTree,leaf,depth,wind}=trees({mat,part,tex,box,pole})
box(0x95836b,0,9,-23,95,18,6)
for(let s=-6;s<97;s+=12){planeTree(3.55,s===6?10:s);if(s!==6&&s!==18&&s!==30)planeTree(-3.55,s+2)}
const streetLights=physical?[]:null
streetscape({box,pole,oval,mat,tex,part,beam,planeTree,streetLights})
const waves=tex(256,256,(g,w,h)=>{
 const image=g.createImageData(w,h)
 for(let i=0;i<w*h;i++){
 let u=i%w*Math.PI*2/w,v=Math.floor(i/w)*Math.PI*2/h
 image.data.set([128+38*Math.sin(6*u+2*Math.cos(v*5))+15*Math.cos(v*19+u*5),128+46*Math.sin(17*v+3*Math.sin(u*4))+18*Math.cos(37*v+u*8),235,255],i*4)
 }
 g.putImageData(image,0,0)
})
waves.colorSpace=T.NoColorSpace
const water=[]
function surface(w,d,s,y,color){
 const m=new Water(new T.PlaneGeometry(w,d),{textureWidth:512,textureHeight:256,waterNormals:waves,waterColor:color,sunDirection:new T.Vector3(.5,.8,.3),distortionScale:.23,fog:true})
 m.rotation.x=-Math.PI/2;m.position.set(0,y,-s);scene.add(m);water.push(m)
}
surface(130,65,140,-.5,0x28594d)
for(let i=110;i<170;i++){
 let x=center(i+.5),a=Math.atan(center(i+1)-center(i))
 box(wood,x,-.1,i+.5,3.55,.2,1.3,a)
 for(let side of [-1,1]){
 let k=side*1.52
 pole(cream,center(i)+k,.29,i,.16,1.6,.16)
 for(let y of [.5,1.04])beam(cream,[center(i)+k,y,-i],[center(i+1)+k,y,-i-1],.12)
 }
}
function pagoda(x,s,layers){
 box(cream,x,-.35,s,10,1,10)
 for(let f=0;f<layers;f++){
 let y=f*4,w=5-.42*f
 box(wood,x,y+1.6,s,1.51*w,3.2,1.51*w)
 for(let side of [-1,1]){
 for(let k=-3;k<=3;k++){
 box(lamp,x+side*.76*w,y+1.65,s+k*w/5,.1,1.9,w/6)
 box(lamp,x+k*w/5,y+1.65,s+side*.76*w,w/6,1.9,.1)
 for(let h of [1,1.7,2.4])box(wood,x+side*.79*w,y+h,s+k*w/5,.14,.08,w/5)
 }
 for(let z of [-1,1])pole(red,x+side*w*.83,y+1.6,s+z*.83*w,.31,3.3,.31)
 for(let k=-10;k<=10;k++){
 let t=k/10,v=y+3.1+.72*t**4
 box(0x263336,x+side*w*.5,v+.59,s+t*w,w*1.08,.23,w*.105,0,-side*.27)
 box(eaves,x+side*w,v,s+t*w,.18,.16,w*.11)
 box(eaves,x+t*w,v,s+side*w,w*.11,.16,.18)
 }
 }
 }
}
pagoda(-12,126,2);pagoda(11,147,3);pagoda(-15,162,2)
for(let i=0;i<110;i++)oval(0x605f54,(i%2?1:-1)*(8+rand()*22),0,110+rand()*57,2+rand()*3,rand()*6,3,rand(),rand())
for(let i=0;i<10;i++)for(let side of [-1,1]){
 let s=184+i*5.6
 box(wood,side*8,4,s,6,8,5.6)
 for(let j=0;j<8;j++){
 box(j%2?lamp:0xde9749,side*4.99,1.6,s+j*.64-2.3,.13,2.55,.57)
 box(iron,side*4.98,5.6,s+j*.64-2.3,.16,2.2,.51)
 }
 for(let y of [3.7,7.6])box(0x253437,side*5,y,s,3,.27,5.7,0,side*.35)
 lantern(side*3.8,2.63,s)
 if(i%3===0)sign(['小笼包','茶楼','豫园','点心'][i/3],side*4.77,4.2,s,-side*Math.PI/2,4,1)
}
const wet=new Reflector(new T.PlaneGeometry(14,80),{color:0x555563,textureWidth:512,textureHeight:256})
wet.rotation.x=-Math.PI/2;wet.position.set(0,-.015,-280);scene.add(wet)
const paving=mat(0x847b81,{map:stone.map,transparent:true,opacity:.65,depthWrite:false,roughness:.27})
for(let s=240;s<320;s+=4)for(let x=-6;x<=6;x+=4)box(paving,x,-.06,s+2,4,.12,4)
const puff=tex(128,128,g=>{
 const grad=g.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#ffefe0aa');grad.addColorStop(1,'#ffffff00')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
})
const steam=[]
for(let s=191;s<237;s+=11){
 box(wood,4.27,.52,s,1,1,2.4)
 for(let j=0;j<4;j++)pole(0xce9852,4.25,1.08+j*.14,s,.68,.13,.68)
 for(let i=0;i<10;i++){
 const cloud=new T.Sprite(new T.SpriteMaterial({map:puff,depthWrite:false}))
 scene.add(cloud);steam.push({cloud,s,i})
 }
}
const rain=new T.BufferGeometry(),drops=[]
for(let i=0;i<460;i++){let x=rand()*18-9,z=rand()*26-13,y=rand()*12;drops.push(x,y,z,x+.018,y+.22,z)}
rain.setAttribute('position',new T.Float32BufferAttribute(drops,3))
const shower=new T.LineSegments(rain,new T.LineBasicMaterial({transparent:true,opacity:.32,color:0xb5cdee}));scene.add(shower)
for(let side of [-1,1])for(let i=0;i<8;i++){
 const h=14+rand()*26,s=245+i*10
 box(0x635858,side*13,h/2,s,12,h,10)
 for(let y=2;y<h-1;y+=3.5)for(let k=-2;k<=2;k++)box(rand()<.4?lamp:glass,side*6.92,y,s+k*1.85,.2,2,1.4)
 box(new T.MeshBasicMaterial({color:[0xff475e,0x68ddea,0xf5c880][i%3]}),side*6.45,4.3,s,.45,.22,10)
 sign(['南京东路','上海','百货','书店'][i%4],side*6.3,5.5,s,-side*Math.PI/2,7,1.95,i%2?'#164458':'#a61237')
}
for(let i=0;i<14;i++)box(cream,0,.012,238+i*.62,7,.025,.32)
// Bank recedes to the west beyond the promenade
box(0x524c49,165,-.68,397,340,1,165)
box(0x524c49,0,-.68,272,620,1,96)
surface(2500,880,750,-2.4,0x103044)
for(let i=0;i<8;i++){
 const s=331+i*19,h=i===0?38:24+rand()*6
 box(cream,25,h/2,s,22,h,18.75)
 for(let j=-3;j<=3;j++){
 pole(0xe2d6c6,13.4,8,s+j*2.6,.87,16,.87)
 for(let y=3;y<h;y+=4)box(glass,13.97,y,s+j*2.6,.24,2.59,1.42)
 }
 for(let y of [2,16,h])box(cream,13.4,y,s,2,.56,19)
 if(i===0)part(new T.ConeGeometry(.5,1,4),0x226955,25,h+6,s,26,12,26,.785)
 if(i===3){
 box(cream,20,36,s,9,23,9);pole(iron,20,51,s,.23,10,.23)
 const clock=tex(256,256,g=>{g.fillStyle='#ffebb3';g.fillRect(0,0,256,256);g.translate(128,128);g.fillStyle='#342c21';for(let j=0;j<12;j++){g.fillRect(-4,94,8,27);g.rotate(Math.PI/6)}g.fillRect(-5,0,10,92);g.rotate(.26);g.fillRect(-5,0,10,65)})
 const face=new T.Mesh(new T.CircleGeometry(3.2,48),new T.MeshBasicMaterial({map:clock}));face.rotation.y=-Math.PI/2;face.position.set(15.45,42,-s);scene.add(face)
 }
}
for(let i=322;i<477;i+=2){
 box(cream,-3.65,.53,i,.35,1.06,.4);box(cream,-3.65,1.04,i,.48,.16,2)
 for(let j=0;j<4;j++)pole(cream,-3.65,.52,i+j*.5,.16,.93,.16)
 if(i%12===0){pole(iron,3.6,2,i,.12,4,.12);oval(lamp,3.6,4,i,.52,.73,.52)}
}
const ferry=buildCrossing()
ferry.vessel.position.set(0,1.8,-492.5)
deck.add(ferry.vessel)
for(const [pier,end] of [[ferry.west,1],[ferry.east,-1]]){
 pier.position.set(0,end>0?.9:3.3,end>0?-474:-1111)
 for(const mesh of pier.children)mesh.geometry.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,0,end>0?-.15:-.25))
 scene.add(pier)
}
parent=scene
box(0x343541,0,-3,1440,2400,5,670)
// Quay coping, fenders and a line of small waterfront luminaires on the east bank.
for(let side of [-1,1])for(let n=0;n<45;n++){
 const x=side*(8+n*12)
 box(0x666970,x,-1.34,1106.4,12,2.4,1.5)
 box(0xa6a8ad,x,-.1,1106.36,12,.28,1.72)
 box(0x161b22,x,-1.32,1105.52,.62,2.21,.43)
 for(let k=0;k<6;k++)pole(iron,x-5+k*2,.55,1106,.067,1.15,.067)
 box(0x647080,x,1.08,1106,12,.075,.075)
 pole(iron,x,2.21,1108,.12,5.45,.12)
 oval(lamp,x,4.92,1108,.58,.36,.58)
 box(lamp,x,-.25,1105.56,6.8,.081,.09)
 if(n%2===0)box(0x273c38,x,1.6,1121,18,4,8)
}
// Two storeys per seven-metre slice. Larger windows, variable room groups
// and mip filtering prevent entire office facades turning into white noise.
let officeSeed=4203
const sample=()=>((officeSeed=Math.imul(officeSeed,1664525)+1013904223>>>0)/4294967296)
const offices=tex(1024,1024,g=>{
 g.fillStyle='#101e32';g.fillRect(0,0,1024,1024)
 for(let row=0;row<32;row++){
  const y=row*32,occupied=sample()>.19
  let tint='#1e384f',power=.1
  for(let col=0;col<64;col++){
   if(!col||sample()<.36){
    tint=['#ffbd70','#aacdfa','#fce6b6','#84a4c7','#c8e3ff'][Math.floor(sample()*5)]
    power=occupied&&sample()<.53?.33+sample()*.57:.015+sample()*.08
   }
   const x=col*16
   g.globalAlpha=power;g.fillStyle=tint;g.fillRect(x+1,y+5,14,21)
   g.globalAlpha=power*.52;g.fillStyle='#fff9de';g.fillRect(x+1,y+5,14,3)
   g.globalAlpha=.35;g.fillStyle='#111f31'
   if(sample()<.37)g.fillRect(x+2,y+12,12,14)
   g.globalAlpha=1
  }
  g.fillStyle='#24344c';g.fillRect(0,y+29,1024,1)
 }
})
const curtain=mat(0x677c92,{map:offices,roughness:.31,metalness:.26,emissiveMap:offices,emissive:0xf9eeea,emissiveIntensity:1.04})
curtain.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
 #include <uv_vertex>
 vec3 location=instanceMatrix[3].xyz;
 vec2 extent=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
 vec2 count=vec2(max(4.,floor(extent.x/1.76)),max(1.,floor(extent.y/3.5)));
 vec2 tile=vec2(floor(mod(location.x*.5+location.z,64.)),floor(mod(location.y/3.5,32.)));
 vMapUv=(tile+uv*count)/vec2(64.,32.);
 vEmissiveMapUv=vMapUv;
 `)
}
const fins=[0x39516c,0x243b51,0x566373]
const lines=[0x64acae,0xcaba8a,0x7787c5].map(color=>new T.MeshBasicMaterial({color}))
function tower(x,s,h,r,twist,id){
 const count=Math.ceil(h/7),family=Math.floor(sample()*3)
 const interval=7+Math.floor(sample()*13)
 for(let i=0;i<count;i++){
 const t=i/count,w=r*(1-t*.37),a=t*twist
 const slab=box(curtain,x,h*t,s,w,7.3,w,a)
 if(id&&i===count-1)topIds.set(slab,id)
 const accent=i===count-1||i%interval===0
 box(accent?lines[family]:fins[family],x,h*t+3.28,s,w+.49,accent?.26:.17,w+.49,a)
 }
}
for(let i=0;i<110;i++){
 let side=i%2?1:-1
 tower(side*(85+rand()*740),1160+rand()*580,35+rand()*184,22+rand()*28,0)
}
tower(122,1305,381,74,.68,'376075961');tower(-115,1380,492,70,.15,'10691100')
topIds.set(pole(0x999495,-92,230,1150,5,468,5),'40778038')
for(let h of [85,260,345])oval(0xb64561,-92,h,1150,h===345?22:47,h===345?22:47,h===345?22:47)
for(let i=517;i<646;i++){
 const x=center(i),y=Math.min(8,4.8+(i-517)*.4),ny=Math.min(8,y+.4)
 box(0x6a7280,x,-.25+(y+ny)/2,i+600.5,i<525?4:8,.5,1.2,0,0,Math.atan(ny-y))
 for(let side of [-1,1]){
 const k=side*(i<525?1.88:3.64)
 beam(lamp,[k+x,1+y,-600-i],[k+center(i+1),1+ny,-601-i],.09)
 pole(iron,k+x,y+.5,i+600,.07,1,.07)
 }
}
parent=lift;box(0x434044,0,-.2,1248.5,5,.4,7);box(0x282938,0,3.3,1248.5,5,.18,7)
for(let x of [-2.4,2.4])for(let s of [1245,1252])pole(lamp,x,1.6,s,.09,3.3,.09)
parent=scene
// A single tower shell surrounds the lift and leaves a west-facing viewing bay.
for(let i=0;i<78;i++){
 const y=3.5+i*7
 box(curtain,0,y,1284,52,7,44)
 for(let side of [-1,1])box(curtain,side*16,y,1258,20,7,10)
}
for(let i=0;i<10;i++){
 const slab=box(curtain,0,553+i*8,1285,46-i,8,36-i,i*.04)
 if(i===9)topIds.set(slab,'165792123')
}
box(0x505562,0,545.74,1267,24,.52,11)
const floor=mat(0x91caca,{transparent:true,opacity:.18,depthWrite:false})
box(floor,0,545.92,1256.5,24,.15,10.5)
for(let x=-12;x<=12;x+=3){
 box(iron,x,545.9,1256.5,.065,.14,10.5)
 pole(0x737680,x,548.2,1251.7,.1,4.4,.1)
}
for(let z=1252;z<1262;z+=3)box(iron,0,545.9,z,24,.16,.08)
box(0x293443,0,550.6,1262,25,.5,22)
const distantCity=new T.Group();scene.add(distantCity);parent=distantCity
for(let i=0;i<250;i++){
 let x=rand()*1800-900,s=rand()*290-20,h=15+rand()*62
 if(Math.abs(x)<60)continue
 box(curtain,x,h*.5,s,23,h,26)
 box(lamp,x,h+.2,s,19,.35,.4)
}
parent=scene
for(let j=0;j<20;j++){
 const z=320+j*7.5
 for(let k=0;k<8;k++)box(lamp,6,.1,z+k*.7,.16,.1,.32)
}
for(let side of [-1,1]){
 box(lamp,side*11,547,1262,.07,.07,21)
 box(lamp,0,547,1262+side*10,22,.07,.07)
}
for(const {geo,color,parent,items,tints,scope} of batches.values()){
 const m=new T.InstancedMesh(geo,color.isMaterial?color:mat(0xffffff),items.length)
 if(color===leaf)m.customDepthMaterial=depth
 m.userData.zone=Math.floor(-items[0].elements[14]/60);items.forEach((v,i)=>{m.setMatrixAt(i,v);if(topIds.has(v))tops.set(topIds.get(v),{mesh:m,i});if(tints.length)m.setColorAt(i,new T.Color(tints[i]))});m.castShadow=!m.material.transparent;m.receiveShadow=true;parent.add(m);if(scope==="arcade-fallback")arcadeFallback.push(m)
}
function craft(scale){
 const group=new T.Group()
 for(let [x,y,z,w,h,d,c] of [[0,0,0,10,2,47,0x481f22],[0,1.1,0,9,.5,46,0x3c4748],[0,3,-15,8,4,9,cream],[0,5,-15,8.5,.4,9.5,iron],[0,4,-15,8.3,.57,9.1,lamp],[0,6,-15,.16,4,.16,iron],[0,8,-15,.45,.45,.45,lamp]]){
 const mesh=new T.Mesh(boxG,c.isMaterial?c:mat(c));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh)
 }
 group.scale.setScalar(scale);group.rotation.y=1.57;scene.add(group);return group
}
const barges=[craft(.85),craft(1.3)]
const wake=[]
for(let k=0;k<50;k++){
 const spr=new T.Sprite(new T.SpriteMaterial({map:puff,depthWrite:false}))
 deck.add(spr);wake.push(spr)
}
const ride=bicycles(scene)
function update(s,t,boat,weather){
 ferry.update(boat/82)
 deck.visible=s>=278
 curtain.emissiveIntensity=weather===1?.06:weather===2?.37:1.04
 ride(s,t)
 wind.value=t;distantCity.visible=s>340
 wet.visible=s>=175&&s<370;wet.layers.set(1)
 paving.opacity=weather===1||weather===2?.99:.65
 shower.visible=weather===3||(!weather&&s>214&&s<245)
 shower.position.set(0,-(t*7%3),-s-5)
 for(const {cloud,i,s:z} of steam){
 const f=(t*.39+i*.1)%1
 cloud.visible=Math.abs(s-z)<35;cloud.position.set(4.2-f*.67,1.64+f*2.15,-z+.23*Math.sin(t+i));cloud.scale.setScalar(.52+f*1.35);cloud.material.opacity=.52*(1-f)
 }
 barges.forEach((m,i)=>{m.visible=s>300;m.position.set(((t*4+i*500)%1000-500)*(i?1:-1),-2.45,-693-i*231)})
 wake.forEach((m,i)=>{
 const f=(t*.29+i*.032)%1
 m.visible=boat>0&&boat<82;m.position.set((i%2?1:-1)*(2.6+f*7),-2.29,-481+f*36)
 m.scale.set(2+f*5,.45+f,1);m.material.opacity=(1-f)*Math.sin(boat*Math.PI/82)
 })

 water.forEach((m,i)=>{m.visible=i===0?s>60&&s<175:s>=265;m.material.uniforms.time.value=t*.32})
 for(const m of scene.children){
 let z=m.userData.zone
 if(z===undefined)continue
 m.visible=(s<265?Math.abs(z*60-s)<170:z>=3)&&(!arcadeNative.length||!arcadeFallback.includes(m))
 }
}
const env={streetLights,arcade,leaf,lamp,curtain,tops,deck,lift,eaves,water,moving,update,
  mountArcade(handle,pipeline){
   if(!slot||arcadeNative.length)throw Error('Arcade slot already owned or unavailable')
   const zones=new Map();for(const p of arcadePlacements){if(!zones.has(p.zone))zones.set(p.zone,[]);zones.get(p.zone).push(p.matrix)}
   for(const [zone,matrices] of zones){const mesh=new T.InstancedMesh(handle.geometry,handle.material,matrices.length);mesh.userData.zone=zone;mesh.castShadow=true;mesh.receiveShadow=true;matrices.forEach((v,i)=>mesh.setMatrixAt(i,v.clone().multiply(handle.matrix)));mesh.computeBoundingSphere();scene.add(mesh);arcadeNative.push(mesh);pipeline.register(mesh)}
   handle.info.bays=arcadePlacements.length;env.arcade=handle;for(const m of arcadeFallback)m.visible=false
  },
  unmountArcade(pipeline){if(!slot)return;for(const m of arcadeNative){pipeline.unregister(m);scene.remove(m);m.dispose()}arcadeNative.length=0;env.arcade=null;for(const m of arcadeFallback)m.visible=true},
  arcadeStatus:()=>({placements:arcadePlacements.length,fallback:arcadeFallback.filter(m=>m.visible).length,native:arcadeNative.length,horizon:distantCity.uuid})
 };return env
}
