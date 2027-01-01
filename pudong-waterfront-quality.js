// Physical Convention Centre/MAP replacement. Read docs/PUDONG-WATERFRONT-QUALITY.md.
// Globe colour charts are fixed in the sphere's object-space directions and
// alpha-masked to source-visible surfaces, never attached to the viewer.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
const CONV='40778072', MAP='803292747';
const P=(e,s,y)=>new T.Vector3(...toWorld(e,s,y));
const ringFor=id=>bundFrame.context.find(b=>b.id===id).ring;
function inside(e,s,R,tol=1.1){let hit=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)hit=!hit;}return hit}
const NATIVE={
 'Convention stone':{id:CONV,total:101,target:101},
 'Northern bank observed surfaces':{id:CONV,total:15578,target:15556},
 'Museum framed river window':{id:MAP,total:2,target:2},
 'Museum pale stone':{id:MAP,total:44,target:44}
};
// Explicit, fail-closed native scope: the old duplicated globe mesh and
// dedicated low podium / MAP faces are removed; the 22 unrelated source
// triangles on the shared Northern bank primitive remain bit-exact.
export function suppressWaterfrontNative(native){
 native.updateMatrixWorld(true);const plans=[],scope={};
 native.traverse(o=>{
  if(!o.isMesh||!(o.material.name in NATIVE))return;
  const name=o.material.name,expected=NATIVE[name],R=ringFor(expected.id),g=o.geometry,I=g.index,a=g.attributes.position,v=new T.Vector3(),keep=[];
  if(scope[name]||!I||I.count/3!==expected.total||!o.visible)throw Error('Unexpected waterfront native primitive '+name);
  let count=0,partial=0,height=[Infinity,-Infinity],removedIndices=[];
  for(let k=0;k<I.count;k+=3){
   const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],verts=ids.map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);return fromWorld(...v.toArray())});
   let q=verts.map(p=>inside(p[0],p[1],R));
   if(q.every(Boolean)){count++;removedIndices.push(k/3);for(const p of verts){height[0]=Math.min(height[0],p[2]);height[1]=Math.max(height[1],p[2])}}
   else{if(q.some(Boolean))partial++;keep.push(...ids);}
  }
  if(count!==expected.target||partial>0)throw Error('Unexpected waterfront triangle scope '+name+': '+count+'/'+partial);
  scope[name]={id:expected.id,original:expected.total,removed:count,retained:keep.length/3,partial,height,unchangedAttributes:true};
  let replacement=null;
  if(keep.length){replacement=g.clone();replacement.setIndex(keep);replacement.computeBoundingSphere();for(const [n,b] of Object.entries(g.attributes)){if(b.array.length!==replacement.attributes[n].array.length||!b.array.every((x,j)=>x===replacement.attributes[n].array[j]))throw Error('Changed native attributes '+n);}}
  plans.push({o,replacement});
 });
 if(Object.keys(scope).length!==Object.keys(NATIVE).length)throw Error('Waterfront native primitive missing');
 for(const {o,replacement} of plans){if(replacement)o.geometry=replacement;else o.visible=false;}
 return scope;
}
function makeMaterial(name,color,roughness=.7,metalness=.01,night=0,emit=0){
 const m=new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide});
 m.userData.night=night;m.userData.emit=emit;return m;
}
function graniteMaterial(){
 const m=makeMaterial('MAP flamed white granite and ashlar joints',0xd6d2c8,.78,.02,0xdedbc9,.24);
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wfp,nfp;').replace('#include <project_vertex>','#include <project_vertex>\nwfp=(modelMatrix*vec4(transformed,1.)).xyz;nfp=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wfp,nfp;float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 n=abs(normalize(nfp));vec2 uv=vec2(n.x>n.z?wfp.z:wfp.x,wfp.y);
     if(n.y>.55)uv=wfp.xz;
     vec2 g=uv/vec2(2.42,1.25);vec2 f=fract(g);
     float j=1.-smoothstep(.007,.007+max(.015,min(fwidth(g.x),.1)),min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
     float block=.94+.085*hsh(floor(g));float noisy=.98+.035*hsh(floor(uv*40.));
     diffuseColor.rgb*=block*noisy*(1.-j*.09);`);
 };
 m.customProgramCacheKey=()=> 'map-white-granite-v3';return m
}
function facadeGlass(name,phase,{gallery=false,lower=false,arch=false}={}){
 const m=makeMaterial(name,arch?0x40525c:0x586f81,.24,.35,0xffffff,1);
 m.onBeforeCompile=sh=>{
  sh.uniforms.wfq=phase;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wp,wn;varying vec2 guv;').replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;wn=normalize(mat3(modelMatrix)*normal);guv=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 wp,wn;varying vec2 guv;uniform float wfq;
  float whash(vec2 p){return fract(sin(dot(p,vec2(14.219,63.192)))*43758.5453);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
  vec3 n=normalize(wn),v=normalize(cameraPosition-wp),ref=reflect(-v,n);
  float fres=pow(1.-clamp(abs(dot(n,v)),0.,1.),4.);
  float skyMix=clamp(.65+.7*ref.y,0.,1.);
  vec3 ds=mix(vec3(.08,.14,.18),vec3(.30,.37,.42),skyMix),ns=mix(vec3(.009,.013,.022),vec3(.025,.037,.053),skyMix);
  vec3 glassCol=mix(ds,ns,smoothstep(0.,1.,wfq))*(.60+.35*fres);
  float floorBand=smoothstep(.04,.16,fract(wp.y/3.6))*(1.-smoothstep(.87,.98,fract(wp.y/3.6)));
  float strips=.65+.35*whash(floor(vec2(wp.z/4.0,wp.y/3.6)));
  ${gallery?lower?`vec3 lit=vec3(.012,.19,.38)*(.40+.65*floorBand)*strips;`:`float top=smoothstep(.06,.17,fract(guv.y))*(1.-smoothstep(.82,.96,fract(guv.y)));vec3 lit=mix(vec3(.04,.35,.61),vec3(.46,.79,.91),top)*(.96+.04*sin(wp.z*.37));`:`float tenancy=smoothstep(.46,.84,whash(floor(vec2(wp.z/3.,wp.y/4.))));vec3 lit=mix(vec3(.24,.17,.08),vec3(.10,.18,.23),strips)*tenancy*floorBand;`}
  diffuseColor.rgb=glassCol*.58;
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance=glassCol*.68+lit*wfq*${gallery?lower?'1.25':'1.70':'0.85'};`);
 };
 m.customProgramCacheKey=()=> 'waterfront-glass-v3-'+[gallery,lower,arch].join('-');return m;
}
function globeMaterial(atlas,phase,center,id){
 const m=makeMaterial('Convention source-chart globe '+id,0x53776e,.35,.28,0xffffff,1);
 const basis=(e,s,y)=>{const axis=P(e,s,y).sub(center).normalize(),right=new T.Vector3(0,1,0).cross(axis).normalize(),up=axis.clone().cross(right).normalize();return {axis,right,up}};
 const d=basis(.095179,-198.802625,1.198008),n=basis(316.030342,-34.242075,3.211603);
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{wfAtlas:{value:atlas},wfPhase:phase,wfDayAxis:{value:d.axis},wfDayRight:{value:d.right},wfDayUp:{value:d.up},wfNightAxis:{value:n.axis},wfNightRight:{value:n.right},wfNightUp:{value:n.up},wfGlobe:{value:id==='south'?1:0}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gn;').replace('#include <project_vertex>','#include <project_vertex>\ngn=normalize(position);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 gn;uniform sampler2D wfAtlas;uniform float wfPhase,wfGlobe;uniform vec3 wfDayAxis,wfDayRight,wfDayUp,wfNightAxis,wfNightRight,wfNightUp;
    float whash(vec2 p){return fract(sin(dot(p,vec2(23.41,91.27)))*42351.17);}
    vec4 wfChart(vec3 n,vec3 axis,vec3 right,vec3 up,vec2 offset){
      vec2 uv=vec2(dot(n,right),dot(n,up))*.5+.5;
      vec4 c=texture2D(wfAtlas,clamp(uv,.002,.998)*.5+offset);
      c.a*=smoothstep(.09,.40,dot(n,axis));return c;
    }`).replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n=normalize(gn);
    float lat=asin(n.y),lon=atan(n.z,n.x);
    vec2 grid=vec2(lon*10.1859,(lat+1.57)*12.1);
    vec2 f=fract(grid);
    float rib=1.-smoothstep(.024,.072,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
    float level=fract((lat+1.57)*5.2);
    float horizontal=smoothstep(.03,.16,level)*(1.-smoothstep(.20,.35,level));
    float tenancy=.40+.60*whash(floor(vec2(lon*4.8,(lat+1.57)*5.2)));
    vec3 dayFallback=mix(vec3(.085,.141,.15),vec3(.13,.25,.25),smoothstep(-.4,.75,n.y));
    vec3 nightFallback=mix(vec3(.015,.055,.044),vec3(.32,.43,.32),horizontal)*tenancy;
    dayFallback*=1.-rib*.58;nightFallback*=1.-rib*.78;
    vec4 dc=wfChart(n,wfDayAxis,wfDayRight,wfDayUp,vec2(wfGlobe*.5,.5));
    vec4 nc=wfChart(n,wfNightAxis,wfNightRight,wfNightUp,vec2(.5,0.));
    float twilight=smoothstep(.10,.95,wfPhase);
    vec3 dayCol=mix(dayFallback,dc.rgb,dc.a*.96);
    vec3 nightCol=mix(nightFallback,nc.rgb,nc.a*.96*wfGlobe);
    vec3 photocol=mix(dayCol,nightCol,twilight);
    diffuseColor.rgb=photocol*.22;
    `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      totalEmissiveRadiance=photocol*mix(.92,1.32,twilight);`);
 };
 m.customProgramCacheKey=()=> 'waterfront-source-globe-v3-'+id;
 return m
}
function clipEast(R,east){
 let out=[];for(let i=0,j=R.length-1;i<R.length;j=i++){const A=R[j],B=R[i],a=A[0]>=east,b=B[0]>=east;
 if(a!==b){const t=(east-A[0])/(B[0]-A[0]);out.push([east,A[1]+t*(B[1]-A[1])]);}
 if(b)out.push(B);}
 return out
}
export async function addWaterfrontQuality(scene,native,{atlasURL='./private-assets/pudong-waterfront-globes-v3.png'}={}){
 const atlas=await new T.TextureLoader().loadAsync(atlasURL);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const scope=suppressWaterfrontNative(native),g=new T.Group();g.name='Source-bounded Convention Centre and MAP V3';scene.add(g);
 const phase={value:0},all=new Map(),unmerged=[];
 const stone=makeMaterial('Convention natural cream stone',0xbab5a8,.73,.01,0xd0a8d7,.25);
 const litStone=makeMaterial('Convention architectural rose-lit stone',0xc6bcb0,.70,.02,0xd8b4e7,.42);
 const band=makeMaterial('Convention pale projecting plinth cornices',0xc9c6bb,.67,.02,0xa9d9c2,.24);
 const metal=makeMaterial('Convention mullioned silver glazing frame',0x909a98,.38,.55,0x8db7a5,.15);
 const baseGlass=facadeGlass('Convention lower ribbon windows',phase,{arch:true});
 const archGlass=facadeGlass('Convention deep arch glazing',phase,{arch:true});
 const granite=graniteMaterial(),mapGlass=facadeGlass('MAP upper long mirror gallery',phase,{gallery:true}),lowerGlass=facadeGlass('MAP lower long mirror gallery',phase,{gallery:true,lower:true}),stairGlass=facadeGlass('MAP recessed side and entrance glazing',phase);
 const dark=makeMaterial('Shadow side and soffits',0x202327,.86,.01,0x21242a,.12);
 function add(geo,m,mtx=null){if(mtx)geo.applyMatrix4(mtx);if(!all.has(m))all.set(m,[]);all.get(m).push(geo);}
 const B=(w,h,d,x,y,z,m)=>add(new T.BoxGeometry(w,h,d).translate(x,y,z),m);
 function prism(R,y0,y1,m){
  const q=R.map(r=>P(...r,0)),s=new T.Shape(q.map(v=>new T.Vector2(v.x,-v.z)));
  const geo=new T.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,curveSegments:2});geo.rotateX(-Math.PI/2);geo.translate(0,y0,0);add(geo,m)
 }
 function basis(A,B,y=0){const a=P(...A,y),b=P(...B,y),D=b.clone().sub(a),L=D.length(),u=D.normalize(),v=new T.Vector3(0,1,0),n=new T.Vector3(u.z,0,-u.x);if(n.x<0)n.negate();return {a,u,v,n,L,center:a.clone().lerp(b,.5)}}
 function segment(A,B,y,h,d,m,offset=0,u0=0,u1=1){
  const f=basis(A,B,y),o=f.a.clone().addScaledVector(f.u,f.L*(u0+u1)/2).addScaledVector(f.n,offset);
  const R=new T.Matrix4().makeBasis(f.u,f.v,f.n);R.setPosition(o);add(new T.BoxGeometry(f.L*(u1-u0),h,d),m,R);
 }
 function face(f,shape,m,x,y,offset,depth=0){const r=new T.Matrix4().makeBasis(f.u,f.v,f.n);r.setPosition(f.a.clone().addScaledVector(f.u,x).addScaledVector(f.n,offset).addScaledVector(f.v,y));add(depth?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:14}):new T.ShapeGeometry(shape,14),m,r);}
 function rect(w,h){const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();return s;}
 function arched(w,h){const sh=new T.Shape(),r=w/2,sp=h-r;sh.moveTo(-r,0);sh.lineTo(r,0);sh.lineTo(r,sp);sh.absarc(0,sp,r,0,Math.PI,false);sh.closePath();return sh;}
 // Ground and exact footprint podium, with globe bases and lower glazing.
 prism(ringFor(CONV),-1.37,3.6,stone);
 for(const [id,e,s,r,h] of [['north',613.5745,-247.3952,25.712,22.0],['south',540.0019,-147.2587,21.1915,21.7]]){
  const c=P(e,s,h),floor=10.4,theta=Math.acos((floor-h)/r),gm=globeMaterial(atlas,phase,c,id);
  const obj=new T.Mesh(new T.SphereGeometry(r,112,64,0,2*Math.PI,0,theta),gm);obj.position.copy(c);g.add(obj);unmerged.push(obj);
  const baseR=r*Math.sqrt(1-((floor-h)/r)**2);
  for(const [lo,hi,rad,m] of [[3.5,4.2,baseR*1.04,band],[4.2,6.65,baseR*.98,baseGlass],[6.65,7.36,baseR*1.03,band],[7.36,9.95,baseR*.985,baseGlass],[9.95,10.48,baseR*1.04,band]]){
   const geo=new T.CylinderGeometry(rad,rad,hi-lo,96);geo.translate(...P(e,s,(lo+hi)/2).toArray());add(geo,m);
  }
  for(let j=0;j<52;j++){const a=j*Math.PI*2/52;const pos=P(e,s,6.96).add(new T.Vector3(Math.cos(a)*baseR*.994,0,Math.sin(a)*baseR*.994));add(new T.BoxGeometry(.115,5.64,.12).translate(...pos.toArray()),metal);}
 }
 // Building-facing outer edge and ten/nine visible repeated arch bays.
 const edge=[[579.12,-241.74],[558.28,-223.36],[543.99,-204.26],[534.8,-185.15],[530.6,-166.24]];
 for(let i=0;i<edge.length-1;i++){
  const A=edge[i],C=edge[i+1],f=basis(A,C),L=f.L,N=Math.max(2,Math.round(L/8.5)),w=L/N;
  segment(A,C,15.2,31.0,1.2,dark,-2.8);
  segment(A,C,29.9,1.0,15.0,stone,-7.2);
  for(const [y,h,dep] of [[.25,2.4,1.0],[3.3,1.0,1.45],[13.2,1.0,1.8],[29,2.3,1.5],[30.4,.75,2.4],[31.25,.78,2.2],[32.05,.60,1.5]])segment(A,C,y,h,dep,litStone,.33);
  for(let j=0;j<N;j++){
   const x=(j+.5)*w,gw=w*.65,gh=14.7,start=13.7;
   face(f,rect(w,9.15),stone,x,8.06,-.10,.85);
   face(f,rect(gw,8.45),baseGlass,x,7.95,.80,.04);
   face(f,arched(gw,gh),archGlass,x,start,-.20,.04);
   const upper=new T.Shape();upper.moveTo(-w/2,0);upper.lineTo(w/2,0);upper.lineTo(w/2,15.3);upper.lineTo(-w/2,15.3);upper.closePath();
   const hole=arched(gw,gh);upper.holes.push(new T.Path(hole.getPoints(20)));
   face(f,upper,stone,x,start,0,.85);
   for(const off of [-gw*.44,-gw*.22,0,gw*.22,gw*.44]){
    face(f,rect(.105,8.42),metal,x+off,7.95,.90,.05);
    const pHeight=gh-gw*.5+Math.sqrt(Math.max(0,(gw*.5)**2-off**2));
    face(f,rect(.105,pHeight-.08),metal,x+off,start+pHeight*.5,-.05,.07);
   }
   for(const y of [5.15,8.0,10.7,17.4,21.3,25.1])face(f,rect(gw,.115),metal,x,y,y<13?.90:-.05,.09)
   const pp=f.a.clone().addScaledVector(f.u,j*w+.35).addScaledVector(f.n,1.06);
   add(new T.CylinderGeometry(.70,.80,25.9,16).translate(pp.x,15.5,pp.z),litStone);
   const R=new T.Matrix4().makeBasis(f.u,f.v,f.n);for(const y of [3.15,4.4,28.2,29.05]){const M=R.clone();M.setPosition(pp.x,y,pp.z);add(new T.BoxGeometry(1.82,.70,1.75),litStone,M)}
  }
 }
 // Museum's solid white granite shell and genuinely recessed stacked halls.
 // OSM west edge 54.53m; official clear gallery dimensions 53x5.2x(6/11)m.
 const ma=[513.87,-87.79],mb=[514.13,-33.26],R=ringFor(MAP),f=basis(ma,mb),G=f.L,frontA=(G-53)/2/G,frontB=1-frontA;
 prism(clipEast(R,519.93),-1.37,27.8,granite);
 // Front lobby base, granite transfer beams, and deep top roof.
 for(const [y,h,dep,material] of [[2.3,7.34,6.35,granite],[12.35,.90,6.35,granite],[25.85,2.0,6.35,granite],[27.36,.9,6.7,granite]])segment(ma,mb,y,h,dep,material,-2.50);
 // 5.2m-deep black backing and sidewall pairs; light field is a physically
 // inset neutral coloured gallery illumination, not copyrighted exhibition.
 for(const [y,h,m] of [[8.9,6,lowerGlass],[19.1,11,mapGlass]]){
   segment(ma,mb,y,h,.09,m,-.33,frontA,frontB);
   segment(ma,mb,y,h,.15,dark,-5.51,frontA,frontB);
   const frameM=makeMaterial('MAP anodized pale gallery frame',0xb4bbb7,.33,.40,0x9ac4ca,.13);
   // Source's broad unobstructed display has a restrained subdivision rather
   // than a dense bright checkerboard. Structural joints have real depth.
   for(let j=0;j<=15;j++){const t=frontA+(frontB-frontA)*j/15;const pos=f.a.clone().addScaledVector(f.u,G*t).addScaledVector(f.n,-.10);
    const Rg=new T.Matrix4().makeBasis(f.u,f.v,f.n);Rg.setPosition(pos.x,y,pos.z);add(new T.BoxGeometry(.065,h,.10),frameM,Rg);}
   for(const [a,b] of [[0,frontA],[frontB,1]])segment(ma,mb,y,h,6.35,granite,-2.50,a,b);
 }
 // Upper granite-framed slab, darker recessed side circulation light strips.
 // Side wing positions are constrained inside the mapped envelope; roof
 // cooling housing heights and interiors are inferred, not surveyed.
 const side=[ [522.3,-86.7],[521.9,-34.1] ];
 segment(...side,28.6,1.70,13.3,granite,-3.0);
 // Granite facade side cap (north wing); no copied museum logo or artwork.
 prism([[520.5,-86.0],[529.6,-86.0],[529.6,-76.3],[520.5,-76.3]],27.6,31.7,granite);
 // Side hall on southeast-facing return: narrow glazing, structural floor
 // slabs set within actual solid map mass instead of generic window dots.
 const rA=[514.2,-33.25],rB=[522.05,-33.38];
 for(let j=0;j<3;j++){segment(rA,rB,4.0+j*6.35,5.7,.12,stairGlass,.15,.025,.975);segment(rA,rB,7.05+j*6.35,.55,.40,granite,.20)}
 // Source-supported bridge dimension (53m) is not instantiated here: source
 // plan endpoints / height have not been independently recovered.
 for(const [m,gs] of all){
  const mixed=gs.some(x=>x.index===null)&&gs.some(x=>x.index!==null);
  const arr=mixed?gs.map(x=>x.index?x.toNonIndexed():x):gs;
  const mesh=mergeGeometries(arr);if(!mesh)throw Error('Incompatible waterfront geometry '+m.name);mesh.computeBoundingSphere();g.add(new T.Mesh(mesh,m));for(const q of gs)q.dispose();if(mixed)for(const q of arr)if(!gs.includes(q))q.dispose();
 }
 const metrics={triangles:g.children.reduce((s,o)=>s+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0),drawCalls:g.children.length,chartSource:'fixed scene-space globe chart, three CC0 chart quadrants',scope};
 return {group:g,metrics,setMode(mode){const strength=mode==='night'?1:mode==='dusk'?.48:0;phase.value=strength;for(const m of all.keys()){m.emissive.setHex(m.userData.night||0);m.emissiveIntensity=(m.userData.emit||0)*strength;}}}
}
