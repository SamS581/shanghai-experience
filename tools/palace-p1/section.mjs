import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const stations=[365,493,615,744,865,960].map(px=>(px-240)*Math.hypot(68.27,15.32)/1500)
export function section(group,glass){
 const batches=new Map(),lit=[]
 function surface(color,roughness,metalness=0,gain=0){
  const m=new T.MeshStandardMaterial({color,roughness,metalness,emissive:gain?color:0})
  if(gain)lit.push([m,gain])
  return m
 }
 const rim=surface(0xb99660,.32,.75,.19),iron=surface(0x433a33,.41,.64,.08),
 lacquer=surface(0x242427,.31,.18,.15),linen=surface(0xdac6a0,.78,0,.65),
 milk=surface(0xffefd3,.39,.08,1.85),steel=surface(0xd1d6d6,.22,.8,.24),
 ink=surface(0x213843,.51,.09,.31),walnut=surface(0x694634,.55,.03,.34),
 velvet=surface(0x8a7263,.83,0,.53)
 // Case-only finite line lights in local metres. Store each opening's
 // center on its vertices so merged batches share one shader.
 const modeGain={value:1}
 function caseLight(m){
  m.customProgramCacheKey=()=> 'P3-local-line'
  m.onBeforeCompile=s=>{
   s.uniforms.p3Gain=modeGain
   s.vertexShader='attribute float bayCenter; varying vec3 caseLocal; varying vec3 caseNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    caseLocal=position-vec3(bayCenter,0.,0.); caseNormal=normal;
    if(bayCenter>32.)caseLocal.z+=4.;`)
   s.fragmentShader='varying vec3 caseLocal; varying vec3 caseNormal; uniform float p3Gain;\n'+s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    vec3 p=caseLocal;
    bool entry=p.z>1.;
    if(entry)p.z-=4.;
    float x=entry?abs(p.x):p.x;
    float cx=entry?(x<1.18?.59:1.715):clamp(floor(x/1.08+.5),-1.,1.)*1.08;
    vec3 n=normalize(caseNormal);
    if(entry&&p.x<0.)n.x=-n.x;
    float lightSum=0.;
    for(int k=0;k<7;k++){
      vec3 L=vec3(cx+.13*(float(k)-3.)-x,(entry?2.52:2.477)-p.y,(entry?-.427:-.635)-p.z);
      float q=dot(L,L);
      vec3 d=L*inversesqrt(q+.00001);
      lightSum+=max(-d.y,0.)*(.16+.84*max(dot(n,d),0.))/(q+.105);
    }
    float edge=1.-.44*smoothstep(.396,.538,abs(x-cx));
    float contact=smoothstep(.0,.18,p.y-(entry?.49:.81));
    float lift=(entry?.53:1.)*edge*(.48+.52*contact);
    totalEmissiveRadiance*=.19*lift;
    reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.791,.557)*p3Gain*lift*lightSum*.132;
   `)
  }
 }
 let base=0
 function add(m,g,x,y,z,a=0){
  if(!batches.has(m))batches.set(m,[])
  const q=g.index?g.toNonIndexed():g
  q.rotateZ(a).translate(base+x,y,z)
  q.setAttribute("bayCenter",new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(base),1))
  batches.get(m).push(q)
 }
 const box=(m,x,y,z,w,h,d,r=0)=>add(m,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),x,y,z)
 const ring=(m,x,y,z,r,t)=>add(m,new T.TorusGeometry(r,t,6,48),x,y,z)
 function exhibit(x,y,r,dial,edge){
  box(lacquer,x,y,-.608,r*.98,r*3.9,.059,.014)
  for(const s of [-1,1])for(let i=0;i<4;i++)
   box(edge,x,y+s*(1.1+i*.22)*r,-.571,r*.83,r*.19,.024,.004)
  ring(edge,x,y,-.558,r,.012)
  add(dial,new T.CircleGeometry(r,48),x,y,-.558)
  const contrast=dial===linen?ink:linen
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   add(contrast,new T.BoxGeometry(.006,r*.14,.004),x+r*.8*Math.sin(a),y+r*.8*Math.cos(a),-.553,-a)
  }
  for(const a of [-1.1,.96])add(contrast,new T.BoxGeometry(.008,r*.65,.004),x-r*.31*Math.sin(a),y+r*.31*Math.cos(a),-.547,a)
 }
 const designs=[
  [walnut,[[0,1.27,.15],[-1,1.05,.08],[1,1.05,.08]]],
  [ink,[[-.95,1.35,.104],[0,1.04,.10],[.95,1.35,.104]]],
  [velvet,[[-.92,1.11,.09],[0,1.28,.125],[.92,1.48,.10]]],
  [lacquer,[[0,1.24,.18]]],
  [walnut,[[-.89,1.22,.115],[.89,1.22,.115]]]
 ]
 for(const [i,[m,layout]] of designs.entries()){
  base=stations[i]
  box(m,0,1.47,-.815,3.24,2.29,.04)
  box(lacquer,0,.57,-.665,3.24,.48,.32)
  box(rim,0,.8,-.668,3.24,.034,.335)
  box(iron,0,2.56,-.65,3.24,.116,.32)
  for(let j=-1;j<=1;j++){
   const x=j*1.08
   const panel=i>=3?j!==0:j===0
   box(panel?m:linen,x,1.655,-.775,1.057,1.69,.032)
   if(panel)for(let k=-11;k<=11;k++)box(i===4?velvet:iron,x+k*.044,1.665,-.746,.013,1.64,.025)
   box(milk,x,2.477,-.635,.91,.027,.092)
   for(const s of [-1,1])box(rim,x+s*.512,1.64,-.729,.015,1.638,.034)
  }
  if(i===3||i===0)ring(rim,0,1.77,-.701,.459,.013)
  if(i===4)for(let j=0;j<3;j++)ring(rim,0,1.75,-.715,.235+j*.036,.006)
  for(const [x,y,r] of layout){
   const w=.62+r
   box(layout.length===1?linen:m,x,y,-.662,w,.12,.31,.017)
   box(rim,x,y+.032,-.503,w-.03,.009,.008)
   box(iron,x,(y+.75)/2,-.715,w*.68,y-.87,.17)
   box(iron,x,y+.18,-.674,.048,.34,.072)
   exhibit(x,y+.14+r*2,r,i%2?linen:ink,x?steel:rim)
  }
 }
 // Lower pair with fixed sidelights, entirely behind native step.
 base=stations[5]
 for(const s of [-1,1]){
  for(const [c,w] of [[.59,1.17],[1.715,1.06]]){
   const x=c*s
   box(c<1?walnut:ink,x,1.44,-.491,w,2.49,.032)
   for(let j=-5;j<=5;j++)box(c<1?velvet:walnut,x+j*w*.081,1.58,-.456,.031,1.93,.025)
   box(milk,x,2.52,-.427,w-.19,.024,.066)
   box(glass,x,1.5,-.387,w-.09,2.19,.012)
   for(const side of [-1,1]){
    box(iron,x+side*(w/2-.04),1.44,-.344,.078,2.50,.142,.008)
    box(rim,x+side*(w/2-.066),1.44,-.265,.015,2.41,.018)
   }
   for(const h of [.29,2.604])box(iron,x,h,-.34,w-.14,.17,.152,.009)
   box(rim,x,.449,-.315,w-.16,.14,.081,.01)
   box(iron,x,1.07,-.332,w-.15,.072,.102,.006)
   if(c<1){
    box(rim,s*.154,1.34,-.154,.043,.81,.049,.018)
    for(const h of [1.02,1.66])box(rim,s*.154,h,-.243,.055,.053,.16,.009)
    for(const h of [.62,1.48,2.21])box(rim,s*1.139,h,-.246,.042,.138,.041,.009)
   }
  }
 }
 for(const [m,gs] of batches){
  if(m!==glass&&m!==milk)caseLight(m)
  const mesh=new T.Mesh(mergeGeometries(gs),m)
  mesh.name='Palace section'
  group.add(mesh)
  for(const g of gs)g.dispose()
 }
 return {mode(mode){modeGain.value=mode==="day"?.48:1;for(const [m,g] of lit)m.emissiveIntensity=g*(mode==='day'?.39:1)}}
}
