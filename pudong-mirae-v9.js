// Mirae Asset Tower, exact native 41-corner plan and 179.89764m height.
// Real physical recessed curtain wall, bounded podium and distinct crown.
// CC0 17 April 2026 overcast and night source 1; see docs/PUDONG-MIRAE-V9.md.
import * as T from 'three';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
import data from './reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
import {loadMiraeHybridData,validateMiraeHybridData,createMiraeHybridAppearance,attachMiraeHybridAppearance} from './pudong-mirae-hybrid-v92.js';
import {loadMiraeV93Data,validateMiraeV93Data,createMiraeV93Appearance,attachMiraeV93Appearance} from './pudong-mirae-hybrid-v93.js';
const ID='448242492',R=bundFrame.context.find(q=>q.id===ID).ring;
const B=-1.3671777817673387,H=178.53046313745017;
const P=data.ring.map(q=>new T.Vector3(...toWorld(...q.native,B)));
const C=P.reduce((v,p)=>v.add(p),new T.Vector3()).multiplyScalar(1/P.length),L=[];let total=0;
for(let i=0;i<P.length;i++){L.push(total);total+=P[i].distanceTo(P[(i+1)%P.length]);}L.push(total);
function inside(e,s,tol=1.1){let hit=false;for(let i=0,j=R.length-1;i<R.length;j=i++){const [a,b]=R[i],[c,d]=R[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)hit=!hit;}return hit;}
export function suppressMiraeNative(native){
 native.updateMatrixWorld(true);const v=new T.Vector3(),hide=[],plans=[],verts=new Map();let removed=0,partial=0,orig=0,retained=0,attributes=true;
 const save=q=>{const [e,s,y]=fromWorld(...q.toArray());verts.set([e,s,y].map(x=>x.toFixed(5)).join(','),[e,s,y]);};
 native.traverse(o=>{if(!o.isMesh||!o.material)return;const n=o.material.name,g=o.geometry,I=g.index,a=g.attributes.position;
 if(n==='Mirae curved glass upper trial'){if(!I||I.count/3!==36||!o.visible)throw Error('Mirae unique native scope mismatch');let lo=Infinity,hi=-Infinity;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());if(!inside(e,s))throw Error('Mirae unique bounds mismatch');lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);save(v);}if(Math.abs(lo-B)>.05||Math.abs(hi-H)>.05)throw Error('Mirae native height mismatch');hide.push(o);}
 if(n!=='Distant unobserved bays')return;if(!I)throw Error('Mirae shared indexed geometry required');orig+=I.count/3;const keep=[];
 for(let k=0;k<I.count;k+=3){const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],q=ids.map(i=>{let w=new T.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...w.toArray());return {w,match:w.y>=B-.06&&w.y<=H+.06&&inside(e,s)};});if(q.every(x=>x.match)){removed++;q.forEach(x=>save(x.w));continue;}if(q.some(x=>x.match))partial++;keep.push(...ids);}
 retained+=keep.length/3;if(keep.length!==I.count){const c=g.clone();c.setIndex(keep);for(const [n,b] of Object.entries(g.attributes)){if(c.attributes[n].array.length!==b.array.length||!b.array.every((x,j)=>x===c.attributes[n].array[j]))attributes=false;}c.computeBoundingSphere();plans.push({o,c});}
 });
 if(hide.length!==1||plans.length!==1||removed!==85||partial||!attributes||verts.size!==82)throw Error('Mirae native scope mismatch unique/shared/partial/vertices '+hide.length+'/'+removed+'/'+partial+'/'+verts.size);
 let maxPlan=0;for(const p of data.ring){for(const y of [B,H]){const nearest=Math.min(...[...verts.values()].map(q=>Math.hypot(q[0]-p.native[0],q[1]-p.native[1],q[2]-y)));maxPlan=Math.max(maxPlan,nearest);}}
 if(maxPlan>.002)throw Error('Mirae exact native vertex mismatch '+maxPlan);
 hide.forEach(o=>o.visible=false);plans.forEach(({o,c})=>o.geometry=c);
 return {id:ID,uniqueTriangles:36,sharedTrianglesRemoved:85,sharedOriginal:orig,sharedRetained:retained,partial,untouchedAttributes:attributes,exactPlanVertices:41,exactNativeVertexMaxErrorM:maxPlan,worldHeight:H,ground:B};
}
function glassMaterial(phase,coherent=false){
 const m=new T.MeshStandardMaterial({name:'Mirae exact curved dark blue-green curtain wall recessed glazing',color:0xffffff,roughness:.20,metalness:.28,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});
 m.onBeforeCompile=sh=>{sh.uniforms.miraePhase=phase;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 mw,mn;varying vec2 muv;').replace('#include <project_vertex>','#include <project_vertex>\nmw=(modelMatrix*vec4(transformed,1.)).xyz;mn=normalize(mat3(modelMatrix)*normal);muv=uv;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 mw,mn;varying vec2 muv;uniform float miraePhase;
 float mh(vec2 a){return fract(sin(dot(a,vec2(23.317,91.637)))*42131.253);}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 n=normalize(mn),v=normalize(cameraPosition-mw),ref=reflect(-v,n);
 float f=.18+.82*pow(1.-clamp(abs(dot(n,v)),0.,1.),3.0);
 float horizon=clamp(.65+.7*ref.y,0.,1.);
 // Real source shows broad understated dark blue/green overcast glass. The
 // view-dependent sky term is analytic (not a calibrated HDR exposure).
 vec3 daySky=mix(vec3(.016,.029,.045),vec3(.049,.078,.099),horizon);
 vec3 duskSky=mix(vec3(.008,.015,.025),vec3(.018,.035,.050),horizon);
 vec3 nightSky=mix(vec3(.003,.006,.009),vec3(.010,.022,.028),horizon);
 vec3 sky=miraePhase<.5?mix(daySky,duskSky,smoothstep(0.,.48,miraePhase)):mix(duskSky,nightSky,smoothstep(.48,1.,miraePhase));
 float col=floor(muv.x/2.1),row=floor((muv.y-32.5)/4.05);float cell=mh(vec2(col,row));
 float tenancy=mh(vec2(floor(muv.x/10.5),row));float floorGroup=mh(vec2(row,21.13));
 float broad=smoothstep(.40,.73,tenancy*.73+floorGroup*.27);float variation=.86+.23*cell;
 vec3 glassCol=sky*(.60+.49*f)*variation*${coherent?'mix(.76,1.,smoothstep(.0,.32,miraePhase))':'1.0'};
 diffuseColor.rgb=glassCol*.63;
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 // Observed office windows illuminate broad neighboring panes together,
 // with alternating dark mechanical/floor bands, not isolated random dots.
 float fx=fract(muv.x/2.1);float fy=fract((muv.y-32.5)/4.05);
 float occupancy=${coherent?'smoothstep(.27,.93,miraePhase)':'smoothstep(.14,.86,miraePhase)'};
 float blind=.76+.24*cos(fx*17.4)*cos(fx*17.4);
 float ceiling=.72+.28*smoothstep(.40,.82,fy);
 vec3 cool=mix(vec3(.11,.40,.39),vec3(.38,.66,.59),cell);
 vec3 neutral=mix(vec3(.38,.62,.40),vec3(.68,.75,.49),cell);
 vec3 warm=vec3(.80,.45,.16);
 vec3 room=mix(cool,neutral,smoothstep(113.,145.,muv.y));room=mix(room,warm,step(.93,cell)*.62);
 totalEmissiveRadiance=glassCol*(.42+.44*f)+${coherent?'vec3(.007,.016,.020)*occupancy*(.55+.45*f)+room*(.09+.72*broad)*(.52+.48*cell)*blind*ceiling*occupancy*.90':'room*broad*blind*ceiling*occupancy*.82'};
 `);
 };m.customProgramCacheKey=()=> 'mirae-v9-coherent-glass-'+coherent;return m;
}
function metalMaterial(name,phase,color,emission,sourceStyle=0,coherent=false){
 const m=new T.MeshStandardMaterial({name,color,roughness:.39,metalness:.35,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});
 m.onBeforeCompile=sh=>{sh.uniforms.miraePhase=phase;sh.uniforms.miraeMetalGlow={value:emission};sh.uniforms.miraeStyle={value:sourceStyle};sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 mw,mn;varying vec2 muv;').replace('#include <project_vertex>','#include <project_vertex>\nmw=(modelMatrix*vec4(transformed,1.)).xyz;mn=normalize(mat3(modelMatrix)*normal);muv=uv;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 mw,mn;varying vec2 muv;uniform float miraePhase,miraeMetalGlow,miraeStyle;
 // Analytic periodic pulse integral, exactly box-filtered across the projected
 // pixel footprint. The result remains stable when one pixel spans multiple LED bars.
 float ledIntegral(float x){return floor(x)*.24+clamp(fract(x)-.38,0.,.24);}
 `)
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec3 n=normalize(mn),v=normalize(cameraPosition-mw);float f=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
 // Narrow steel mullions and dark floor spandrels; subdued glass reflections
 // remain distinct from true illuminated office glazing.
 float q=1.-smoothstep(.0,.95,miraePhase);diffuseColor.rgb*=mix(.45,.88,q)*(.72+.28*f);
 ${coherent?`vec3 ref=reflect(-v,n);float horizon=clamp(.65+.7*ref.y,0.,1.);float gF=.18+.82*f;
 vec3 refDay=mix(vec3(.016,.029,.045),vec3(.049,.078,.099),horizon)*(.60+.49*gF)*.76;
 if(miraeStyle>.5){float k0=1.-smoothstep(.0,.32,miraePhase);diffuseColor.rgb=mix(diffuseColor.rgb,refDay*.63*.90,k0);}`:''}
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec3 dark=vec3(.008,.015,.022),day=vec3(.014,.028,.041);float k=smoothstep(.18,.95,miraePhase);
 vec3 outGlow=mix(day,dark,k)*miraeMetalGlow;
 ${coherent?`if(miraeStyle>.5){float d=1.-smoothstep(.0,.32,miraePhase);outGlow=mix(outGlow,refDay*(.42+.44*gF)*.90,d);}
 // Both the physically separated narrow actual bars and the adjacent dark
 // backing share the same analytically box-filtered light program. This
 // estimates unresolved strip energy without sparse subpixel aliasing.
 if(miraeStyle>.5&&miraeStyle<1.5){float x=muv.x/.83;float fw=max(.006,fwidth(x));float coverage=clamp((ledIntegral(x+fw*.5)-ledIntegral(x-fw*.5))/fw,0.,1.);
 float k=smoothstep(.40,.94,miraePhase);vec3 red=vec3(.20,.012,.024)+vec3(2.85,.075,.19)*coverage;
 outGlow=mix(outGlow,red,k);}`:`if(miraeStyle>.5){float y=clamp((muv.y-151.)/27.53,0.,1.);float wave=.86+.14*cos(muv.x*1.41)*cos(muv.x*1.41);outGlow=mix(vec3(.012,.024,.035),vec3(3.05,.10,.27)*wave*(.84+.16*y),smoothstep(.28,.92,miraePhase));}`}
 totalEmissiveRadiance=outGlow;
 `);
 };m.customProgramCacheKey=()=> 'mirae-v9-metal-'+name+'-'+coherent;return m;
}
function masonry(phase){const m=new T.MeshStandardMaterial({name:'Mirae low horizontal podium limestone and metal cladding',color:0x95816a,roughness:.83,metalness:.02,emissive:0xffffff,emissiveIntensity:1,side:T.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.miraePhase=phase;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 muv;').replace('#include <project_vertex>','#include <project_vertex>\nmuv=uv;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 muv;uniform float miraePhase;').replace('#include <color_fragment>',`#include <color_fragment>
 vec2 h=floor(muv/vec2(4.,1.8));float r=fract(sin(dot(h,vec2(12.54,57.39)))*41356.7);diffuseColor.rgb*=.79+.14*r;
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float base=exp(-max(0.,muv.y)/12.);totalEmissiveRadiance=vec3(.072,.042,.019)*(base*.65+.12)*smoothstep(.10,.95,miraePhase);
 `);};m.customProgramCacheKey=()=> 'mirae-podium-v9';return m;}
export async function addMiraeV9(scene,native,{signURL='./private-assets/pudong-mirae-sign-v9.png',coherent=false,hybrid=false,hybridURL='./private-assets/pudong-mirae-hybrid-v92.json',hybridData=null,atmosphereCorrected=false,hybridV93URL='./private-assets/pudong-mirae-hybrid-v93.json'}={}){
 if(atmosphereCorrected&&!hybrid)throw Error('Mirae V9.3 requires hybrid physical source mode');
 if(hybrid&&!coherent)throw Error('Mirae hybrid requires coherent physical crown/lettering');
 const samples=hybrid?(atmosphereCorrected?(hybridData?validateMiraeV93Data(hybridData):await loadMiraeV93Data(hybridV93URL)):(hybridData?validateMiraeHybridData(hybridData):await loadMiraeHybridData(hybridURL))):null,appearance=hybrid?(atmosphereCorrected?createMiraeV93Appearance(samples):createMiraeHybridAppearance(samples)):null;
 const scope=suppressMiraeNative(native),root=new T.Group();root.name='Mirae Asset Tower native-plan physically recessed curtain wall V9';scene.add(root);
 const phase={value:0},gs=new Map(),signs=[];let windows=0,ledStrips=0,podiumStrips=0;
 // A single batched buffer per physically distinct material. No overlapping
 // full facade behind each pane; all glass/frames/spandrels occupy disjoint areas.
 function surf(a,b,c,d,m,uv,ap=null){let t=gs.get(m);if(!t){t={pos:[],uv:[],indices:[],day:[],night:[],weight:[]};gs.set(m,t);}const i=t.pos.length/3;t.pos.push(...a.toArray(),...b.toArray(),...c.toArray(),...d.toArray());t.uv.push(...uv);t.indices.push(i,i+1,i+2,i,i+2,i+3);if(hybrid){const q=ap||appearance.neutral;for(let j=0;j<4;j++){t.day.push(...q.day);t.night.push(...q.night);t.weight.push(...q.weight);}}}
 function triangle(a,b,c,m,uv){let t=gs.get(m);if(!t){t={pos:[],uv:[],indices:[],day:[],night:[],weight:[]};gs.set(m,t);}const i=t.pos.length/3;t.pos.push(...a.toArray(),...b.toArray(),...c.toArray());t.uv.push(...uv);t.indices.push(i,i+1,i+2);if(hybrid)for(let j=0;j<3;j++){t.day.push(0,0,0);t.night.push(0,0,0);t.weight.push(0,0);}}
 const glass=glassMaterial(phase,coherent),spandrel=metalMaterial('Mirae dark continuous floor spandrels',phase,0x26373e,.61,coherent?2:0,coherent),mullion=metalMaterial('Mirae narrow physical curtain wall mullions',phase,0x4a5d63,.82,coherent?2:0,coherent),reveal=metalMaterial('Mirae dark recessed glazing reveal',phase,0x16262d,.27,coherent?2:0,coherent),crown=metalMaterial('Mirae dark curved crown panel',phase,0x26363f,.78,coherent?2:0,coherent),led=metalMaterial('Mirae narrow red crown light bars',phase,0x39464d,.9,1,coherent),crownLEDBack=coherent?metalMaterial('Mirae crown light-backed dark physical panel',phase,0x26363f,.78,1,true):crown,base=masonry(phase),joint=metalMaterial('Mirae thin podium joint lines',phase,0x534d46,.20),roof=metalMaterial('Mirae dark roof cap',phase,0x29353a,.22);
 if(hybrid){for(const [m,role] of [[glass,'glass'],[spandrel,'spandrel'],[mullion,'frame'],[reveal,'frame'],[crown,'crown'],[led,'media'],[crownLEDBack,'media']])(atmosphereCorrected?attachMiraeV93Appearance:attachMiraeHybridAppearance)(m,phase,role,appearance);}
 const tex=await new T.TextureLoader().loadAsync(signURL);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 function sign(name){const mat=new T.MeshBasicMaterial({name,color:0xbdb9b2,map:tex,alphaTest:.035,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});signs.push(mat);return mat;}
 const sEN=sign('Mirae Asset factual English roof letters'),sCN=sign('Mirae Asset factual Chinese roof letters');
 const pod=32.5,officeTop=146.0,rows=28,dy=(officeTop-pod)/rows,crownLo=151.;
 let maxOut=0;
 for(let k=0;k<P.length;k++){
  const A=P[k],Q=P[(k+1)%P.length],D=Q.clone().sub(A),len=D.length(),u=D.clone().normalize(),n=new T.Vector3(-u.z,0,u.x); // polygon clockwise in X/Z, outward left
  const at=(x,y,d=0)=>A.clone().addScaledVector(u,x).addScaledVector(n,d).setY(y);
  const surface=(x0,x1,y0,y1,d,m,uv=null,ap=null)=>{if(x1-x0<1e-5||y1-y0<1e-5)return;maxOut=Math.max(maxOut,d);surf(at(x0,y0,d),at(x1,y0,d),at(x1,y1,d),at(x0,y1,d),m,uv||[L[k]+x0,y0,L[k]+x1,y0,L[k]+x1,y1,L[k]+x0,y1],ap);};
  const revealRect=(x0,x1,y0,y1,d0,d1,m,ap=null)=>{const u0=L[k]+x0,u1=L[k]+x1;surf(at(x0,y0,d0),at(x0,y0,d1),at(x0,y1,d1),at(x0,y1,d0),m,[u0,y0,u0,y0,u0,y1,u0,y1],ap);surf(at(x1,y0,d1),at(x1,y0,d0),at(x1,y1,d0),at(x1,y1,d1),m,[u1,y0,u1,y0,u1,y1,u1,y1],ap);surf(at(x0,y0,d0),at(x1,y0,d0),at(x1,y0,d1),at(x0,y0,d1),m,[u0,y0,u1,y0,u1,y0,u0,y0],ap);surf(at(x0,y1,d1),at(x1,y1,d1),at(x1,y1,d0),at(x0,y1,d0),m,[u0,y1,u1,y1,u1,y1,u0,y1],ap);};
  // Three commercial levels form a visually coherent stone-clad podium.
  // Their precise hidden layout is inferred; repeated shallow actual-type horizontal joints.
  const strips=18;for(let j=0;j<strips;j++){const lo=B+(pod-B)*j/strips,hi=B+(pod-B)*(j+1)/strips;surface(0,len,lo,hi-.07,0,base);surface(0,len,hi-.07,hi,-.035,joint);podiumStrips++;}
  // No guessed storefronts or hidden interior. Use exact native plane.
  const N=Math.max(1,Math.round(len/2.13)),pw=len/N;
  for(let j=0;j<rows;j++){
   const lo=pod+j*dy,hi=lo+dy,bottom=lo+dy*.19,top=hi-dy*.27;
   if(!hybrid){surface(0,len,lo,bottom,0,spandrel);surface(0,len,top,hi,0,spandrel);}
   for(let i=0;i<N;i++){const a=i*pw,b=(i+1)*pw,l=a+.055,r=b-.055;
    if(hybrid&&samples.edges[k].panesPerFloor!==N)throw Error('Mirae physical pane correspondence mismatch');
    const ga=hybrid?appearance.pane(k,j,i,'glass'):null,sa=hybrid?appearance.pane(k,j,i,'spandrel'):null,fa=hybrid?appearance.pane(k,j,i,'frame'):null;
    // Split only the old coplanar disjoint spandrel strips to assign a
    // robust source sample per adjacent physical pane. No shift or overlap.
    if(hybrid){surface(a,b,lo,bottom,0,spandrel,null,sa);surface(a,b,top,hi,0,spandrel,null,sa);}
    if(r-l<=.09){surface(a,b,bottom,top,0,mullion,null,fa);continue;}
    surface(a,l,bottom,top,0,mullion,null,fa);surface(r,b,bottom,top,0,mullion,null,fa);
    // Recess 12cm behind the physical outer ring, separate actual metal reveals.
    revealRect(l,r,bottom,top,0,-.12,reveal,fa);surface(l,r,bottom,top,-.12,glass,null,ga);windows++;
   }
  }
  // Dark mechanical head below the media crown, observed night source.
  const visible=(k>=28||k<=7),crownAp=hybrid?appearance.crownPane(k,false):null,mediaAp=hybrid?appearance.crownPane(k,visible):null;
  surface(0,len,officeTop,crownLo,0,crown,null,crownAp);
  const K=Math.max(1,Math.round(len/.83)),w=len/K;
  for(let i=0;i<K;i++){const a=i*w,b=(i+1)*w,mid=(a+b)/2,l=mid-.058,r=mid+.058;
   surface(a,l,crownLo,H-.28,0,visible?crownLEDBack:crown,null,mediaAp);surface(r,b,crownLo,H-.28,0,visible?crownLEDBack:crown,null,mediaAp);surface(l,r,crownLo,H-.28,0,visible?led:mullion,null,mediaAp);if(visible)ledStrips++;
  }
  surface(0,len,H-.28,H,0,mullion,null,crownAp);
  // Fixed source-observed bilingual name positions from native arc projected
  // onto conditional day photograph. No sign on unobserved eastern wall.
  for(const [x0,x1,m,v0,v1,u0,u1] of (coherent?[[155.,176.5,sCN,.025,.435,.30,.70],[184.,208.,sEN,.56,.89,.21,.80]]:[[155.,176.5,sCN,0,.5,0,1],[184.,208.,sEN,.5,1,0,1]])){
   const l=Math.max(L[k],x0),r=Math.min(L[k+1],x1);if(r-l<.01)continue;
   const t0=u0+(u1-u0)*(l-x0)/(x1-x0),t1=u0+(u1-u0)*(r-x0)/(x1-x0);surface(l-L[k],r-L[k],164.5,170.1,.20,m,[t0,v0,t1,v0,t1,v1,t0,v1]);
  }
 }
 const contour=P.map(v=>new T.Vector2(v.x,v.z));for(const ids of T.ShapeUtils.triangulateShape(contour,[])){let [a,b,c]=ids.map(i=>P[i].clone().setY(H));if(new T.Vector3().crossVectors(b.clone().sub(a),c.clone().sub(a)).y<0)[b,c]=[c,b];triangle(a,b,c,roof,[a.x,a.z,b.x,b.z,c.x,c.z]);}
 for(const [m,t] of gs){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(t.pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(t.uv,2));if(hybrid){if(t.day.length!==t.pos.length||t.night.length!==t.pos.length||t.weight.length!==2*t.pos.length/3)throw Error('Mirae hybrid attribute count mismatch');g.setAttribute('aMiraeDay',new T.Float32BufferAttribute(t.day,3));g.setAttribute('aMiraeNight',new T.Float32BufferAttribute(t.night,3));g.setAttribute('aMiraeWeight',new T.Float32BufferAttribute(t.weight,2));}g.setIndex(t.indices);g.computeVertexNormals();g.computeBoundingSphere();root.add(new T.Mesh(g,m));}
 const metrics={id:ID,scope,nativePlanRetained:true,worldHeight:H,actualHeightM:H-B,perimeterM:total,officeLevels:rows,sourceAboveGroundCount:'31/32 source counting discrepancy, 3 podium + 28 office plus mechanical crown',podiumTopM:pod,crownBottomM:crownLo,crownHeightM:H-crownLo,recessDepthM:.12,officeWindowPanes:windows,physicalCrownLightBars:ledStrips,physicalPodiumStrips:podiumStrips,signMaxOutwardM:maxOut,triangles:root.children.reduce((s,o)=>s+o.geometry.index.count/3,0),drawCalls:root.children.length,hiddenSidesInferred:true,coherentAppearance:coherent,hybridSourceAppearance:hybrid,...(atmosphereCorrected?{sourceDisjointAtmosphereCorrected:true}:{}),hybridSummary:hybrid?{measuredDayPanes:samples.summary.observedDayPaneColors,measuredDaySpandrels:samples.summary.observedDaySpandrelColors,measuredDayCrownEdges:samples.summary.observedDayCrownEdges,nightLocalApproxPanes:samples.summary.nightLocalApproxPanes,nightOccupiedPanes:samples.summary.nightOccupiedPanes,sourceNightCrownStats:samples.summary.sourceNightCrownStats,physicalPaneCount:samples.summary.physicalPanes}:null};
 return {group:root,metrics,setMode(mode){const k=mode==='night'?1:mode==='dusk'?.48:0;phase.value=k;for(const m of signs)m.color.setRGB(...(mode==='day'?[.64,.66,.66]:mode==='dusk'?[1.0,1.02,1.0]:[3.0,3.0,2.75]));}};
}

// Export only for the isolated diagnostic harness; no runtime behavior change.
export {glassMaterial as createMiraeDiagnosticGlass,metalMaterial as createMiraeDiagnosticMetal};
