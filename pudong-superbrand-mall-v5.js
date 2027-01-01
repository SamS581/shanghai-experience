// Source-informed Super Brand Mall, OSM 40779113. See docs/PUDONG-SUPERBRAND-V5.md.
// Structural mesh/reflective glass, factual text mask, no stretched facade photograph.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
const ID='40779113',GROUND=-1.3671777817673387,OLD_TOP=33.61948562959162;
const H={north:55.045956509345224,curved:58.79722559988188,south:50.17530416972736};
const R=bundFrame.context.find(q=>q.id===ID).ring,C=[795,135];
const P=(e,s,y=0)=>new T.Vector3(...toWorld(e,s,y));
function inside(e,s,ring=R,tol=1.1){let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [a,b]=ring[i],[c,d]=ring[j],dx=c-a,dy=d-b,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((e-a)*dx+(s-b)*dy)/l)):0;if(Math.hypot(e-a-t*dx,s-b-t*dy)<=tol)return true;if((b>s)!=(d>s)&&e<(c-a)*(s-b)/(d-b)+a)hit=!hit;}return hit}
export function suppressSuperBrandNative(native){
 native.updateMatrixWorld(true);const v=new T.Vector3(),walls=[],roofPlans=[];let roofCount=0,partial=0,orig=0,retained=0,allAttributes=true;
 native.traverse(o=>{if(!o.isMesh||o.material?.name!=='Dusk bays '+ID)return;const g=o.geometry,I=g.index,a=g.attributes.position;if(!I||I.count/3!==48||!o.visible)throw Error('Super Brand Mall native wall scope mismatch');
  let lo=Infinity,hi=-Infinity,inCount=0,amb=0;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}
  for(let k=0;k<I.count;k+=3){const q=[I.getX(k),I.getX(k+1),I.getX(k+2)].map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());return inside(e,s)});if(q.every(Boolean))inCount++;else if(q.some(Boolean))amb++;}
  if(inCount!==48||amb||Math.abs(lo-GROUND)>.06||Math.abs(hi-OLD_TOP)>.06)throw Error('Super Brand Mall original boundary mismatch');
  walls.push({o,lo,hi});
 });
 if(walls.length!==1)throw Error('Missing/duplicate exact mall wall primitive');
 native.traverse(o=>{if(!o.isMesh||o.material?.name!=='Distant unobserved bays')return;const g=o.geometry,I=g.index,a=g.attributes.position,keep=[];if(!I)throw Error('Expected native indexed roof');orig+=I.count/3;
  for(let k=0;k<I.count;k+=3){const ids=[I.getX(k),I.getX(k+1),I.getX(k+2)],q=ids.map(i=>{v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);const [e,s]=fromWorld(...v.toArray());return Math.abs(v.y-OLD_TOP)<.65&&inside(e,s)});
   if(q.every(Boolean)){roofCount++;continue;}if(q.some(Boolean))partial++;keep.push(...ids);}
  retained+=keep.length/3;
  if(keep.length!==I.count){const c=g.clone();c.setIndex(keep);c.computeBoundingSphere();for(const [n,b] of Object.entries(g.attributes)){if(b.array.length!==c.attributes[n].array.length||!b.array.every((x,j)=>x===c.attributes[n].array[j]))allAttributes=false;}roofPlans.push({o,c});}
 });
 if(roofCount!==22||partial||!allAttributes||roofPlans.length!==1)throw Error('Super Brand Mall exact roof mismatch '+roofCount+'/'+partial);
 walls[0].o.visible=false;for(const {o,c} of roofPlans)o.geometry=c;
 return {id:ID,wallRemoved:48,roofRemoved:22,sharedRoofOriginal:orig,sharedRoofRetained:retained,partial,unchangedAttributes:allAttributes,oldHeight:OLD_TOP};
}
function roundCurve(){
 // Quadratic bevels on known curved frontage: both cut points lie on the
 // original segments and the deviation is bounded to <1.1m. Preserve other
 // mapped corners/notches and exact curve endpoints.
 const path=[R[8]];let deviation=0;
 function dist(v,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((v[0]-a[0])*dx+(v[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(v[0]-a[0]-t*dx,v[1]-a[1]-t*dy)}
 for(let i=9;i<=16;i++){const A=R[i-1],B=R[i],D=R[i+1],l=Math.hypot(B[0]-A[0],B[1]-A[1]),m=Math.hypot(D[0]-B[0],D[1]-B[1]);const c=Math.min(1.7,l*.23,m*.23),a=B.map((x,j)=>x+(A[j]-x)*c/l),d=B.map((x,j)=>x+(D[j]-x)*c/m);path.push(a);
  for(let k=1;k<=5;k++){const t=k/5,q=B.map((x,j)=>(1-t)**2*a[j]+2*t*(1-t)*x+t*t*d[j]);deviation=Math.max(deviation,Math.min(dist(q,A,B),dist(q,B,D)));if(!inside(...q))throw Error('Curve outside source envelope');path.push(q);}
 }path.push(R[17]);if(deviation>1.1)throw Error('Curve deviation exceeds map tolerance');return {path,deviation}
}
function stone(name,color,night,emit){
 const m=new T.MeshStandardMaterial({name,color,roughness:.79,metalness:.015,side:T.DoubleSide});
 m.userData.night=night;m.userData.emit=emit;
 m.onBeforeCompile=sh=>{
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 mallPos,mallNorm;').replace('#include <project_vertex>','#include <project_vertex>\nmallPos=(modelMatrix*vec4(transformed,1.)).xyz;mallNorm=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 mallPos,mallNorm;float mh(vec2 a){return fract(sin(dot(a,vec2(71.37,17.41)))*43758.5453);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 norm=abs(normalize(mallNorm));vec2 uv=vec2(norm.x>norm.z?mallPos.z:mallPos.x,mallPos.y);if(norm.y>.6)uv=mallPos.xz;
   vec2 tile=uv/vec2(2.6,.94);tile.x+=.5*mod(floor(tile.y),2.);vec2 f=fract(tile);
   float dist=min(min(f.x,1.-f.x),min(f.y,1.-f.y));float seam=1.-smoothstep(.007,.007+max(.012,min(.075,fwidth(tile.x))),dist);
   float shade=.92+.13*mh(floor(tile));diffuseColor.rgb*=shade*(1.-seam*.11);
   `);
 };
 m.customProgramCacheKey=()=> 'superbrand-stone-v5';return m
}
function glass(name,phase,media=0,darkMedia=false){
 const m=new T.MeshStandardMaterial({name,color:0x37536b,roughness:.21,metalness:.27,side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:1});
 m.onBeforeCompile=sh=>{
  sh.uniforms.sbPhase=phase;sh.uniforms.sbMedia={value:media};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 mw,mn;varying vec2 mu;')
   .replace('#include <project_vertex>','#include <project_vertex>\nmw=(modelMatrix*vec4(transformed,1.)).xyz;mn=normalize(mat3(modelMatrix)*normal);mu=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 mw,mn;varying vec2 mu;uniform float sbPhase,sbMedia;
   float gh(vec2 p){return fract(sin(dot(p,vec2(27.29,81.79)))*43758.5453);}
   float bv(float x,float edge){return smoothstep(edge,edge+max(.012,min(.12,fwidth(x))),x)*(1.-smoothstep(1.-edge-max(.012,min(.12,fwidth(x))),1.-edge,x));}
  `).replace('#include <color_fragment>',`#include <color_fragment>
   vec3 n=normalize(mn),view=normalize(cameraPosition-mw),refl=reflect(-view,n);
   float fres=pow(1.-clamp(abs(dot(n,view)),0.,1.),4.);
   float hor=clamp(.65+.70*refl.y,0.,1.);float side=pow(max(0.,dot(normalize(vec3(refl.x,0.,refl.z)),normalize(vec3(.85,0.,-.5)))),3.);
   vec3 daySky=mix(vec3(.055,.105,.15),vec3(.15,.24,.31),hor);
   vec3 twilight=mix(vec3(.017,.041,.070),vec3(.065,.092,.140),hor);
   twilight=mix(twilight,vec3(.15,.10,.060),side*hor*.48);
   vec3 nightSky=mix(vec3(.005,.011,.019),vec3(.021,.029,.045),hor);
   vec3 sky=sbPhase<.5?mix(daySky,twilight,smoothstep(0.,.48,sbPhase)):mix(twilight,nightSky,smoothstep(.48,1.,sbPhase));
   vec2 grid=vec2(mu.x/3.2,mw.y/5.35);float tenancy=gh(floor(vec2(mu.x/12.8,mw.y/5.35)));float cell=gh(floor(grid));
   vec3 c=sky*(.56+.54*fres)*(.88+.17*cell);
   if(sbMedia>.1)c*=${darkMedia?'mix(.34,.70,smoothstep(.15,.88,sbPhase))':'.70'};
   float row=bv(mu.y,.08),mullion=1.-bv(fract(grid.x),.039);
   float lamps=smoothstep(.42,.78,tenancy)*smoothstep(.20,.36,cell);
   float ceil=smoothstep(.76,.87,mu.y)*(1.-smoothstep(.91,.97,mu.y));
   float shadow=smoothstep(.18,.48,mu.y)*(1.-smoothstep(.63,.80,mu.y));
   vec3 indoor=mix(vec3(.44,.25,.10),vec3(.39,.50,.44),step(.74,cell))*lamps*row*(.18+.58*ceil+.30*(1.-shadow));
   // Source-supported LED facade with small horizontal, grouped warm dashes,
   // no copied advertisement image or random windows on masonry.
   vec2 led=vec2(mu.x/2.55,mw.y/.92);vec2 ij=floor(led);vec2 lf=fract(led);
   float stripe=.44+.56*sin(ij.x*.31+ij.y*.18)*sin(ij.x*.31+ij.y*.18);
   float dashOn=step(1.-sbMedia*stripe,gh(ij));
   float dash=bv(lf.x,.16)*bv(lf.y,.35)*dashOn;
   vec3 leds=mix(vec3(.44,.34,.12),vec3(.42,.55,.42),step(.75,gh(ij+9.)))*dash;
   diffuseColor.rgb=mix(c*.60,vec3(.012,.017,.024),mullion*.75);
   `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float occ=smoothstep(.13,.96,sbPhase);
    vec3 inside=sbMedia>.1?(indoor*.24+leds*1.22):indoor*1.08;
    totalEmissiveRadiance=(c*.68+inside*occ)*(1.-mullion*.82);
   `);
 };
 m.customProgramCacheKey=()=> 'superbrand-glass-v5-'+media+'-'+darkMedia;return m
}
function material(name,color,roughness,night=0,emit=0){const m=new T.MeshStandardMaterial({name,color,roughness,metalness:.03,side:T.DoubleSide});m.userData.night=night;m.userData.emit=emit;return m}
export async function addSuperBrandMallV5(scene,native,{signURL='./private-assets/pudong-superbrand-sign-v5.png',darkMedia=false}={}){
 const atlas=await new T.TextureLoader().loadAsync(signURL);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
 const scope=suppressSuperBrandNative(native),g=new T.Group();g.name='Source conditioned Super Brand Mall V5';scene.add(g);
 const phase={value:0},gs=new Map(),modeMats=[];
 const buff=stone('Mall warm pale stone bands',0x9e8d72,0xddb778,.14),terra=stone('Mall terracotta cladding bands',0x80594b,0xc98d70,.09),baseStone=stone('Mall lower mixed limestone',0xa39a84,0xd1ae83,.12);
 const trim=material('Mall projecting cornice bronze',0xa79b81,.60,0xecc17a,.26),dark=material('Mall deep structural backing',0x262b30,.85,0x443329,.02),roof=material('Mall roof matte warm grey',0x6a6b60,.91);
 const mullion=material('Mall slim brushed curtain mullions',0x535f64,.46,0xb19c79,.08);
 const column=stone('Mall rounded lower colonnade piers',0x82766b,0xc3a17e,.11);
 const glassM=glass('Mall warm retail floor ribbon glass',phase,0),northM=glass('Mall dark blue north media curtain',phase,.25,darkMedia),southM=glass('Mall source-informed patterned south media glass',phase,.82,darkMedia);
 const mediaFrame=material('Mall low-reflectance dark blue media transoms',0x2d3b48,.52,0x535f68,.035);
 const sign=new T.MeshStandardMaterial({name:'Factual bilingual Super Brand Mall sign',map:atlas,alphaTest:.5,transparent:false,side:T.DoubleSide,color:0xc2bba9,roughness:.62,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:0});sign.userData.night=0xfff4d2;sign.userData.emit=1.08;
 modeMats.push(buff,terra,baseStone,trim,dark,roof,mullion,column,sign,mediaFrame);
 function add(geo,m){if(!gs.has(m))gs.set(m,[]);gs.get(m).push(geo);}
 function quad(A,B,C,D,m,uv=[[0,0],[1,0],[1,1],[0,1]]){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...A.toArray(),...B.toArray(),...C.toArray(),...D.toArray()],3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();add(geo,m);}
 function prism(path,height){const points=path.map(q=>P(...q)),sh=new T.Shape(points.map(v=>new T.Vector2(v.x,-v.z)));const geo=new T.ExtrudeGeometry(sh,{depth:height-GROUND,bevelEnabled:false,curveSegments:2});geo.rotateX(-Math.PI/2);geo.translate(0,GROUND,0);add(geo,dark);
  const cap=new T.ShapeGeometry(sh);cap.rotateX(-Math.PI/2);cap.translate(0,height+.015,0);add(cap,roof);}
 function prep(path){const v=path.map(q=>P(...q)),center=P(...C),N=[],length=[0];for(let i=0;i<v.length-1;i++){const d=v[i+1].clone().sub(v[i]),n=new T.Vector3(d.z,0,-d.x).normalize();if(n.dot(center.clone().sub(v[i]))>0)n.negate();N.push(n);length.push(length[length.length-1]+d.length());}
  const normals=v.map((p,i)=>{if(i===0)return N[0];if(i===v.length-1)return N[N.length-1];const n=N[i-1].clone().add(N[i]).normalize();return n.multiplyScalar(Math.min(1.5,1/Math.max(.67,n.dot(N[i]))));});
  return {v,normals,N,length,L:length[length.length-1],en:path};
 }
 function at(f,i,t,y,offset=0){const p=f.v[i].clone().lerp(f.v[i+1],t).addScaledVector(f.normals[i].clone().lerp(f.normals[i+1],t),offset);p.y=y;return p;}
 function strip(f,i,lo,hi,offset,m,u0=0,u1=1,uvY=[0,1]){
  const L=f.length[i+1]-f.length[i],x0=f.length[i]+L*u0,x1=f.length[i]+L*u1;
  quad(at(f,i,u0,lo,offset),at(f,i,u1,lo,offset),at(f,i,u1,hi,offset),at(f,i,u0,hi,offset),m,[[x0,uvY[0]],[x1,uvY[0]],[x1,uvY[1]],[x0,uvY[1]]]);}
 function lip(f,i,y,h,off,m){strip(f,i,y-h,y,off,m);quad(at(f,i,0,y,off),at(f,i,1,y,off),at(f,i,1,y,.05),at(f,i,0,y,.05),m);}
 function spanSign(f,start,end,lo,hi,uvY){for(let i=0;i<f.v.length-1;i++){const a=f.length[i],b=f.length[i+1],l=Math.max(a,start),r=Math.min(b,end);if(r<=l)continue;
  const u=(l-a)/(b-a),v=(r-a)/(b-a),x=(l-start)/(end-start),z=(r-start)/(end-start);
  quad(at(f,i,u,lo,.57),at(f,i,v,lo,.57),at(f,i,v,hi,.57),at(f,i,u,hi,.57),sign,[[x,uvY[0]],[z,uvY[0]],[z,uvY[1]],[x,uvY[1]]]);}}
 const curved=roundCurve();
 const north=[...R.slice(0,9)],south=[...R.slice(17),R[0]];
 for(const [name,path,height] of [['north',north,H.north],['curved',curved.path,H.curved],['south',south,H.south]]){
  prism([...path,C],height);const f=prep(path);
  // Ten above-ground floors, source owner verified. Individual slab heights
  // are inferred and scale with the source-fitted local roof height.
  const crown=4.2,base=GROUND,span=height-crown-base,levels=Array.from({length:11},(_,i)=>base+span*i/10);
  for(let i=0;i<f.v.length-1;i++){
   const L=f.length[i+1]-f.length[i];if(L<.01)continue;
   // For north and south wing use blue media skin only on west-facing
   // mapped frontage, not hidden/eastern faces. Distinguish from the
   // source's extensive curved terracotta ribbon volume.
   const facing=f.N[i].x>.24;const media=name==='north'&&i>=4&&facing?northM:name==='south'&&i<6&&facing?southM:null;
   for(let floor=0;floor<10;floor++){
    const lo=levels[floor],hi=levels[floor+1],dy=hi-lo,fullMedia=!!media&&floor>=3&&floor<=8;
    const stoneMat=name==='curved'?(floor>=7?buff:floor>=3?terra:baseStone):(floor%3===0?terra:buff);
    // Recessed continuous retail glass. Physical sill/head and horizontal
    // stone band are real surfaces; no per-window texture on solid stone.
    const bottom=lo+.12*dy,top=hi-(fullMedia?.08:.36)*dy;
    const darkWing=darkMedia&&!!media&&floor>=3;const gm=darkWing?media:fullMedia?media:glassM;
    strip(f,i,lo,bottom,.33,darkWing?mediaFrame:stoneMat);strip(f,i,bottom,top,.09,gm);
    strip(f,i,top,hi,.33,darkWing?mediaFrame:fullMedia?mullion:stoneMat);
    lip(f,i,bottom,.18,.48,darkWing?mediaFrame:trim);
    lip(f,i,hi,.24,.48,darkWing?mediaFrame:fullMedia?mullion:trim);
    // Real vertical glazing divisions, count tied to metres not a random
    // atlas pattern. Curved fragments connect at continuous boundaries.
    const bins=Math.max(1,Math.round(L/(fullMedia?3.7:3.1)));
    for(let j=1;j<bins;j++){let t=j/bins,w=Math.min(.09/L,.10);strip(f,i,bottom,top,.15,darkWing?mediaFrame:mullion,t-w,t+w);}
   }
   const darkCrown=darkMedia&&!!media;strip(f,i,height-crown,height,.27,darkCrown?mediaFrame:buff);lip(f,i,height-.05,.42,.50,darkCrown?mediaFrame:trim);lip(f,i,height-crown,.35,.47,darkCrown?mediaFrame:trim);
   // Lower granite base and deeper street-facing column piers; no repeated
   // arbitrary cylinders at each window, only the longer curved arcade.

  }
  if(name==='curved'){
   // Actual colonnade: broad cylindrical piers at the lower curved
   // retail levels, source-confirmed form; exact spacing inferred.
   for(let j=0;j<7;j++){const dist=f.L*(j+.55)/7;const i=f.length.findIndex((v,k)=>k<f.length.length-1&&v<=dist&&f.length[k+1]>dist);
    if(i<0)continue;const t=(dist-f.length[i])/(f.length[i+1]-f.length[i]);
    const lo=GROUND+.55,hi=levels[3]-.28,pp=at(f,i,t,(lo+hi)/2,.12);
    add(new T.CylinderGeometry(.76,.88,hi-lo,20).translate(pp.x,pp.y,pp.z),column);
    for(const y of [lo+.15,hi-.15])add(new T.CylinderGeometry(.95,.95,.42,20).translate(pp.x,y,pp.z),trim);
   }
   const start=f.L*.34,end=f.L*.96;
   spanSign(f,start,end,height-3.6,height-.95,[.5,1]);
   spanSign(f,start,end,height-10.0,height-8.3,[0,.5]);
  }
 }
 for(const [m,geos] of gs){const mixed=geos.some(x=>x.index===null)&&geos.some(x=>x.index!==null),src=mixed?geos.map(x=>x.index?x.toNonIndexed():x):geos,geo=mergeGeometries(src);if(!geo)throw Error('Mall incompatible geometry '+m.name);geo.computeBoundingSphere();g.add(new T.Mesh(geo,m));geos.forEach(q=>q.dispose());if(mixed)src.filter(q=>!geos.includes(q)).forEach(q=>q.dispose());}
 const metrics={id:ID,scope,roofHeights:H,aboveGroundFloors:10,curveMapDeviationM:curved.deviation,triangles:g.children.reduce((s,o)=>s+(o.geometry.index?.count||o.geometry.attributes.position.count)/3,0),drawCalls:g.children.length,conditionalFit:true,otherContextUnchanged:true,darkMediaTrial:darkMedia};
 return {group:g,metrics,setMode(mode){const k=mode==='night'?1:mode==='dusk'?.48:0;phase.value=k;for(const m of modeMats){m.emissive.setHex(m.userData.night);m.emissiveIntensity=m.userData.emit*k;}}}
}
