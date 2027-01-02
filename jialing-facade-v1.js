/** JAL1: source-conditioned stepped Jialing building (No.99).
 * Optional; exact mapped footprint. Heights and tier cuts are photo-relative
 * interpretations, not a geographic or architectural survey.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld} from './bund-frame.js';
import evidence from './reference/jialing-facade-v1.json' with {type:'json'};

export const JIALING_FACADE_IDS=Object.freeze(['1196704492']);
const E=evidence.interpretation,N=evidence.normalizedFrontInterpretation;
const W=p=>new T.Vector3(...toWorld(p[0],p[1],0));
const hash=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233)*43758.5453;return a-Math.floor(a)};
const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
const normalFace=(a,b,center)=>{
 const dir=b.clone().sub(a).normalize(),mid=a.clone().add(b).multiplyScalar(.5),n=new T.Vector3(-dir.z,0,dir.x);
 if(n.dot(mid.clone().sub(center))<0)n.negate();
 const d=new T.Vector3(n.z,0,-n.x),origin=dir.dot(d)>0?a:b;
 return {L:a.distanceTo(b),d,n,origin,basis:new T.Matrix4().makeBasis(d,new T.Vector3(0,1,0),n).setPosition(origin)};
};
const area=ring=>Math.abs(ring.reduce((s,p,i)=>s+p.x*ring[(i+1)%ring.length].z-p.z*ring[(i+1)%ring.length].x,0))*.5;
function clip(poly,val){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=val(a),v=val(b);
  if(u>=-1e-8)out.push(a.clone());
  if((u>=-1e-8)!==(v>=-1e-8))out.push(a.clone().lerp(b,u/(u-v)));
 }
 return out.filter((p,i)=>p.distanceTo(out[(i+1)%out.length])>1e-7);
}
export function jialingPlan({northHeight=E.northHeightM,floorPitch=E.additionalFloorPitchM,tierCutFractions=E.tierCutFractions}={}){
 const b=bundFrame.context.find(b=>b.id===JIALING_FACADE_IDS[0]);
 if(!b||JSON.stringify(b.ring)!==JSON.stringify(evidence.building.ring)||b.height!==evidence.building.height)throw Error('JAL1 exact source footprint/height mismatch');
 if(northHeight<27||northHeight>33||floorPitch<2.8||floorPitch>3.5||tierCutFractions.length!==2||tierCutFractions[0]<.30||tierCutFractions[0]>.53||tierCutFractions[1]<.59||tierCutFractions[1]>.83)throw Error('JAL1 interpretation outside declared bounds');
 const ring=b.ring.map(W),center=ring.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(ring.length),faces=ring.map((a,i)=>normalFace(a,ring[(i+1)%ring.length],center)),front=faces[E.northExternalEdge];
 const depth=q=>-front.n.dot(q.clone().sub(front.origin)),maxD=Math.max(...ring.map(depth));
 const cuts=tierCutFractions.map(t=>t*maxD),heights=[northHeight,northHeight+2*floorPitch,northHeight+5*floorPitch],bands=[];
 for(let i=0;i<3;i++){let p=ring;if(i>0)p=clip(p,q=>depth(q)-cuts[i-1]);if(i<2)p=clip(p,q=>cuts[i]-depth(q));
  if(p.length<3||area(p)<5)throw Error('JAL1 invalid tier shape');bands.push({tier:i,levels:E.levelCounts[i],height:heights[i],ring:p,area:area(p)});
 }
 if(Math.abs(bands.reduce((a,b)=>a+b.area,0)-area(ring))>1e-5)throw Error('JAL1 tier footprint lost area');
 // Split true external footprint edges only at actual interpreted tier cuts.
 const segments=[];
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],u=depth(a),v=depth(b),ts=[0,1];
  for(const c of cuts)if((c-u)*(c-v)<-1e-7)ts.push((c-u)/(v-u));
  ts.sort((a,b)=>a-b);
  for(let j=0;j<ts.length-1;j++){
   const aa=a.clone().lerp(b,ts[j]),bb=a.clone().lerp(b,ts[j+1]),mid=aa.clone().lerp(bb,.5),d=depth(mid),tier=d<cuts[0]?0:d<cuts[1]?1:2;
   segments.push({edge:i,tier,height:heights[tier],face:normalFace(aa,bb,center),depthRange:[Math.min(depth(aa),depth(bb)),Math.max(depth(aa),depth(bb))]});
  }
 }
 const risers=cuts.flatMap((c,i)=>{
  const pts=[];
  for(let j=0;j<ring.length;j++){const a=ring[j],b=ring[(j+1)%ring.length],u=depth(a)-c,v=depth(b)-c;if(u*v<0)pts.push(a.clone().lerp(b,u/(u-v)));}
  if(pts.length%2!==0||pts.length<2)throw Error('JAL1 tier cross-section ambiguous');
  pts.sort((a,b)=>a.dot(front.d)-b.dot(front.d));
  const results=[];for(let j=0;j<pts.length;j+=2){
    if(pts[j].distanceTo(pts[j+1])<1e-6)continue;
    const mid=pts[j].clone().lerp(pts[j+1],.5),outside=mid.clone().add(front.n.clone().negate());
    results.push({tier:i+1,lower:heights[i],upper:heights[i+1],face:normalFace(pts[j],pts[j+1],outside)});
  }return results;
 });
 const scale=front.L/(N.outerNorthRightX-N.outerNorthLeftX);
 const north={
  facadeWidth:front.L,
  photoScale:scale,
  photoRatioHeight:(N.outerGroundY-N.outerRoofY)*scale,
  podiumHeight:(N.outerGroundY-N.podiumTopY)/(N.outerGroundY-N.outerRoofY)*northHeight,
  centers:N.outerCasementCentersX.slice(0,1).concat(N.centralCasementCentersX,N.outerCasementCentersX.slice(1)).map(x=>(x-N.outerNorthLeftX)*scale),
  rows:N.casementRowsCenterYBottomToTop.map(y=>(N.outerGroundY-y)/(N.outerGroundY-N.outerRoofY)*northHeight),
  crownExtra:E.northCenterParapetExtraM,finsExtra:E.northFinsExtraM
 };
 return {source:b,ring,center,front,faces,segments,bands,risers,cuts,maxD,north,heights,depth,area:area(ring)};
}
const material=(c,r,m=0,extra={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
function smallMineralTextures(){
 const S=128,p=new Uint8Array(S*S*4),n=new Uint8Array(S*S*4),r=new Uint8Array(S*S*4),h=new Float32Array(S*S);
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  const low=Math.cos(x*6*Math.PI/S)*Math.sin(y*4*Math.PI/S),v=hash(x,y);h[y*S+x]=low*.12+(v-.5)*.19;
  const i=(y*S+x)*4,a=Math.round(235+low*5+(v-.5)*13),rr=Math.round(230+low*6+(v-.5)*10);
  p[i]=p[i+1]=p[i+2]=a;p[i+3]=255;r[i]=r[i+1]=r[i+2]=rr;r[i+3]=255;
 }
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(h[y*S+(x+1)%S]-h[y*S+(x+S-1)%S])*.42,dy=(h[((y+1)%S)*S+x]-h[((y+S-1)%S)*S+x])*.42,v=new T.Vector3(-dx,-dy,1).normalize(),i=(y*S+x)*4;n[i]=Math.round((v.x*.5+.5)*255);n[i+1]=Math.round((v.y*.5+.5)*255);n[i+2]=Math.round((v.z*.5+.5)*255);n[i+3]=255}
 function tex(d,cs){const a=new T.DataTexture(d,S,S);a.colorSpace=cs;a.wrapS=a.wrapT=T.RepeatWrapping;a.generateMipmaps=true;a.minFilter=T.LinearMipmapLinearFilter;a.magFilter=T.LinearFilter;a.needsUpdate=true;return a}
 return {map:tex(p,T.SRGBColorSpace),normalMap:tex(n,T.NoColorSpace),roughnessMap:tex(r,T.NoColorSpace)};
}
function metricUV(g,scale=1.53){
 const a=g.attributes.uv,p=g.attributes.position,q=g.attributes.normal;
 for(let i=0;i<a.count;i++){a.setXY(i,(Math.abs(q.getX(i))>.8?p.getZ(i):p.getX(i))/scale,(Math.abs(q.getY(i))>.8?p.getZ(i):p.getY(i))/scale)}
}
function validateMap(m){return !m||['map','normalMap','roughnessMap'].every(k=>m[k]?.isTexture)}
export function addJialingFacade(scene,{terrainPlan=null,enabled=true,mineralMaps=null,plinthMaps=null,northHeight=E.northHeightM,floorPitch=E.additionalFloorPitchM,tierCutFractions=E.tierCutFractions}={}){
 if(!validateMap(mineralMaps)||!validateMap(plinthMaps))throw Error('JAL1 optional PBR set must supply native map/normalMap/roughnessMap');
 const p=jialingPlan({northHeight,floorPitch,tierCutFractions}),grade=terrainPlan?terrainPlan.landGrade(...p.source.center):0;
 if(!Number.isFinite(grade))throw Error('JAL1 invalid terrain grade');
 const group=new T.Group();group.name='JAL1 Jialing stepped source interpretation';group.userData={osmId:p.source.id,status:'optional source interpretation, not survey'};group.visible=enabled;scene.add(group);
 const own=!mineralMaps,tex=mineralMaps||smallMineralTextures(),plinthTex=plinthMaps||tex;
 const M={
  cement:material(0xd0c8b3,.80),cementLight:material(0xe2d8be,.77),cementShadow:material(0xb9ae95,.84),
  castRib:material(0xc3b89f,.82),fin:material(0xdad1b8,.79,0,{emissive:0xffcc89,emissiveIntensity:0}),
  frieze:material(0xc1b294,.80),friezeWarm:material(0xb08b66,.79),joint:material(0xb4ab96,.88),
  stoneGrey:material(0x92908a,.82),portalGrey:material(0xa6a5a0,.74),
  metal:material(0x30363a,.49,.30),acHousing:material(0x99978c,.67,.10),acVent:material(0x484b4a,.76,.10),windowBack:material(0x444746,.86),
  glass:material(0x354b57,.18,.24,{envMapIntensity:1.04}),glassMuted:material(0x485960,.25,.18,{envMapIntensity:.91}),
  litWarm:material(0xa29a83,.31,.05,{emissive:0xe9bc77,emissiveIntensity:0}),
  litCold:material(0x748b9a,.28,.05,{emissive:0xaed9f4,emissiveIntensity:0}),
  entryGlass:material(0x3f4746,.21,.16,{envMapIntensity:.86}),entryUpperGlass:material(0x252a29,.36,.10,{envMapIntensity:.50}),entrySoffit:material(0x7d715d,.58,.21,{emissive:0xffc48e,emissiveIntensity:0}),
  entryDark:material(0x3c3934,.82),roof:material(0x88816f,.92),roofEdge:material(0xe0d4bc,.75,0,{emissive:0xffc787,emissiveIntensity:0})
 };
 for(const k of ['cement','cementLight','cementShadow','castRib','fin','frieze','friezeWarm','joint','roof','roofEdge']){
  Object.assign(M[k],tex);M[k].normalScale.set(.27,.27);
 }
 for(const k of ['stoneGrey','portalGrey']){
  Object.assign(M[k],plinthTex);M[k].normalScale.set(.32,.32);
 }
 // Bounded source-derived warm façade wash, not calibrated luminaires.
 for(const k of ['fin','roofEdge']){
  const m=M[k];m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float jialingWash;varying float vJalWash;').replace('#include <begin_vertex>','#include <begin_vertex>\nvJalWash=jialingWash;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vJalWash;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vJalWash;')
  };m.customProgramCacheKey=()=> 'jal1-bounded-local-wash';
 }
 const batch=new Map(),add=(k,g)=>{if(!batch.has(k))batch.set(k,[]);batch.get(k).push(g)},apertures=[],solids=[],acUnits=[];
 function emitFace(f,label,edge,tier){
  const basis=f.basis.clone();basis.elements[13]+=grade;
  const box=(k,x,y,z,w,h,d)=>{if(w<=.001||h<=.001||d<=.001)return;
   const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
   if(M[k].map)metricUV(g,k==='stoneGrey'||k==='portalGrey'?1.26:1.53);
   if(k==='fin'||k==='roofEdge'){
    const a=g.attributes.position,wsh=new Float32Array(a.count);for(let i=0;i<a.count;i++){const y=a.getY(i);wsh[i]=k==='roofEdge'?.55:.12+.88*Math.exp(-Math.max(0,y-p.north.podiumHeight)/9);}
    g.setAttribute('jialingWash',new T.BufferAttribute(wsh,1));
   }
   g.applyMatrix4(basis);add(k,g);
  };
  const block=(k,a,b,y0,y1,z=0,d=.43)=>box(k,(a+b)*.5,(y0+y1)*.5,z-d*.5,b-a,y1-y0,d);
  const band=(k,y,h,z=.08,d=.22,a=0,b=f.L)=>block(k,a,b,y-h*.5,y+h*.5,z,d);
  const quad=(k,points,front=true)=>{
   if(!front)points=[points[0],points[3],points[2],points[1]];
   const g=new T.BufferGeometry(),data=[...points[0],...points[1],...points[2],...points[0],...points[2],...points[3]];
   g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.computeVertexNormals();
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
   if(M[k].map)metricUV(g,k==='stoneGrey'||k==='portalGrey'?1.26:1.53);
   g.applyMatrix4(basis);add(k,g);
  };
  const rect=(k,a,b,y0,y1,z)=>{if(b-a>.001&&y1-y0>.001)quad(k,[[a,y0,z],[b,y0,z],[b,y1,z],[a,y1,z]])};
  const glazing=(x,w,y0,y1,bay,row,kind='upper',faceZ=0)=> {
   const d=kind==='entry'?1.52:kind==='entryUpper'?1.34:kind==='base'?.47:.31,z=faceZ-d,y=(y0+y1)*.5,h=y1-y0;
   // Window plane lies inside true opening, with separate closed 3D jambs.
   const north=label==='north';
   if(north){
    block('windowBack',x-w*.5,x+w*.5,y0,y1,z-.14,.13);
    for(const s of [-1,1])box('cementShadow',x+s*(w*.5-.022),y,faceZ-d*.5,.044,h,d+.02);
    for(const yy of [y0+.02,y1-.02])box('cementShadow',x,yy,faceZ-d*.5,w,.04,d+.02);
   }else{
    const a=x-w*.5,b=x+w*.5;
    rect('windowBack',a,b,y0,y1,z-.14);
    quad('cementShadow',[[a,y0,faceZ],[a,y0,z],[a,y1,z],[a,y1,faceZ]]);
    quad('cementShadow',[[b,y0,faceZ],[b,y0,z],[b,y1,z],[b,y1,faceZ]],false);
    quad('cementShadow',[[a,y0,faceZ],[b,y0,faceZ],[b,y0,z],[a,y0,z]]);
    quad('cementShadow',[[a,y1,faceZ],[b,y1,faceZ],[b,y1,z],[a,y1,z]],false);
   }
   const v=hash(bay+edge*41,row+tier*11),k=kind==='entry'?'entryGlass':kind==='entryUpper'?'entryUpperGlass':kind==='base'?(v>.77?'litWarm':'glassMuted'):(v>.94?'litWarm':v>.84?'litCold':v>.48?'glassMuted':'glass');
   if(north)box(k,x,y,z,w-.025,h-.018,.022);else rect(k,x-w*.5+.013,x+w*.5-.013,y0+.009,y1-.009,z);
   const fw=kind==='entry'?.095:.043;
   if(north){
    for(const s of [-1,1])box('metal',x+s*(w*.5-fw*.5),y,z+.035,fw,h,.07);
    for(const yy of [y0+fw*.5,y1-fw*.5])box('metal',x,yy,z+.035,w,fw,.07);
    if(kind!=='entryUpper')box('metal',x,y,z+.035,fw*.85,h,.07);
   }else{
    const a=x-w*.5,b=x+w*.5,zz=z+.035;
    rect('metal',a,a+fw,y0,y1,zz);rect('metal',b-fw,b,y0,y1,zz);
    rect('metal',a,b,y0,y0+fw,zz);rect('metal',a,b,y1-fw,y1,zz);
    rect('metal',x-fw*.425,x+fw*.425,y0,y1,zz);
   }
   if(kind==='entry'){
     for(const yy of [y0+h*.38,y0+h*.69])box('metal',x,yy,z+.035,w,.062,.07);
     for(const xx of [x-w*.09,x+w*.09])box('metal',xx,y0+h*.22,z+.075,.034,.44,.04);
   }else if(kind!=='entryUpper'&&(kind==='upper'||h>w*1.6)){const yy=y0+h*(kind==='upper'?.73:.63);if(north)box('metal',x,yy,z+.035,w,.039,.06);else rect('metal',x-w*.5,x+w*.5,yy-.019,yy+.019,z+.035);}
   if(north)block('cementLight',x-w*.5-.035,x+w*.5+.035,y0-.075,y0+.018,faceZ+.055,.13);else rect('cementLight',x-w*.5-.035,x+w*.5+.035,y0-.075,y0+.018,faceZ+.022);
   apertures.push({label,edge,tier,x,w,y0,y1,z,kind,grade,basis:basis.toArray()});
  };
  const ribbed=(a,b,y0,y1,faceZ=-.12)=>{
   block('castRib',a,b,y0,y1,faceZ,.29);
   const n=label==='north'?Math.max(2,Math.round((b-a)/.10)):Math.max(2,Math.round((b-a)/.28));for(let j=1;j<n;j++){const x=a+j*(b-a)/n;if(label==='north')block('cementLight',x-.016,x+.016,y0+.035,y1-.035,faceZ+.026,.056);else rect('cementLight',x-.026,x+.026,y0+.035,y1-.035,faceZ+.025)}
  };
  // Actual 2024/2023 west and south views show cool-gray/buff AC
  // housings attached selectively below windows. Their precise positions
  // are not surveyed; include only a sparse source-informed distribution.
  const ac=(x,y,j,r)=>{
    const w=.76+hash(j+29,r)*.12,h=.49,d=.30,z=.18;
    box('acHousing',x,y,z,w,h,d);
    for(let i=0;i<5;i++){const yy=y+(i-2)*h*.15;rect('acVent',x-w*.40,x+w*.40,yy-.012,yy+.012,z+d*.50+.006);}
    for(const s of [-1,1])box('metal',x+s*w*.31,y-h*.5-.045,.10,.045,.10,.30);
  };
  // Art Deco geometric ornament as tiny independent relief, not photo.
  const frieze=(a,b,y0,y1,z=.09)=>{
   block('frieze',a,b,y0,y1,z,.17);
   const pitch=.38,n=Math.max(1,Math.floor((b-a)/pitch));
   for(let j=0;j<n;j++){
    const x=a+(j+.5)*(b-a)/n,ww=Math.min(.29,(b-a)/n*.81),hh=(y1-y0)*.62,y=(y0+y1)*.5;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x-ww*.50,y-hh*.35,z+.025,x+ww*.50,y-hh*.35,z+.025,x,y+hh*.50,z+.025],3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute([0,0,.5,1,1,0],2));metricUV(g);g.applyMatrix4(basis);
    // Positive local Z normal: physical front relief, no double-sided
    // workaround on the main masonry.
    add(j%3===0?'friezeWarm':'cementLight',g);
   }
   band('cementLight',y0,.055,z+.02,.14,a,b);band('roofEdge',y1,.075,z+.04,.17,a,b);
  };
  return {f,basis,box,block,band,glazing,ribbed,frieze,rect,ac};
 }
 // ---- North front: actual photo-relative aperture centers and six rows.
 const f=emitFace(p.front,'north',E.northExternalEdge,0),L=p.front.L,H=p.heights[0],pod=p.north.podiumHeight,lo=pod+.04,hi=H-1.10,
  centers=p.north.centers,widths=centers.map((x,i)=>L*(i===0||i===5?.076:.067)),rows=p.north.rows;
 // Large restored base gray granite plinth with open center entrance.
 const plinth=1.66,entryX=L*.50,entryW=L*.248,entryL=entryX-entryW*.5,entryR=entryX+entryW*.5;
 const leftPortal=entryX-L*.181,rightPortal=entryX+L*.181,outerBottom=0,portalTop=pod-.42,entryTop=portalTop-1.37,entryFloor=.68;
 // Outer flanks. Separate two stacked narrow casements and ribbed spandrels.
 let x0=0;
 for(const i of [0,5]){
  const x=centers[i],w=widths[i],a=x-w*.5,b=x+w*.5,left=i===0?0:rightPortal,right=i===0?leftPortal:L;
  f.block('cement',left,a,plinth,pod,0,.48);f.block('cement',b,right,plinth,pod,0,.48);
  const y1=plinth+.16,y2=4.45,y3=5.48,y4=pod-.62;
  f.block('cement',a,b,plinth,y1,0,.46);f.glazing(x,w,y1,y2,i,0,'base',-.03);
  f.ribbed(a,b,y2,y3,-.13);f.glazing(x,w,y3,y4,i,1,'base',-.03);f.block('cement',a,b,y4,pod,0,.46);
  f.block('stoneGrey',left,right,-.08,plinth,.025,.51);
 }
 // Granite stepped frame: stepped shoulders and thick inner jambs. No
 // current tenant logos, only the documented monumental geometry.
 f.block('cement',leftPortal,rightPortal,entryTop,pod,0,.45);
 f.block('portalGrey',leftPortal,entryL,outerBottom,portalTop-.76,.075,.73);
 f.block('portalGrey',entryR,rightPortal,outerBottom,portalTop-.76,.075,.73);
 f.block('portalGrey',leftPortal+.12,rightPortal-.12,portalTop-.76,portalTop-.37,.10,.54);
 f.block('portalGrey',leftPortal+.24,rightPortal-.24,portalTop-.37,portalTop+.05,.105,.47);
 f.block('portalGrey',leftPortal+.37,rightPortal-.37,portalTop+.05,portalTop+.30,.105,.43);
 f.block('portalGrey',entryL,entryR,entryTop,portalTop-.76,.075,.75);
 // Broad recessed steps visible at human eye height, entirely inside wall.
 for(let j=0;j<4;j++)f.box('stoneGrey',entryX,(j+1)*entryFloor/8,-.25-j*.30,entryW-.06,(j+1)*entryFloor/4,.31);
 const doorTop=entryFloor+.40*(entryTop-entryFloor),upperLo=doorTop+1.36;
 // The actual 2024 portal is not a giant single glass rectangle.
 // Its recessed entry doors, gray mid-spandrel and dark upper void are
 // distinct surfaces, with a thin bronze/stone vestibule soffit between.
 f.glazing(entryX,entryW,entryFloor,doorTop,33,1,'entry',0);
 f.block('portalGrey',entryL,entryR,doorTop+.12,upperLo,-.48,.46);
 f.box('entrySoffit',entryX,doorTop+.065,-.77,entryW,.13,1.48);
 f.glazing(entryX,entryW,upperLo,entryTop,34,2,'entryUpper',0);
 f.box('entryDark',entryX,entryTop-.035,-.66,entryW-.04,.07,1.31);
 // Exact photo-relative six side and center steel window channels.
 for(let i=0;i<centers.length;i++){
  const x=centers[i],w=widths[i],a=x-w*.5,b=x+w*.5;f.block('cement',x0,a,lo,hi,0,.44);x0=b;let prev=lo;
  for(let j=0;j<rows.length;j++){
   const mid=rows[j],rh=i===0||i===5?1.54:1.36,y0=clamp(mid-rh*.5,lo+.09,hi-.6),y1=Math.min(mid+rh*.5,hi-.10);
   f.ribbed(a,b,prev,y0,-.12);f.glazing(x,w,y0,y1,i,j+2,'upper',-.10);prev=y1;
  }
  f.ribbed(a,b,prev,hi,-.12);
 }
 f.block('cement',x0,L,lo,hi,0,.44);
 // Three central slender engaged fins between four casement channels,
 // rising past the higher central parapet to chamfered geometric caps.
 const finX=[(centers[1]+centers[2])*.5,(centers[2]+centers[3])*.5,(centers[3]+centers[4])*.5],finW=.24;
 for(const x of finX){
  f.block('fin',x-finW*.5,x+finW*.5,lo,H+p.north.finsExtra-.24,.24,.46);
  f.block('cementLight',x-finW*.73,x+finW*.73,lo,lo+.20,.27,.39);
  // Simple triangular fin crown from actual photo.
  const g=new T.ConeGeometry(finW*.75,.34,4,1,false);g.rotateY(Math.PI*.25);g.translate(x,H+p.north.finsExtra-.09,.06);g.applyMatrix4(f.basis);add('cementLight',g);
 }
 const cL=L*.229,cR=L*.771,cH=H+p.north.crownExtra;
 f.block('cement',0,cL,hi,H,0,.42);f.block('cement',cR,L,hi,H,0,.42);f.block('cement',cL,cR,hi,cH,0,.42);
 f.frieze(0,cL,H-.65,H-.26,.07);f.frieze(cR,L,H-.65,H-.26,.07);f.frieze(cL,cR,cH-.65,cH-.26,.07);
 f.band('roofEdge',H-.10,.17,.13,.35,0,cL);f.band('roofEdge',H-.10,.17,.13,.35,cR,L);f.band('roofEdge',cH-.10,.17,.13,.35,cL,cR);
 // Lightly scored cast stone ashlar; narrow offset joints are material
 // variation/relief on solid sections, never across source glazing.
 const northPiers=[[0,centers[0]-widths[0]*.5],[centers[0]+widths[0]*.5,centers[1]-widths[1]*.5],[centers[4]+widths[4]*.5,centers[5]-widths[5]*.5],[centers[5]+widths[5]*.5,L]];
 for(const [a,b] of northPiers){for(let y=lo+.56;y<hi-.05;y+=.57){f.rect('joint',a,b,y-.008,y+.008,.008);let j=a+.34+(Math.round(y/.57)%2)*.34;for(;j<b-.08;j+=.68)f.rect('joint',j-.007,j+.007,y-.55,y,.008)}}
 // North crown cap occupies only a shallow actual parapet-like band,
 // not an invented entire raised storey. Keep inside mapped wall.
 f.box('roof',entryX,cH-.06,-.73,cR-cL,.13,1.40);f.block('cementShadow',cL,cR,H,cH,-1.37,.13);
 // ---- Side façades: documented west/south tall slots; quieter east.
 const segRecords=[];
 for(const seg of p.segments.filter(s=>s.edge!==E.northExternalEdge)){
  const {edge,tier,height,face}=seg,q=emitFace(face,'side-'+edge+'-'+tier,edge,tier),l=face.L,west=edge===E.westExternalEdge,south=edge===1||edge===2,primary=west||south,upperRows=E.levelCounts[tier]-2;
  segRecords.push({edge,tier,L:l,upperRows,height,role:l<1.6?'short wall return':west?'west source side':south?'south source tower':'east bounded interpretation'});
  if(l<1.6){q.block('stoneGrey',0,l,-.08,plinth,0,.45);q.block('cement',0,l,plinth,height,0,.43);continue;}
  const bayCount=Math.max(1,Math.round(l/(west?3.00:south?2.75:3.25))),pitch=l/bayCount,bodyLo=pod+.10,bodyHi=height-1.10,dy=(bodyHi-bodyLo)/upperRows;
  let end=0;
  for(let j=0;j<bayCount;j++){
   const a=j*pitch,b=(j+1)*pitch,x=(a+b)*.5,w=Math.min(pitch*(primary?.46:.39),primary?1.55:1.35),aa=x-w*.5,bb=x+w*.5;
   // Lower tall bank windows on the west, more conservative side openings elsewhere.
   const bw=west?Math.min(pitch*.56,1.65):Math.min(pitch*.42,1.30),ba=x-bw*.5,bz=x+bw*.5;
   q.block('stoneGrey',a,b,-.08,plinth,.018,.48);
   q.block('cement',a,ba,plinth,pod,0,.45);q.block('cement',bz,b,plinth,pod,0,.45);
   q.block('cement',ba,bz,plinth,plinth+.14,0,.45);
   if(west){q.glazing(x,bw,plinth+.14,pod-.69,j,0,'base',-.06);}
   else{q.glazing(x,bw,plinth+.14,4.35,j,0,'base',-.06);q.ribbed(ba,bz,4.35,5.25,-.13);q.glazing(x,bw,5.25,pod-.69,j,1,'base',-.06);}
   q.block('cement',ba,bz,pod-.69,pod,0,.45);q.block('cement',end,aa,bodyLo,bodyHi,0,.43);end=bb;
   let prev=bodyLo;
   for(let r=0;r<upperRows;r++){
    const y=bodyLo+r*dy,y0=y+dy*.26,y1=y+dy*.73;
    if(primary&&(tier===2||j%3===0))q.ribbed(aa,bb,prev,y0,-.10);
    else q.block('cementShadow',aa,bb,prev,y0,-.09,.29);
    q.glazing(x,w,y0,y1,j,r+2,'upper',-.07);
    if((west&&(tier===1||tier===2||j%3===1)||south&&tier===2)&&r<4&&(j+r+edge)%2===0&&pitch>2.2){
      const ax=x+(j%2?-.12:.12),ay=y0-.40;
      q.ac(ax,ay,j,r);acUnits.push({edge,tier,bay:j,row:r,position:[ax,ay]});
    }
    prev=y1;
   }
   q.block('cementShadow',aa,bb,prev,bodyHi,-.09,.29);
   if(primary)for(const [sa,sb] of [[a,aa],[bb,b]]){
    for(let yy=bodyLo+.57;yy<bodyHi-.06;yy+=.57)q.rect('joint',sa,sb,yy-.007,yy+.007,.008);
   }
   // South tower and main western vertical piers visibly project. Avoid
   // inventing ornament on less documented east-side walls.
   if(primary){const fw=tier===2?.23:.15;
    for(const xx of (j===bayCount-1?[a+.14,b-.14]:[a+.14]))q.block(tier===2?'fin':'cementLight',xx-fw*.5,xx+fw*.5,bodyLo,bodyHi,.10,.28);
   }
  }
  q.block('cement',end,l,bodyLo,bodyHi,0,.43);q.block('cement',0,l,pod,bodyLo,0,.43);
  q.band('cementLight',pod-.10,.15,.11,.31);
  q.block('cement',0,l,bodyHi,height-.18,0,.43);
  if(west||south)q.frieze(0,l,height-.62,height-.28,.06);
  q.band('roofEdge',height-.12,.17,.10,.32);
 }
 // Inner tier risers face north, between independently clipped roof bands;
 // unverified upper cut faces remain plain, with no fabricated openings.
 for(const r of p.risers){
  const q=emitFace(r.face,'tier-riser',-1,r.tier);q.block('cementShadow',0,r.face.L,r.lower-.08,r.upper,0,.43);
  q.band('roofEdge',r.upper-.13,.17,.10,.30);
 }
 // Actual roof band polygons are nonoverlapping exact partitions of base ring.
 for(const b of p.bands){
  const shape=new T.Shape(b.ring.map(q=>new T.Vector2(q.x,-q.z))),g=new T.ExtrudeGeometry(shape,{depth:.20,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);g.translate(0,grade+b.height-.20,0);metricUV(g);add('roof',g);
  solids.push({tier:b.tier,levels:b.levels,height:b.height,area:b.area,vertices:b.ring.map(x=>x.toArray())});
 }
 // Normalize geometry for consistent material batching. All scored seams
 // and detail remain real 3D geometry, not an image texture.
 let tris=0;for(const [k,geo] of batch){
  const norm=geo.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(norm);for(const q of new Set([...geo,...norm]))q.dispose();if(!g)throw Error('JAL1 merge failed '+k);
  g.computeBoundingSphere();g.computeBoundingBox();const mesh=new T.Mesh(g,M[k]);mesh.name=k;mesh.receiveShadow=true;group.add(mesh);tris+=g.attributes.position.count/3;
 }
 return {group,stats:{triangles:tris,draws:group.children.length,apertures,acUnits,segments:segRecords,solids,grade,levels:E.levelCounts,heights:p.heights,nativeHeight:p.source.height,sourceFront:p.north,footprintArea:p.area},
  setMode(mode){const a=mode==='night'?1:mode==='dusk'?.55:0;M.fin.emissiveIntensity=.20*a;M.roofEdge.emissiveIntensity=.16*a;M.litWarm.emissiveIntensity=.28*a;M.litCold.emissiveIntensity=.15*a;M.entrySoffit.emissiveIntensity=.12*a},
  setEnabled(e){group.visible=!!e},
  dispose(){scene.remove(group);group.children.forEach(m=>m.geometry.dispose());Object.values(M).forEach(m=>m.dispose());if(own)Object.values(tex).forEach(t=>t.dispose())}};
}
