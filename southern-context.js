// F03C: independent landward context only; no connector/terminal floor, rail,
// traffic collision or native promenade changes. Fresh accurate OSM plan,
// source-conditioned architectural morphology; contextual elevations authored.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld} from './bund-frame.js'
import src from './reference/ferry-southern-context.json' with {type:'json'}
export const southernContextSource=src
export const SOUTHERN_CONTEXT_EXCLUDE_IDS=Object.freeze(src.rootExcludedIds)
const P=(e,s,y)=>new T.Vector3(...toWorld(e,s,y)),V=a=>new T.Vector3(...a),L=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),up=new T.Vector3(0,1,0),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const rng=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),m=(c,r=.7,metal=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:metal,...o});
const H=Object.freeze({'1156865543':{levels:32,height:101.2,source:'published 32 levels and 3m typical floor height; 101.2m body, authored 19m tiered crown above'},'1156865542':{levels:7,height:26.4,source:'published 7-storey classical stone frontage; height estimated'},'439877626':{levels:10,height:38.2,source:'mapped 10 levels; original postal archive 11-storey reported'},'378107164':{levels:7,height:28.2,source:'municipal exterior photo shows 6 primary levels and rooftop; 7 modeled bands, height inferred'}});
const classicIds=new Set(['178408810','178408816','178408821','178408827','378107164','1156865542','378107108']);
const modernIds=new Set(['439877626','378107238']);
function makeKit(group){
 let batches=new Map();let mergedChunks=new Map();let counts={boxes:0,triangles:0,panels:0};
 function add(mat,g,scale=2){if(g.index){let n=g.toNonIndexed();g.dispose();g=n}let a=batches.get(mat)||[];a.push(g);batches.set(mat,a);counts.triangles+=g.attributes.position.count/3;if(a.length>=128){let c=mergeGeometries(a,false);if(!c)throw Error('F03C merge chunk failed');a.forEach(x=>x.dispose());let q=mergedChunks.get(mat)||[];q.push(c);mergedChunks.set(mat,q);batches.set(mat,[])}}
 function box(mat,p,w,h,d,yaw=0){if(Math.min(w,h,d)<.002)return;let g=new T.BoxGeometry(w,h,d);if(yaw)g.rotateY(yaw);g.translate(...p);if(mat.map && !mat.alphaTest){const a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<a.count;i++){let x=a.getX(i),z=a.getZ(i),y=a.getY(i);uv.setXY(i,Math.abs(n.getX(i))>.55?z/scaleVal(mat):x/scaleVal(mat),Math.abs(n.getY(i))>.55?z/scaleVal(mat):y/scaleVal(mat))}}add(mat,g);counts.boxes++}
 function scaleVal(mat){return mat.userData.tileM||2}
 function pipe(mat,a,b,r=.04,n=7){let A=V(a),B=V(b),D=B.clone().sub(A),g=new T.CylinderGeometry(r*.65,r,D.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,D.normalize()));g.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(mat,g)}
 function panel(mat,a,b,low,high,depth=0,normal=null){let A=P(...a,low),B=P(...b,low),C=P(...a,high),D=P(...b,high);if(normal){for(let v of [A,B,C,D])v.addScaledVector(normal,depth)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([A,B,C,B,D,C].flatMap(p=>p.toArray()),3));let w=A.distanceTo(B),s=mat.userData.tileM||2;g.setAttribute('uv',new T.Float32BufferAttribute([0,low/s,w/s,low/s,0,high/s,w/s,low/s,w/s,high/s,0,high/s],2));g.computeVertexNormals();add(mat,g);counts.panels++}
 function finish(){for(let [mat,gs] of batches){let chunks=mergedChunks.get(mat)||[];if(gs.length){let c=mergeGeometries(gs,false);if(!c)throw Error('F03C merge final chunk failed');gs.forEach(x=>x.dispose());chunks.push(c)}if(!chunks.length)continue;let g=mergeGeometries(chunks,false);if(!g)throw Error('F03C merge failed');let o=new T.Mesh(g,mat);o.receiveShadow=true;o.castShadow=!mat.userData.ground;group.add(o);chunks.forEach(g=>g.dispose());}return counts}
 return {add,box,pipe,panel,finish,counts}
}
function groundGeometry(poly,y,scale=3){let ext=poly[0].slice(0,-1).map(p=>new T.Vector2(...p)),holes=poly.slice(1).map(r=>r.slice(0,-1).map(p=>new T.Vector2(...p))),p=[...ext,...holes.flat()],idx=T.ShapeUtils.triangulateShape(ext,holes),G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(q=>toWorld(q.x,q.y,y)),3));G.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(q=>[q.x/scale,q.y/scale]),2));G.setIndex(idx.flat());G.computeVertexNormals();return G}
async function materials(base){
 const l=new T.TextureLoader(),names=['granite_tile_04_neutral.webp','granite_tile_04_normal.webp','granite_tile_04_roughness.webp','sandstone_blocks_04_neutral.webp','sandstone_blocks_04_normal.webp','sandstone_blocks_04_roughness.webp','clean_asphalt_color.webp','clean_asphalt_normal.webp','clean_asphalt_roughness.webp','street-bark-Diffuse.webp','street-bark-nor_gl.webp','street-bark-Rough.webp','street-twig-0.webp','street-twig-1.webp','street-twig-2.webp'];
 const t=await Promise.all(names.map(async(n,i)=>{let x=await l.loadAsync(base+n);x.wrapS=x.wrapT=T.RepeatWrapping;x.colorSpace=[0,3,6,9,12,13,14].includes(i)?T.SRGBColorSpace:T.NoColorSpace;x.anisotropy=4;return x}));
 const tex=(color,idx,rough=.8,n=.25,tile=2)=>{let a=m(color,rough,0,{map:t[idx],normalMap:t[idx+1],normalScale:new T.Vector2(n,n),roughnessMap:t[idx+2],side:T.DoubleSide});a.userData.tileM=tile;return a};
 const land=tex(0x9a8f81,0,.92,.3,4),road=tex(0x929697,6,.57,.45,4),pave=tex(0xc4b9a7,0,.77,.45,2.4),curb=tex(0xb4b0a7,0,.87,.19,2),park=tex(0x415334,3,.99,.1,1.4);
 for(let mat of [land,road,pave,park])mat.userData.ground=true;
 const neutral=[0xd4cabb,0xb7ad9d,0xc3b7a3,0xa69b8a,0xd7d0bc,0xb6b8b2].map(c=>tex(c,3,.77,.16,2.0)),modern=[0xc0c7ca,0x939fa5,0xa8adb0].map(c=>tex(c,0,.7,.13,2.1));
 const pale=tex(0xddd0b6,3,.76,.19,1.9),ochre=tex(0xd0bb92,3,.78,.16,2),red=tex(0xa37e6e,3,.84,.21,1.4),baseStone=tex(0xafa69b,0,.81,.17,2.1),roof=tex(0x646560,0,.91,.2,3.8);
 const crownGlass=m(0x3c5960,.23,.55,{envMapIntensity:.7,emissive:0x276d7e,emissiveIntensity:.24,side:T.DoubleSide});const glassCols=[0x304550,0x42545b,0x53656e,0x2a3943,0x56635f,0x627276];
 const glass=glassCols.map(c=>m(c,.24,.50,{envMapIntensity:.85,side:T.DoubleSide}));const warm=[m(0x6f5842,.41,.13,{emissive:0xffbf79,emissiveIntensity:.75,side:T.DoubleSide}),m(0x72695b,.45,.06,{emissive:0xffe6bc,emissiveIntensity:.42,side:T.DoubleSide})];
 const metal=m(0x3e4543,.43,.65),mullion=m(0x4c575c,.33,.62),black=m(0x242b2c,.71,0,{side:T.DoubleSide}),roadmark=m(0xdad7c7,.80),bark=tex(0xa69d83,9,.87,.48,1.4),leaf=t.slice(12).map(x=>m(0xd2c7a6,.93,0,{map:x,alphaTest:.47,side:T.DoubleSide,emissive:0x303419,emissiveIntensity:.04}));roadmark.userData.ground=true;
 // Distant facade pattern only for unobserved background buildings. Vary
 // actual material tone, grid per world coordinate and floor depth by LOD.
 const far=neutral.map((mt,i)=>{let q=mt.clone(),factor={value:.5};q.userData.mode=factor;q.onBeforeCompile=sh=>{
  sh.uniforms.nightMode=factor;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWC,vWN;').replace('#include <project_vertex>','#include <project_vertex>\nvWC=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);')
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWC,vWN;uniform float nightMode;float f03rand(vec2 v){return fract(sin(dot(v,vec2(23.41,77.13)))*43758.53);}')
  .replace('#include <color_fragment>',`#include <color_fragment>
  vec3 n=abs(normalize(vWN));float h=n.x>n.z?vWC.z:vWC.x;
  vec2 grid=vec2(h/${3.05+i*.13},vWC.y/${3.4+i*.06}),f=fract(grid);
  float mask=smoothstep(.15,.19,f.x)*(1.-smoothstep(.76,.80,f.x))*smoothstep(.20,.24,f.y)*(1.-smoothstep(.78,.82,f.y))*(1.-smoothstep(.73,.95,n.y));
  float j=f03rand(floor(grid)+floor(vWC.xz/27.));vec3 t=mix(vec3(.045,.065,.075),vec3(.11,.14,.16),j);
  diffuseColor.rgb=mix(diffuseColor.rgb,t,mask*.65);`)
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(.46,.29,.12)*mask*nightMode*step(.91,j)*.40;`);};q.customProgramCacheKey=()=> 'f03c-far-'+i;return q});
 return {land,road,pave,curb,park,neutral,modern,pale,ochre,red,baseStone,roof,crownGlass,glass,warm,metal,mullion,black,roadmark,bark,leaf,far}
}
function edgeNormal(a,b,ccw){let u=P(...b,0).sub(P(...a,0)).normalize();return new T.Vector3(ccw?u.z:-u.z,0,ccw?-u.x:u.x)}
function ringArea(r){return r.slice(0,-1).reduce((a,p,i)=>a+(p[0]*r[i+1][1]-r[i+1][0]*p[1]),0)/2}
function modelBuilding(k,mat,b,baseY,mode){
 const rg=b.en,id=b.id,area=Math.abs(ringArea(rg)),ccw=ringArea(rg)>0,center=rg.slice(0,-1).reduce((s,p)=>[s[0]+p[0]/(rg.length-1),s[1]+p[1]/(rg.length-1)],[0,0]),rand=rng(Number(id)%4294967295),specific=H[id],mappedH=parseFloat(b.tags.height||''),mappedN=parseInt(b.tags['building:levels']||''),n=specific?.levels||(Number.isFinite(mappedN)?mappedN:Math.min(7,Math.max(3,Math.round(3+area/500+rand()*2)))),h=specific?.height||(Number.isFinite(mappedH)?mappedH:n*(3.25+rand()*.45)),classic=classicIds.has(id),modern=modernIds.has(id),isGuangming=id==='1156865543',near=isGuangming||classic||modern||(center[0]>65&&center[1]>500&&center[1]<705),height=Math.min(175,Math.max(6,h)),material=isGuangming?mat.ochre:classic?(id==='378107164'?mat.ochre:id==='178408821'?mat.red:mat.pale):modern?mat.modern[(+id)%mat.modern.length]:mat.neutral[(+id)%mat.neutral.length],farMat=mat.far[(+id)%mat.far.length],fh=height/n;
 // True footprint envelope (no axis-aligned approximating rectangle).
 k.add(mat.roof,groundGeometry([rg],baseY+height,3));
 if(!near){for(let j=0;j<rg.length-1;j++)k.panel(farMat,rg[j],rg[j+1],baseY,baseY+height);return {id,height,levels:n,style:'unobserved context',source:specific?.source||(Number.isFinite(mappedH)?'OSM height':Number.isFinite(mappedN)?'OSM levels with authored floor height':'estimated height')}}
 for(let e=0;e<rg.length-1;e++){
  let a=rg[e],b=rg[e+1],w=len(a,b),normal=edgeNormal(a,b,ccw),yaw=Math.atan2(-(P(...b,0).z-P(...a,0).z),P(...b,0).x-P(...a,0).x);if(w<2.1){k.panel(material,a,b,baseY,baseY+height);continue}
  // Backed openings at an actual wall depth, not a photograph/mask painted on solid blocks.
  const A=(f,y,depth=0)=>P(...L(a,b,f),baseY+y).addScaledVector(normal,depth).toArray();
  const B=(m,f,y,depth,W,H,D)=>k.box(m,A(f,y,depth),W,H,D,yaw);
  const W=(mm,l,r,y0,y1,depth=0)=>{if(r-l>1e-4&&y1-y0>.005)k.panel(mm,L(a,b,l),L(a,b,r),baseY+y0,baseY+y1,depth,normal)};
  let bays=Math.max(1,Math.round(w/(modern?2.45:classic?3.7:3.25))),bayW=w/bays;
  if(id==='378107164'&&w>25)bays=w>33?10:7,bayW=w/bays;
  let frac=isGuangming?.44:modern?.73:classic?.51:.59;
  k.panel(mat.black,a,b,baseY,baseY+height,-.31,normal);
  for(let f=0;f<n;f++){let low=f*fh,high=(f+1)*fh,base=f===0,wp=base&&(classic||isGuangming)?.65:frac,bot=low+(base?.08:.18)*fh,top=high-(base?.14:.24)*fh;
   let tone=(classic||isGuangming)&&f<2?mat.baseStone:material;
   W(tone,0,1,low,bot);W(tone,0,1,top,high);
   for(let j=0;j<bays;j++){
    let left=j/bays,right=(j+1)/bays,mid=(left+right)/2,di=wp/(2*bays),l=mid-di,r=mid+di,win=rand()<.10?mat.warm[(j+f)%2]:mat.glass[Math.floor(rand()*mat.glass.length)];
    W(tone,left,l,bot,top);W(tone,r,right,bot,top);
    // Offset glass and visible physical reveal side faces; material depends
    // on actual opening, not projected random dark rectangle.
    W(win,l,r,bot,top,-.245);
    let rel=classic?.075:.045;
    B(tone,l,(bot+top)/2,-.10,.08,top-bot,.28);B(tone,r,(bot+top)/2,-.10,.08,top-bot,.28);
    B(mat.mullion,mid,(bot+top)/2,-.21,.055,top-bot,.045);
    if(classic||base||isGuangming&&f<2)B(mat.mullion,mid,bot+(top-bot)*.63,-.21,bayW*wp,.055,.05);
    if(classic){B(mat.pale,mid,bot-.05,.055,bayW*wp+.25,.13,.30);B(mat.pale,mid,top+.035,.035,bayW*wp+.12,.11,.21);if(f===0&&id==='378107164'&&j%3===0){ // three prominent arched portal motifs, simplified profile
      let cy=top-.60,span=bayW*wp*.55,pts=[];for(let i=0;i<=12;i++){let t=Math.PI*i/12,p=A(mid+Math.cos(t)*span/w,cy+Math.sin(t)*.55,.18);pts.push(p)}for(let i=1;i<pts.length;i++)k.pipe(mat.pale,pts[i-1],pts[i],.105,8);
     }}
    if(modern&&f>0&&f%4===0)B(mat.mullion,mid,bot-.08,.10,bayW*.96,.14,.26);
   }
   if(classic&&(f===1||f===n-2||f===n-1)){B(mat.pale,.5,high-.12,.15,w,.23,.47);B(tone,.5,high-.28,.095,w,.11,.33)}
   if(classic&&f===0){B(mat.baseStone,.5,.18,.09,w,.25,.23);B(mat.baseStone,.5,.47,.06,w,.10,.19)}
   if(isGuangming){if(f<2||f===n-3)B(mat.pale,.5,high-.10,.11,w,.17,.34);else if(f%8===0)B(mat.baseStone,.5,high-.06,.06,w,.10,.18);}
   else if(!classic)B(tone,.5,high-.04,.035,w,.10,.16)
  }
  if(classic&&w>8){ // continuous pilaster order and classical cornice, not a survey of fine ornaments
   for(let j=1;j<bays;j++)if(j%2===0||id==='378107164')B(mat.pale,j/bays,fh*3+.4,.14,.30,fh*3.1,.35);
   B(mat.pale,.5,height-.25,.20,w,.34,.65);B(mat.baseStone,.5,height-.53,.19,w,.14,.44);
   for(let z=0;z<w;z+=.75)B(mat.pale,(z+.25)/w,height-.53,.27,.25,.19,.28);
  }
  if(isGuangming){
   for(let j=0;j<=bays;j++)B(mat.ochre,j/bays,height/2,.055,j===0||j===bays?.34:.105,height-.06,.23);
   B(mat.pale,.5,height-.20,.13,w,.39,.66);B(mat.baseStone,.5,fh*2,.11,w,.24,.50);
   // Reference photographs show a more ornamental entry on the stone base.
   // Author only a shallow arched molding, not a fictional traversable doorway.
   if(w>12){let cx=.5,cy=fh*1.12,r=Math.min(2.35,w*.18),pts=[];
    for(let i=0;i<=24;i++){let t=Math.PI*i/24;pts.push(A(cx+Math.cos(t)*r/w,cy+Math.sin(t)*r*.67,.21));}
    for(let i=1;i<pts.length;i++)k.pipe(mat.pale,pts[i-1],pts[i],.105,9);
    for(let sign of [-1,1])B(mat.pale,cx+sign*r/w,cy*.5,.23,.37,cy,.41);
   }
  }else if(modern){B(material,.5,height-.20,.09,w,.25,.30);for(let j=0;j<bays;j++)B(mat.mullion,(j+.5)/bays,height/2,.095,.07,height-.15,.19)}
 }
 if(id==='1156865543'){
  // Published contemporary image shows a layered, curved blue-green glass
  // crown with narrowing lobes; official lighting report confirms crown.
  const C=P(...center,baseY+height),radius=Math.sqrt(area)*.32;
  for(let i=0;i<5;i++){let R=radius*(1-i*.17),y=baseY+height+i*3.4,tierH=3.45;
   const G=new T.CylinderGeometry(R*.84,R,tierH,12,1,false);G.translate(C.x,y+tierH/2,C.z);k.add(mat.crownGlass,G);
   const band=new T.CylinderGeometry(R*1.04,R*1.04,.22,24);band.translate(C.x,y+.12,C.z);k.add(mat.metal,band);
   for(let j=0;j<12;j++){let t=j*Math.PI/6;k.pipe(mat.metal,[C.x+R*Math.cos(t),y+.12,C.z+R*Math.sin(t)],[C.x+R*.84*Math.cos(t),y+tierH,C.z+R*.84*Math.sin(t)],.055,7)}
  }
  k.pipe(mat.metal,[C.x,baseY+height+17,C.z],[C.x,baseY+height+19,C.z],.12,9);
 }
 return {id,height:id==='1156865543'?height+19:height,levels:n,style:isGuangming?'reference-conditioned stone grid and tiered crown':classic?'source-conditioned classical':modern?'source-conditioned commercial':'authored context bays',source:specific?.source||(Number.isFinite(mappedH)?'OSM height':Number.isFinite(mappedN)?'OSM levels with authored floor height':'estimated context height')}
}
export async function buildSouthernContextF03C(scene,{rootY=0,deckY=-.13,textureBase='./private-assets/f03-textures/',startS=270,includeExtension=true,mode='dusk'}={}){
 if(startS!==src.startS)throw Error('F03C exact source clipping starts S270; alternate trim not proven')
 const root=new T.Group();root.name='F03C south-only landward mapped context (no pedestrian collision)';scene.add(root);const mat=await materials(textureBase);
 // Existing root land plane y=-.18. Surface bands are disjoint, raised by a
 // small authored curb relief; root connector/deck and terminal are excluded.
 const ground=new T.Group(),buildings=new T.Group(),street=new T.Group();ground.name='F03C disjoint road & sidewalk context';buildings.name='F03C actual mapped contextual buildings';street.name='F03C mapped tree-row and authored street texture detail';root.add(ground,buildings,street);
 const groundKit=makeKit(ground);
 if(includeExtension)for(let poly of src.surfaces.extension)groundKit.add(mat.land,groundGeometry(poly,rootY-.18,4));
 for(let [key,mm,y,s] of [['urbanFill',mat.land,-.168,4],['road',mat.road,-.155,3.4],['sidewalk',mat.pave,-.035,2.6],['park',mat.park,-.015,2.5]])for(let poly of src.surfaces[key]){
  groundKit.add(mm,groundGeometry(poly,rootY+y,s));if(key==='sidewalk')for(let ring of poly)for(let i=1;i<ring.length;i++){let a=ring[i-1],b=ring[i];if(len(a,b)>.14)groundKit.panel(mat.curb,a,b,rootY-.155,rootY-.035)}
 }
 for(let [a,b] of src.markings){let A=P(...a,rootY-.151),B=P(...b,rootY-.151),d=B.clone().sub(A),C=A.clone().add(B).multiplyScalar(.5);groundKit.box(mat.roadmark,C.toArray(),.12,.006,d.length(),Math.atan2(d.x,d.z))}
 const groundCounts=groundKit.finish(),k=makeKit(buildings),info=src.buildings.map(b=>modelBuilding(k,mat,b,rootY-.15,mode)),buildCounts=k.finish();
 const sk=makeKit(street),rand=rng(399);
 for(let [e,s] of src.trees){let p=P(e,s,rootY-.025),h=5.1+rand()*2.9,R=2.2+rand()*1.25,az=rand()*6.28,fork=p.clone().add(new T.Vector3(.13,h*.40,-.11)).toArray();sk.pipe(mat.bark,p.toArray(),fork,.18,9);
  for(let j=0;j<5;j++){let t=az+j*2.399963,B=[p.x+Math.cos(t)*R*.35,p.y+h*.59,p.z+Math.sin(t)*R*.35],C=[p.x+Math.cos(t)*R*.82,p.y+h*(.74+rand()*.12),p.z+Math.sin(t)*R*.82];sk.pipe(mat.bark,fork,B,.075,8);sk.pipe(mat.bark,B,C,.035,7)}
  // Clustered alpha-cutout twigs: physical parallax, not detached billboard canopy.
  for(let j=0;j<115;j++){let t=rand()*6.283,z=rand()*2-1,rr=Math.sqrt(1-z*z)*Math.pow(rand(),.48)*R,siz=.75+rand()*.60,g=new T.PlaneGeometry(siz,siz);g.rotateY(rand()*6.28);g.rotateX((rand()-.5)*2.8);g.rotateZ(rand()*6.28);g.translate(p.x+rr*Math.cos(t),p.y+h*.73+z*h*.29,p.z+rr*Math.sin(t));sk.add(mat.leaf[j%3],g)}
 }
 const streetCounts=sk.finish();
 let setMode=mode=>{let f=mode==='night'?1:mode==='dusk'?.55:0;for(let m of mat.far)m.userData.mode.value=f;for(let [i,m] of mat.warm.entries())m.emissiveIntensity=f*(i?.65:1.05);for(let m of [...mat.neutral,...mat.modern,mat.pale,mat.ochre,mat.red,mat.baseStone]){m.emissive.copy(m.color);m.emissiveIntensity=f*.11;}mat.crownGlass.emissiveIntensity=f*.55;};setMode(mode);
 root.updateMatrixWorld(true);
 return {root,ground,buildings,street,source:src,buildingsInfo:info,rootExcludeIds:SOUTHERN_CONTEXT_EXCLUDE_IDS,counts:{ground:groundCounts,buildings:buildCounts,street:streetCounts},setMode,limits:src.limits};
}
