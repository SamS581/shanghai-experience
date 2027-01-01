// Three mapped contextual landmarks: architect-source distinct physical
// volumes, recesses, and analytic glass. No projected image or random
// whole-city facade pattern. All dimensional inferences are documented.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bundFrame, toWorld, fromWorld } from './bund-frame.js';

export const CONTEXT_IDS = ['165166856','165985305','520990197'];
function fitFrame(id) {
  const b=bundFrame.context.find(x=>x.id===id);
  if(!b)throw Error('Missing mapped footprint '+id);
  const pts=b.ring, c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);
  let e=[1,0], max=0;
  pts.forEach((p,i)=>{let q=pts[(i+1)%pts.length],v=[q[0]-p[0],q[1]-p[1]],l=Math.hypot(...v);if(l>max){max=l;e=[v[0]/l,v[1]/l];}});
  if(e[1]<0)e=e.map(x=>-x);
  const v=[-e[1],e[0]];
  const uv=pts.map(p=>{const dp=[p[0]-c[0],p[1]-c[1]];return [dp[0]*e[0]+dp[1]*e[1],dp[0]*v[0]+dp[1]*v[1]]});
  const m=new T.Matrix4().makeBasis(new T.Vector3(-e[0],0,-e[1]),new T.Vector3(0,1,0),new T.Vector3(-v[0],0,-v[1]));
  m.setPosition(new T.Vector3(...toWorld(c[0],c[1],0)));
  return {id,c,e,v,uv,m};
}
function glassMaterial(name, phase, style=0){
  const m=new T.MeshStandardMaterial({name,color:0x3f647a,roughness:.27,metalness:.22,emissive:0xffffff,emissiveIntensity:1,side:T.DoubleSide});
  m.onBeforeCompile=sh=>{
    sh.uniforms.contextPhase=phase;sh.uniforms.contextStyle={value:style};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 cWorld,cNorm;varying vec2 cTex;')
      .replace('#include <project_vertex>','#include <project_vertex>\ncWorld=(modelMatrix*vec4(transformed,1.)).xyz;cNorm=normalize(mat3(modelMatrix)*normal);cTex=uv;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 cWorld,cNorm;varying vec2 cTex;uniform float contextPhase,contextStyle;
float cgHash(vec2 p){return fract(sin(dot(p,vec2(23.427,89.313)))*43271.39);}
float cgLine(float x,float w){float f=abs(fract(x+.5)-.5);return 1.-smoothstep(w,w+max(.012,min(.16,fwidth(x)*.53)),f);}
`).replace('#include <color_fragment>',`#include <color_fragment>
vec3 N=normalize(cNorm),V=normalize(cameraPosition-cWorld),R=reflect(-V,N);
float fres=pow(1.-clamp(abs(dot(N,V)),0.,1.),4.);
float hor=1.-clamp(abs(R.y)*1.6,0.,1.);
float warm=pow(max(0.,dot(normalize(vec3(R.x,.0,R.z)),normalize(vec3(.85,0.,-.5)))),3.);
float panelRand=cgHash(floor(vec2(cWorld.x+cWorld.z,cWorld.y)/vec2(3.9,4.0)));
float mullion=max(cgLine(cTex.x,.008),cgLine(cTex.y,.018));
float innerSeam=contextStyle<.5?cgLine(cTex.y*2.,.015)*.6:0.;
float metal=max(mullion,innerSeam);
vec3 daySky=mix(vec3(.096,.169,.252),vec3(.29,.38,.43),hor);
vec3 duskSky=mix(vec3(.036,.065,.115),vec3(.16,.18,.19),hor);
duskSky=mix(duskSky,vec3(.24,.18,.12),warm*hor*.66);
vec3 noct=vec3(.009,.015,.022)+vec3(.015,.021,.029)*hor;
vec3 reflectSky=contextPhase<.5?mix(daySky,duskSky,smoothstep(0.,.48,contextPhase)):mix(duskSky,noct,smoothstep(.48,1.,contextPhase));
reflectSky*=.82+.31*panelRand;
vec3 glassCol=reflectSky*(.65+.54*fres);
float groupLight=cgHash(vec2(floor((cWorld.x+cWorld.z)/13.),floor(cWorld.y/8.1)));
float lightOn=smoothstep(.52,.72,groupLight)*smoothstep(.15,.43,panelRand);
float floorDetail=smoothstep(.08,.18,cTex.y)*(1.-smoothstep(.82,.94,cTex.y));
float blinds=.8+.2*sin(cTex.x*30.);
vec3 interior=mix(vec3(.58,.42,.24),vec3(.42,.58,.72),step(.7,panelRand))*lightOn*floorDetail*blinds;
float occupancy=smoothstep(.18,.85,contextPhase);
vec3 col=glassCol+interior*occupancy*.50;
diffuseColor.rgb=mix(col,vec3(.035,.044,.052),metal*.60);
`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
totalEmissiveRadiance=mix(glassCol*(.55+.25*fres)+interior*occupancy*.77,vec3(.008,.010,.014),metal*.88);
`);
  };
  m.customProgramCacheKey=()=> 'context-architectural-glazing-v1-'+style;
  return m;
}
function materials(phase){
 const stone=new T.MeshStandardMaterial({name:'Wanxiang natural white stone (source-informed)',color:0xc9cbc5,roughness:.74,metalness:.02});
 const frame=new T.MeshStandardMaterial({name:'Bank of Shanghai pale stone cladding',color:0xaeb8bd,roughness:.61,metalness:.06});
 const silver=new T.MeshStandardMaterial({name:'Foxconn metal folds',color:0x86a2b0,roughness:.35,metalness:.3});
 const black=new T.MeshStandardMaterial({name:'Deep glazing recess and shadow',color:0x17222a,roughness:.79,metalness:.04});
 return {stone,frame,silver,black,wanGlass:glassMaterial('Wanxiang double-height glazing',phase,0),foxGlass:glassMaterial('Foxconn folded double skin glazing',phase,1),bankGlass:glassMaterial('Bank Shanghai central glass',phase,2)};
}
function factory(frame, mat, root){
 const byMat=new Map(), metrics={quads:0,boxes:0,materials:0};
 const batch=(g,m)=>{if(!byMat.has(m))byMat.set(m,[]);byMat.get(m).push(g)};
 const box=(x,y,z,dx,dy,dz,m)=>{if(dx<=0||dy<=0||dz<=0)throw Error('Invalid box');batch(new T.BoxGeometry(dx,dy,dz).translate(x,y,z),m);metrics.boxes++};
 const quad=(p0,p1,p2,p3,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...p0,...p1,...p2,...p3],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();batch(g,m);metrics.quads++};
 const frontQuad=(axis, h0,h1, a,b, fixed, m, d0=0,d1=0,d2=0,d3=0)=>{
  const P=(u,y,v)=>axis==='z'?[u,y,v]:[v,y,u];
  quad(P(a,h0,fixed+d0),P(b,h0,fixed+d1),P(b,h1,fixed+d2),P(a,h1,fixed+d3),m);
 };
 const faceBox=(axis,a,y,fixed,width,height,depth,m)=>axis==='z'?box(a,y,fixed,width,height,depth,m):box(fixed,y,a,depth,height,width,m);
 const finish=()=>{
  const group=new T.Group();group.name='Reconstructed context '+frame.id;group.matrix.copy(frame.m);group.matrixAutoUpdate=false;
  for(const [m,gs] of byMat){const g=mergeGeometries(gs,false);if(!g)throw Error('Incompatible geometry for '+m.name);group.add(new T.Mesh(g,m));for(const q of gs)q.dispose();metrics.materials++}
  root.add(group);return {...metrics,triangles:group.children.reduce((s,o)=>s+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0)};
 };
 return {box,quad,frontQuad,faceBox,finish};
}
function wanxiang(f,m){
 // Most major square sub-region of the OSM polygon, leaving other polygon
 // projections as low podium wings only. Source approx 80 m. Approximate
 // 9 by 8 double-storey rhythm from official architecture photographs.
 const {box,faceBox,frontQuad}=f;
 const a=-14.9,b=31.2,c=-31.1,d=13.1,cx=(a+b)/2,cz=(c+d)/2,W=b-a,D=d-c;
 box(cx,37.5,cz,W-2.4,77.0,D-2.4,m.black);
 // Bounded podium rear L, inferred, not a street-access model.
 box(-8.1,4.3,17.8,37.9,10.6,16.9,m.stone);
 const base=2.7,roof=79.5,head=74.0;
 for(const [axis,fixed,l,r,sgn] of [['z',c,a,b,-1],['z',d,a,b,1],['x',a,c,d,-1],['x',b,c,d,1]]){
  const bay=(r-l)/9,span=bay-.88;
  faceBox(axis,(l+r)/2,1.3,fixed,r-l,2.6,.65,m.stone);
  faceBox(axis,(l+r)/2,(head+roof)/2,fixed,r-l,roof-head,.85,m.stone);
  const steps=[2.7,11.1,19.1,27.1,35.1,43.1,51.1,59.1,67.1,74.0];
  for(let i=0;i<steps.length-1;i++){
   const h0=steps[i]+.37,h1=steps[i+1]-.37;
   for(let j=0;j<9;j++){
    const u=l+(j+.5)*bay;
    frontQuad(axis,h0,h1,u-span/2,u+span/2,fixed-sgn*.43,m.wanGlass);
    // Source's tall ventilation mesh strips and midpoint floor transom.
    faceBox(axis,u+span*.39,(h0+h1)/2,fixed-sgn*.11,.45,h1-h0,.10,m.silver);
    faceBox(axis,u,(h0+h1)/2,fixed-sgn*.21,span,.13,.16,m.black);
   }
   faceBox(axis,(l+r)/2,steps[i],fixed,r-l,.72,.72,m.stone);
  }
  for(let j=0;j<=9;j++)faceBox(axis,l+j*bay,(roof+base)/2,fixed,.82,roof-base,.82,m.stone);
 }
 box(cx,79.8,cz,W+.35,.65,D+.35,m.stone);
}
function foxconn(f,m){
 // Rectangular OSM footprint; four distinct upper solid/glass volumes,
 // recessed axes and folded panel units from architect's photographs.
 const {box,quad,faceBox}=f;
 box(0,5.1,0,65.6,13.4,43.4,m.black);
 for(const x of [-16.7,16.7])for(const z of [-11.4,11.4]){
  const W=29.2,D=18.6,h0=12,h1=74.8;
  box(x,(h0+h1)/2,z,W-1.6,h1-h0,D-1.6,m.black);
  for(const [axis,fixed,l,r,sgn] of [['z',z-D/2,x-W/2,x+W/2,-1],['z',z+D/2,x-W/2,x+W/2,1],['x',x-W/2,z-D/2,z+D/2,-1],['x',x+W/2,z-D/2,z+D/2,1]]){
   const panels=axis==='z'?8:5,levels=16,dy=(h1-h0)/levels,du=(r-l)/panels;
   const P=(u,y,v)=>axis==='z'?[u,y,v]:[v,y,u];
   for(let i=0;i<levels;i++)for(let j=0;j<panels;j++){
    const y0=h0+i*dy,y1=h0+(i+1)*dy, v0=l+j*du,v1=l+(j+1)*du;
    // Alternating folds across taller V bands with a slight slanted edge.
    const warp0=.58*Math.sin(Math.PI*i/4)*(j===0||j===panels-1?.15:1);
    const warp1=.58*Math.sin(Math.PI*(i+1)/4)*(j===0||j===panels-1?.15:1);
    const depth0=sgn*((j%2)?.08:.46),depth1=sgn*((j%2)?.46:.08);
    quad(P(v0+.055+warp0,y0+.065,fixed+depth0),P(v1-.055+warp0,y0+.065,fixed+depth1),P(v1-.055+warp1,y1-.065,fixed+depth1),P(v0+.055+warp1,y1-.065,fixed+depth0),m.foxGlass);
    // Physical narrow metallic ledges on each storey, not generated window dots.
    faceBox(axis,(v0+v1)/2+warp0,y0,fixed+sgn*.17,du,.13,.42,m.silver);
   }
  }
  box(x,h1+.25,z,W+.45,.62,D+.45,m.silver);
 }
 // Inferred glass podium, four storey divisions.
 const {frontQuad}=f;
 for(const [axis,fix,l,r,sgn] of [['z',-21.7,-32.8,32.8,-1],['z',21.7,-32.8,32.8,1],['x',-32.8,-21.7,21.7,-1],['x',32.8,-21.7,21.7,1]]){
  const count=Math.ceil((r-l)/3.2);
  for(let j=0;j<count;j++){let a=l+(r-l)*j/count,b=l+(r-l)*(j+1)/count;frontQuad(axis,1,11.5,a+.12,b-.12,fix+sgn*.14,m.foxGlass);faceBox(axis,a,6.3,fix+sgn*.22,.12,10.7,.34,m.silver)}
  for(const y of [1,4,8,11.5])faceBox(axis,(l+r)/2,y,fix+sgn*.26,r-l,.23,.58,m.silver)
 }
}
function bankShanghai(f,m){
 const {box,faceBox,frontQuad}=f;
 // Lower mapped envelope and stepped podium; observed tall stone piers
 // flank a continuous central glass recess. Distinct from previous solid
 // generic box. No claim measured hidden elevation or crown antenna size.
 box(0,19.8,-1.7,30.5,41.2,27.7,m.black);
 for(const q of [-1,1]){box(q*25.4,19.8,-1.7,19.1,41.2,31.7,m.black);box(q*21.9,129.1,-1.7,12.0,178.2,31.7,m.black);}
 // Central glazing open to a visible shallow inset.
 box(0,125,-1.7,31.0,204.0,27.7,m.black);
 for(const sgn of [-1,1]){
  const z=-1.7+sgn*17.9,inner=z-sgn*2.9;
  for(const s of [-1,1]){
   const wing=s*22.2;
   // Vertical silver-white stone columns and projecting capitals.
   box(wing,130,z,2.3,180,1.9,m.frame);
   box(s*27.8,118,z,2.2,156,1.75,m.frame);
   box(s*15.3,128,z,1.95,171,2.4,m.frame);
   for(const h of [40,89,145,194,220]){
    faceBox('z',s*21.6,h,z,14,.98,1.9,m.frame);
   }
   for(let level=0;level<37;level++){
    const h0=42+level*4.74,h1=h0+4.40;
    for(let i=0;i<4;i++){const u=s*(17.0+i*3.18);frontQuad('z',h0,h1,u-1.38,u+1.38,z-sgn*.64,m.bankGlass)}
   }
   // Stepped flanks with vertically framed bays in lower body.
   for(let level=0;level<9;level++){
    const h0=2+level*4.3,h1=h0+3.9;
    for(let i=0;i<5;i++){const u=s*(17+i*3.6);frontQuad('z',h0,h1,u-1.51,u+1.51,z-sgn*.3,m.bankGlass)}
   }
   for(let i=0;i<=5;i++)faceBox('z',s*(15.1+i*3.8),22,z,.86,39,1.2,m.frame);
   for(const y of [2,39,41])faceBox('z',s*25,y,z,21,.78,1.25,m.frame);
   // Twin upper wings, visibly separated from central crown.
   box(s*24.8,214.4,z-sgn*8.6,7.8,31.2,16.0,m.frame);
   for(let j=0;j<5;j++)frontQuad('z',202+j*4.1,205.6+j*4.1,s*24.8-2.7,s*24.8+2.7,z+sgn*.02,m.bankGlass);
  }
  // 46-floor source building; physical central spandrels and glass.
  for(let level=0;level<43;level++){
   const lo=2.4+level*4.74,hi=lo+4.24;
   for(let i=0;i<9;i++){
    const a=-14.7+i*3.27,b=a+3.12;const mid=(a+b)/2;
    const inset=sgn*(Math.abs(mid)/15.)*1.3;
    frontQuad('z',lo,hi,a,b,inner+inset,m.bankGlass);
   }
   faceBox('z',0,lo-.18,inner+sgn*.35,30,.4,.65,m.frame);
  }
  // Upper crown and its row of upright fins (distinct from flat box).
  for(let j=0;j<=18;j++){const u=-15+j*1.667;box(u,216.8,inner+sgn*Math.abs(u)/15*1.3,.44,13.5,1.10,m.frame)}
  faceBox('z',0,223.5,inner,31,.7,1.1,m.frame);
 }
 // Both side faces retain dark glass with pale piers, avoiding blank walls.
 for(const sgn of [-1,1]){
  const x=sgn*28.3;
  for(let j=0;j<8;j++){
    const a=-18.7+j*4.25;
    for(let i=0;i<37;i++)frontQuad('x',42+i*4.74,46.25+i*4.74,a+.33,a+3.90,x+sgn*.06,m.bankGlass);
    faceBox('x',a,130,x,.62,178,1.0,m.frame);
  }
  box(sgn*23.8,239.0,-1.7,.48,18.0,.48,m.silver); // inferred antenna
 }
}
// Native roof faces are held in a separate shared context material. Remove
// only horizontal triangles at the old exact native roof height and inside
// the matching OSM footprint (1.1 m tolerance for previous geographic fit).
// Never hide the shared primitive or its other buildings.
const OLD_ROOF={'165166856':79.37,'165985305':76.27,'520990197':250.57};
function insideFootprint(e,s,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[c,d]=ring[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;
  const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;
  if(Math.hypot(e-a-t*dx,s-b-t*dy)<=1.1)return true;
  if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function removeObsoleteRoofs(native,enabled){
 native.updateMatrixWorld(true);
 const byID=Object.fromEntries(enabled.map(id=>[id,{triangles:0}]));
 const plans=enabled.map(id=>({id,y:OLD_ROOF[id],ring:bundFrame.context.find(x=>x.id===id).ring}));
 const v=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 native.traverse(o=>{
  if(!o.isMesh||o.material.name!=='Distant unobserved bays')return;
  const g=o.geometry,p=g.attributes.position,I=g.index,keep=[];
  const len=I?I.count:p.count;let changed=0;
  for(let k=0;k<len;k+=3){
   const ids=[0,1,2].map(j=>I?I.getX(k+j):k+j);
   for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ids[j]).applyMatrix4(o.matrixWorld);
   const target=plans.find(q=>v.every(w=>Math.abs(w.y-q.y)<.65)&&v.every(w=>{const [e,s]=fromWorld(...w.toArray());return insideFootprint(e,s,q.ring)}));
   if(target){byID[target.id].triangles++;changed++;}else keep.push(...ids);
  }
  if(changed){o.geometry=g.clone();o.geometry.setIndex(keep);o.geometry.computeBoundingSphere();}
 });
 return byID;
}
export function createContextArchitecture(scene, nativeGroup, options={}){
 const phase={value:0},m=materials(phase),g=new T.Group();g.name='Source-supported Pudong context architecture candidate';scene.add(g);
 const enabled=options.ids||CONTEXT_IDS,stats={};
 const obsoleteRoof=removeObsoleteRoofs(nativeGroup,enabled);
 // Hide only exact original material primitive and leave all other context
 // surfaces/geometry untouched. Fail if an expected target is missing.
 const found=new Set();
 nativeGroup.traverse(o=>{if(o.isMesh&&enabled.includes(o.material.name.replace(/^Dusk bays /,''))&&o.material.name.startsWith('Dusk bays ')){found.add(o.material.name.slice(10));o.visible=false}});
 for(const id of enabled){
  if(!found.has(id))throw Error('Cannot replace missing contextual material '+id);
  const b=factory(fitFrame(id),m,g);
  if(id==='165166856')wanxiang(b,m);else if(id==='165985305')foxconn(b,m);else if(id==='520990197')bankShanghai(b,m);
  stats[id]={...b.finish(),obsoleteNativeRoofTriangles:obsoleteRoof[id].triangles};
 }
 function setMode(mode){
  phase.value=mode==='night'?1:mode==='dusk'?.48:0;
  for(const [mat,color,d,n] of [[m.stone,0xe6e1d3,.19,.32],[m.frame,0xbbc5c8,.052,.095],[m.silver,0x829cb0,.036,.07]]){
   mat.emissive.setHex(color);mat.emissiveIntensity=mode==='night'?n:mode==='dusk'?d:0;
  }
 }
 return {group:g,stats,setMode};
}
