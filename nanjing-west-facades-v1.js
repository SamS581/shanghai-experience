/** NWF1 — source-conditioned No.98 & Huiluo (No.100) north frontage.
 * All geometry is in the existing metric EN frame. Architectural
 * dimensions are interpretations from photos, NOT surveyed elevations.
 * The module is optional: caller excludes precisely these two mapped IDs
 * from addWestContext only when enabling NWF1. No unrelated scene edits.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld} from './bund-frame.js';
import evidence from './reference/nanjing-west-facades-v1.json' with {type:'json'};

export const NANJING_WEST_FACADE_IDS=Object.freeze(evidence.buildings.map(b=>b.id));
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
const W=(p,y=0)=>new T.Vector3(...toWorld(p[0],p[1],y));
const H=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233)*43758.5453;return a-Math.floor(a)};
export function nanjingWestFacadePlan(){
 return evidence.buildings.map(e=>{
   const source=bundFrame.context.find(b=>b.id===e.id);
   if(!source || JSON.stringify(source.ring)!==JSON.stringify(e.ring)||source.height!==e.nativeHeight)
      throw Error('NWF1 mapped footprint or height has changed: '+e.id);
   const p=source.ring.map(x=>W(x)),center=p.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(p.length);
   const edges=p.map((a,i)=>{
      const b=p[(i+1)%p.length],dir=b.clone().sub(a).normalize(),mid=a.clone().add(b).multiplyScalar(.5);
      const n=new T.Vector3(-dir.z,0,dir.x);
      if(n.dot(mid.clone().sub(center))<0)n.negate();
      // Keep rigid right-handed basis: if outward N is reversed, reverse local X too.
      const d=new T.Vector3(n.z,0,-n.x),origin=dir.dot(d)>0?a:b;
      return {id:i,L:a.distanceTo(b),origin,d,n,basis:new T.Matrix4().makeBasis(d,new T.Vector3(0,1,0),n).setPosition(origin)};
   });
   return {e,source,center,edges};
 });
}

/** Subtle non-photographic mineral variation. No reference photo pixels;
 * data texture tiles every ~1.5 m, preserving diffuse/roughness separation.
 * The texture is synthetic, intended only as plausible micro-detail. */
function mineralTextures(){
 const S=256,d=new Uint8Array(S*S*4),n=new Uint8Array(S*S*4),r=new Uint8Array(S*S*4),hmap=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const h=H(x,y),low=(Math.sin(x*Math.PI*4/S)*Math.sin(y*Math.PI*6/S)+Math.cos((x+y)*Math.PI*8/S))*.5;
   hmap[y*S+x]=low*.22+(h-.5)*.12;
   const v=Math.round(clamp(231+low*8+(h-.5)*12,208,248)),i=(y*S+x)*4;
   d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
   r[i]=r[i+1]=r[i+2]=Math.round(221+low*10+(h-.5)*10);r[i+3]=255;
 }
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
   const dx=(hmap[y*S+(x+1)%S]-hmap[y*S+(x+S-1)%S])*.42,dy=(hmap[((y+1)%S)*S+x]-hmap[((y+S-1)%S)*S+x])*.42;
   const v=new T.Vector3(-dx,-dy,1).normalize(),i=(y*S+x)*4;
   n[i]=Math.round((v.x*.5+.5)*255);n[i+1]=Math.round((v.y*.5+.5)*255);n[i+2]=Math.round((v.z*.5+.5)*255);n[i+3]=255;
 }
 const tex=(bytes,cs)=>{const a=new T.DataTexture(bytes,S,S);a.colorSpace=cs;a.wrapS=a.wrapT=T.RepeatWrapping;
  a.magFilter=T.LinearFilter;a.minFilter=T.LinearMipmapLinearFilter;a.generateMipmaps=true;a.needsUpdate=true;return a;};
 return {map:tex(d,T.SRGBColorSpace),normalMap:tex(n,T.NoColorSpace),roughnessMap:tex(r,T.NoColorSpace)};
}
function applyMetricUV(g){
 const a=g.attributes.uv,p=g.attributes.position,q=g.attributes.normal;
 for(let i=0;i<a.count;i++){const ax=Math.abs(q.getX(i)),ay=Math.abs(q.getY(i)),u=ax>.8?p.getZ(i):p.getX(i),v=ay>.8?p.getZ(i):p.getY(i);a.setXY(i,u/1.53,v/1.53);}
}
function makeMat(color,roughness,metalness=0,extra={}){return new T.MeshStandardMaterial({color,roughness,metalness,...extra});}
function insetRing(plan,amount){
 // A modest centroid-relative setback instead of claiming surveyed roof plan.
 return plan.source.ring.map(p=>{const [cx,cy]=plan.e.center,dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy);let t=Math.max(0,1-amount/l);return [cx+dx*t,cy+dy*t]});
}
function roofGeometry(ring,y,height=.16){
 const q=ring.map(p=>W(p)),shape=new T.Shape(q.map(x=>new T.Vector2(x.x,-x.z)));
 const g=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);g.translate(0,y,0);
 return g;
}

export function addNanjingWestFacades(scene,{terrainPlan=null,enabled=true,mineralMaps=null}={}){
  // Existing scanned PBR materials may be supplied by caller. Preserve the
 // same physically scaled UVs; never mutate or dispose caller textures.
 if(mineralMaps&&['map','normalMap','roughnessMap'].some(k=>!mineralMaps[k]?.isTexture))throw Error('NWF1 mineralMaps requires three existing native textures');
 const group=new T.Group();group.name='NWF1 source-conditioned Nanjing No.98/100';group.visible=enabled;scene.add(group);
 const ownsTextures=!mineralMaps,textures=mineralMaps||mineralTextures(),{map}=textures,mat={
  huiluo:makeMat(0xd0cec2,.85,0,{map}),huTrim:makeMat(0xe4ded0,.76,0,{map}),
  huInset:makeMat(0xb8b4a8,.88,0,{map}),huPier:makeMat(0xe4ded0,.76,0,{map,emissive:0xffc47a,emissiveIntensity:0}),huRear:makeMat(0xb5b0a5,.88,0,{map}),
  hotel:makeMat(0xb8a38b,.82,0,{map}),htTrim:makeMat(0xcebaa0,.76,0,{map}),
  htInset:makeMat(0xa18b72,.87,0,{map}),htPier:makeMat(0xcebaa0,.76,0,{map,emissive:0xffc47a,emissiveIntensity:0}),htRear:makeMat(0xa89780,.88,0,{map}),
  fasciaBlue:makeMat(0x172b46,.45,.08),fasciaHotel:makeMat(0x584133,.55,.09),
  iron:makeMat(0x252b2b,.54,.42),bronze:makeMat(0x9b7850,.51,.5),
  glass:makeMat(0x273b40,.20,.26,{envMapIntensity:.85}),glassDark:makeMat(0x283336,.29,.12,{envMapIntensity:.8}),
  shopGlass:makeMat(0x5a7479,.18,.18,{envMapIntensity:.9}),
  litWarm:makeMat(0xc8bc9e,.4,.06,{emissive:0xffc170,emissiveIntensity:0}),
  litCold:makeMat(0x78949a,.31,.06,{emissive:0xbedfff,emissiveIntensity:0}),
  shopBlue:makeMat(0x416883,.48,.06,{emissive:0x348bff,emissiveIntensity:0}),
  shopWarm:makeMat(0x98896a,.52,.06,{emissive:0xffbf6a,emissiveIntensity:0}),
  fan:makeMat(0x8c778c,.54,.2,{emissive:0xc9a3ef,emissiveIntensity:0}),
  roof:makeMat(0x77756c,.91,0,{map}),inside:makeMat(0x56514a,.89)
 };
 // Geometry grouped per building/material: one draw per material per
 // building, normal and UV attributes retained; no fake window shader.
 for(const m of Object.values(mat))if(m.map===map){
  m.normalMap=textures.normalMap;m.normalScale=new T.Vector2(.36,.36);
  m.roughnessMap=textures.roughnessMap;
 }
 const stats={buildings:[],faces:[],apertures:[],uncertainty:evidence.uncertainty};
 const owned=[];
 // Source night photos show warm facade wash concentrated on vertical
 // piers. Represent only this soft, bounded cue, not a fully calibrated
 // luminaire simulation. Root scene still controls global illumination.
 for(const k of ['huPier','htPier']){
  const m=mat[k];m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float nwfWash;varying float vNwfWash;').replace('#include <begin_vertex>','#include <begin_vertex>\nvNwfWash=nwfWash;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vNwfWash;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vNwfWash;');
  };m.customProgramCacheKey=()=> 'nwf1-source-pier-emission';
 }
 for(const plan of nanjingWestFacadePlan()){
  const {e,source,edges}=plan,hotel=e.id==='1196676110',height=e.interpretedHeight;
  const [ce,cs]=e.center,grade=terrainPlan?terrainPlan.landGrade(ce,cs):0;
  if(!Number.isFinite(grade))throw Error('NWF1 invalid terrain grade');
  const batch=new Map(),add=(k,g)=>{
   if(!batch.has(k))batch.set(k,[]);batch.get(k).push(g);
  };
  const stone=hotel?'hotel':'huiluo',trim=hotel?'htTrim':'huTrim',pier=hotel?'htPier':'huPier',recess=hotel?'htInset':'huInset',rear=hotel?'htRear':'huRear',fascia=hotel?'fasciaHotel':'fasciaBlue';
  const base=hotel?5.7:5.9,top=hotel?height*.76:height-1.10;
  // All facade offsets are photo-conditioned interpretations; body envelope
  // is the unchanged mapped horizontal footprint.
  for(const f of edges){
   const {L,id}=f,visible=e.elevationEdges.includes(id),party=e.partyEdges.includes(id);
   const M=f.basis.clone();M.elements[13]+=grade;
   const gbox=(k,x,y,z,w,h,d)=>{if(w<=.001||h<=.001||d<=.001)return;
    const g=new T.BoxGeometry(w,h,d);
    // Physically scaled UVs for all mineral surfaces; independent of bay width.
    g.translate(x,y,z);
    if(mat[k].map)applyMetricUV(g);
    if(k===pier){const pp=g.attributes.position,wash=new Float32Array(pp.count);for(let i=0;i<pp.count;i++){const yy=pp.getY(i);wash[i]=.10+.90*Math.exp(-Math.max(0,yy-base)/9.5);}g.setAttribute('nwfWash',new T.BufferAttribute(wash,1));}
    g.applyMatrix4(M);add(k,g);
   };
   const block=(k,a,b,y0,y1,z=0,d=.30)=>gbox(k,(a+b)*.5,(y0+y1)*.5,z-d*.5,b-a,y1-y0,d);
   const band=(k,y,H,out=.08,dep=.26,a=0,b=L)=>block(k,a,b,y-H*.5,y+H*.5,out,dep);
   const hatch=(x,y0,y1,w,bay,row,kind='upper',faceZ=0)=>{
    let depth=kind==='retail'?.32:hotel?.38:.31;
    const z=faceZ-depth,y=(y0+y1)/2,hh=y1-y0,v=H(bay+id*31,row+id*17+(hotel?553:17)),frame=kind==='retail'?.075:.044;
    block('inside',x-w*.5,x+w*.5,y0,y1,z-.18,.12);
    // Closed full-depth dressed jambs/head/sill. Their outer edges stay
    // inside the masonry opening, so grazing viewpoints cannot see sky.
    for(const sx of [-1,1])gbox(recess,x+sx*(w*.5-.025),y,faceZ-depth*.5,.05,hh,depth+.025);
    for(const yy of [y0+.02,y1-.02])gbox(recess,x,yy,faceZ-depth*.5,w,.04,depth+.025);
    // Glass set behind plane; true recessed jambs bounded by adjacent masonry.
    let g=kind==='retail'?(v>.48?'shopGlass':hotel?'shopWarm':'shopBlue'):(v>.94?'litWarm':v>.84?'litCold':v>.39?'glass':'glassDark');
    gbox(g,x,y,z,w-.025,hh-.02,.022);
    for(const sx of [-1,1])gbox('iron',x+sx*(w*.5-frame*.5),y,z+.035,frame,hh,.070);
    for(const yy of [y0+frame*.5,y1-frame*.5])gbox('iron',x,yy,z+.035,w,frame,.070);
    gbox('iron',x,y,z+.035,frame*.8,hh,.070);
    if(kind==='retail')gbox('iron',x,y0+hh*.75,z+.04,w,.08,.08);
    if(!hotel&&kind!=='retail')gbox('iron',x,y0+hh*.64,z+.043,w,.045,.06);
    block(trim,x-w*.5-.045,x+w*.5+.045,y0-.085,y0+.018,faceZ+.055,.16);
    stats.apertures.push({id:e.id,edge:id,x,w,y0,y1,z,kind,faceZ,grade});
   };
   if(party || !visible){
    // Shared dividing walls: no exposed false retail or upper windows.
    block(rear,0,L,-.18,hotel?top:height-.5,0,.42);
    if(!party){band(trim,base+.14,.20,.07);band(trim,top-.10,.19,.09)}
    stats.faces.push({id:e.id,edge:id,L,role:party?'party':'unverified-rear'});
    continue;
   }
   const corner=!hotel&&e.cornerEdges.includes(id),nominal=hotel?4.00:corner?L:3.85;
   const n=corner?1:Math.max(1,Math.round(L/nominal)),pitch=L/n;
   stats.faces.push({id:e.id,edge:id,L,role:corner?'chamfer':'street',bays:n,pitch});
   // Granite plinth, dark continuous fascia corresponding to retail source.
   block(recess,0,L,-.2,.35,.04,.45);
   const gbot=.37,gtop=base-1.28;
   for(let i=0;i<n;i++){
    const a=i*pitch,b=(i+1)*pitch,x=(a+b)*.5,win=Math.max(.65,pitch*(corner?.64:hotel?.73:.80)),wa=x-win*.5,wb=x+win*.5;
    block(stone,a,wa,.35,base,.02,.46);block(stone,wb,b,.35,base,.02,.46);
    block(stone,wa,wb,.35,gbot,.02,.40);
    block(stone,wa,wb,gtop,base,.02,.40);
    hatch(x,gbot,gtop,win,i,0,'retail',.02);
    // Bounded opaque shop panel and metallic threshold; never use counterfeit sign text.
    block('bronze',wa,wb,.35,.41,.09,.16);
   }
   band(fascia,base-.68,.90,.12,.33);band(trim,base-.10,.22,.18,.34);band(trim,base+.19,.14,.08,.24);
   // Upper fenestration begins independently above the fascia.
   const rows=hotel?3:4,bodyLo=base+.25,bodyHi=top-.49,dy=(bodyHi-bodyLo)/rows;
   for(let i=0;i<n;i++){
    const a=i*pitch,b=(i+1)*pitch,x=(a+b)*.5;
    let channel=hotel?pitch*.56:corner?pitch*.65:pitch*.44;
    // Huiluo has paired casements only on chamfer or wide bay; observed
    // street piers read predominantly as single dark vertical windows.
    const count=corner?2:(hotel?2:(pitch>4.35?2:1));
    const divider=count===2?Math.min(.38,channel*.16):0;
    const win=(channel-divider)/count;
    let xx0=a;
    for(let j=0;j<count;j++){
     let cx=x+(j-(count-1)*.5)*(win+divider),lo=cx-win*.5,hi=cx+win*.5;
     // Window piers projecting outside inset spandrel plane.
     block(stone,xx0,lo,bodyLo,bodyHi,0,.43);xx0=hi;
     let prev=bodyLo;
     for(let r=0;r<rows;r++){
      let row=bodyLo+r*dy,y0=row+dy*(hotel?.20:.19),y1=y0+dy*(hotel?.65:.57),fz=hotel?-.12:-.16;
      block(recess,lo,hi,prev,y0,fz,.28);
      hatch(cx,y0,y1,win,i*3+j,r+1,'upper',fz);
      // Narrow sash is independent of window backing; thin sill projects.
      if(!hotel&&r===0&&win>.48){ // Observed first upper floor safety railing.
       const z=.10;
       gbox('iron',cx,y0+.26,z,win,.038,.045);
       for(let k=0;k<4;k++)gbox('iron',cx+(k-1.5)*win*.255,y0+.12,z,.026,.29,.03);
      }
      prev=y1;
     }
     block(recess,lo,hi,prev,bodyHi,hotel?-.12:-.16,.27);
    }
    block(stone,xx0,b,bodyLo,bodyHi,0,.43);
    // Distinct continuous engaged pillars with caps, NOT repeated texture.
    const pw=Math.min(pitch*.15,hotel?.62:.54);
    for(const side of (i===n-1?[-1,1]:[-1])){
     const px=x+side*(pitch*.5-pw*.56),edgeX=clamp(px,pw*.5,L-pw*.5);
     block(pier,edgeX-pw*.5,edgeX+pw*.5,bodyLo,bodyHi,.15,.41);
     block(trim,edgeX-pw*.72,edgeX+pw*.72,bodyLo,bodyLo+.34,.19,.45);
     if(hotel){
      block(trim,edgeX-pw*.75,edgeX+pw*.75,bodyHi-.32,bodyHi+.05,.25,.49);
      block(trim,edgeX-pw*.85,edgeX+pw*.85,bodyHi+.03,bodyHi+.20,.31,.52);
     }else{
      // Stepped flared Deco crown, observed beside fan-shaped lighting.
      block(trim,edgeX-pw*.70,edgeX+pw*.70,bodyHi-.40,bodyHi+.26,.19,.42);
      block(trim,edgeX-pw*.88,edgeX+pw*.88,bodyHi+.26,height+.02,.25,.49);
     }
    }
   }
   block(stone,0,L,base+.20,bodyLo,0,.38);block(stone,0,L,bodyHi,hotel?top:height-.24,0,.36);
   if(hotel){
    // Large horizontal belt followed by separately setback upper mass.
    band(trim,top-.26,.18,.24,.42);band(trim,top-.02,.24,.34,.58);
    band(trim,top+.18,.18,.43,.70);
   } else {
    // Chamfer ornament is a carved Deco fan (not a photographic sticker).
    // For narrow corners, split into repeated small raised fan panels.
    const fans=corner?[L*.5]:Array.from({length:n+1},(_,i)=>clamp(i*pitch,.40,L-.40));
    for(const x of fans){
     const y=height-.64,fanWidth=Math.min(pitch*.37,corner?1.50:.70);
     const z=.065;
     block(recess,x-fanWidth*.55,x+fanWidth*.55,y-.28,y+.31,z,.14);
     for(let k=0;k<7;k++){
      const angle=(k-3)*.35,len=.25+Math.cos(angle)*.14;
      const g=new T.BoxGeometry(.035,len,.025);g.rotateZ(angle);g.translate(x-Math.sin(angle)*len*.50,y-.17+Math.cos(angle)*len*.50,z+.023);g.applyMatrix4(M);add('fan',g);
     }
    }
    band(trim,height-.18,.18,.10,.26);
   }
  }
  // Body roof (no invented mechanical penthouses); No.98 visibly has a
  // recessed upper pair of storeys and taller central accent. Setbacks
  // interpreted, not measured. Huiluo roof retains mapped height.
  const bodyRoof=roofGeometry(source.ring,grade+(hotel?top:height-.48),.17);applyMetricUV(bodyRoof);add('roof',bodyRoof);
  if(hotel){
   const ring=insetRing(plan,1.3),t=height-top;
   // Recessed upper walls; individual relief is aligned to each mapped edge.
   const pts=ring.map(p=>W(p)),center=pts.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(pts.length);
   for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],mid=a.clone().add(b).multiplyScalar(.5),D=b.clone().sub(a).normalize(),N=new T.Vector3(-D.z,0,D.x);
    if(N.dot(mid.clone().sub(center))<0)N.negate();
    const d=new T.Vector3(N.z,0,-N.x),o=(D.dot(d)>0?a:b).clone();o.y=grade;
    const M=new T.Matrix4().makeBasis(d,new T.Vector3(0,1,0),N).setPosition(o),L=a.distanceTo(b);
    const B=(k,x,y,z,w,h,depth)=>{if(w<=.001||h<=.001)return;const g=new T.BoxGeometry(w,h,depth);g.translate(x,y,z);if(mat[k].map)applyMetricUV(g);g.applyMatrix4(M);add(k,g)};
    const active=e.elevationEdges.includes(i),n=Math.max(1,Math.round(L/3.5)),p=L/n,roofLine=height-.30,start=top+.32;
    if(!active)B('htRear',L*.5,(roofLine+start)*.5,-.15,L,roofLine-start,.30);
    else for(let j=0;j<n;j++){
     const x=(j+.5)*p,w=p*.49;
     B(stone,j*p+(p-w)*.25,(roofLine+start)*.5,-.15,(p-w)*.5,roofLine-start,.30);
     B(stone,(j+1)*p-(p-w)*.25,(roofLine+start)*.5,-.15,(p-w)*.5,roofLine-start,.30);
     for(let r=0;r<2;r++){
      const dh=(roofLine-start)*.5,y0=start+r*dh,apLo=y0+dh*.20,apHi=y0+dh*.72;
      B(stone,x,(y0+apLo)*.5,-.15,w,apLo-y0,.30);B(stone,x,(apHi+y0+dh)*.5,-.15,w,y0+dh-apHi,.30);
      B(H(j+i*71,r)>.89?'litWarm':'glassDark',x,(apLo+apHi)*.5,-.28,w,apHi-apLo,.033);
      B('iron',x,(apLo+apHi)*.5,-.25,.04,apHi-apLo,.04);
      stats.apertures.push({id:e.id,edge:i,x,w,y0:apLo,y1:apHi,z:-.28,kind:'setback-upper',faceZ:0,grade});
     }
    }
    B(trim,L*.5,roofLine+.04,.07,L,.19,.28);
    B(trim,L*.5,start+.04,.10,L,.15,.32);
   }
   const upperRoof=roofGeometry(ring,grade+height-.20,.20);applyMetricUV(upperRoof);add('roof',upperRoof);
  }
  const building=new T.Group();building.name=hotel?'No.98 Gonglian / hotel north frontage':'No.100 Huiluo Whiteaway Laidlaw north frontage';building.userData={osmId:e.id,source:e.source,status:'optional source interpretation, not survey'};
  let triangles=0;
  for(const [k,geo] of batch){const g=mergeGeometries(geo);geo.forEach(x=>x.dispose());if(!g)throw Error('NWF1 merge failed '+k);
   g.computeBoundingSphere();g.computeBoundingBox();const mesh=new T.Mesh(g,mat[k]);mesh.name=k;mesh.castShadow=false;mesh.receiveShadow=true;building.add(mesh);owned.push(g);triangles+=(g.index?.count||g.attributes.position.count)/3;
  }
  group.add(building);stats.buildings.push({id:e.id,grade,height,nativeHeight:e.nativeHeight,triangles,draws:building.children.length});
 }
 function setMode(mode){
   const k=mode==='night'?1:mode==='dusk'?.55:0;
   mat.litWarm.emissiveIntensity=.33*k;mat.litCold.emissiveIntensity=.19*k;
   mat.huPier.emissiveIntensity=.22*k;mat.htPier.emissiveIntensity=.18*k;mat.shopBlue.emissiveIntensity=.37*k;mat.shopWarm.emissiveIntensity=.42*k;mat.fan.emissiveIntensity=.32*k;
 }
 return {group,stats,setMode,setEnabled(value){group.visible=!!value},dispose(){scene.remove(group);owned.forEach(g=>g.dispose());Object.values(mat).forEach(m=>m.dispose());if(ownsTextures)Object.values(textures).forEach(t=>t.dispose())}};
}
