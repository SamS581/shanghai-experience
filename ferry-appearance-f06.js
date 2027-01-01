import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {canOccupy,F04} from './ferry-f04-domain.js';

// Reversible appearance of F04 passenger spaces only. No private images or
// engine-specific lightmap dependencies. Actual launch photographs guide
// material class and palette; authored microtextures, no exact finish survey.
const rand=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function texture(w,h,draw,linear=false){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
const rgb=(r,g,b)=>'rgb('+r+','+g+','+b+')';
const crop=(v,a,b)=>Math.max(a,Math.min(v,b));
function grains(seed,base,amp,w=512){
 return texture(w,w,(g,W,H)=>{
  const r=rand(seed),d=g.createImageData(W,H);
  for(let i=0;i<W*H;i++){let f=(r()+r()+r()-1.5)*amp;d.data[i*4]=crop(base[0]+f,0,255);d.data[i*4+1]=crop(base[1]+f,0,255);d.data[i*4+2]=crop(base[2]+f,0,255);d.data[i*4+3]=255;}
  g.putImageData(d,0,0);
 },true);
}
function surfaceTexture(deck){
 const W=1024,H=2048;let xHalf=5.22,zHalf=13.33;
 // Color and roughness have same native-domain UV. The actual lower stair
 // landing has broad red stripes, rest reads light gray with a coated finish.
 // Start of stripe is interpreted, not mapped directly from one photograph.
 return texture(W,H,(g,w,h)=>{
  const r=rand(deck==='lower'?716:717),img=g.createImageData(w,h);
  const benches=deck==='lower'?[-8,-5.55,-3.1,3.25,5.55,7.75]:[-5.7,-3.8,-1.7,3,5.2,6.8];
  const columns=Array.from({length:w},(_,px)=>{let x=(px+.5)/w*2*xHalf-xHalf,a=Math.abs(x),dx=Math.max(0,Math.abs(a-(deck==='lower'?4.12:3.09))-.38),wall=Math.abs(a-(deck==='lower'?4.70:3.70));return {x,a,shadow:Math.exp(-dx/.13),wall:.11*Math.exp(-wall/.105)}});
  for(let py=0;py<h;py++){
   let z=(py+.5)/h*2*zHalf-zHalf,dz=Math.min(...benches.map(q=>Math.max(0,Math.abs(z-q)-.86))),rowShadow=Math.exp(-dz/.13),rowS=Math.sin(z*3.0),rowF=.9*Math.sin(z*1.1),wallVisible=Math.abs(z)<9?1:0,redZ=deck==='lower'&&z>=7.48&&z<10.15;
   for(let px=0;px<w;px++){
    let {x,a,shadow,wall}=columns[px],red=redZ&&a>1.45&&a<3.75,b=deck==='lower'?(red?[149,32,45]:[142,148,143]):[129,139,133];
    // Bounded separable contact approximation: true fixture locations but
    // inferred diffuse shadow, not expensive per-frame or claimed ray-traced GI.
    let f=1-.25*shadow*rowShadow-wall*wallVisible;
    let fine=(r()+r()+r()-1.5)*7 + 1.5*Math.sin(x*5+rowF)*rowS;
    const i=(py*w+px)*4;for(let k=0;k<3;k++)img.data[i+k]=crop(b[k]*f+fine,0,255);img.data[i+3]=255;
   }
  }
  g.putImageData(img,0,0);
  // Tiny subdued real-world scuffs and mottling, no large decorative damage.
  const fx=x=>(x+xHalf)/(2*xHalf)*w,fz=z=>(z+zHalf)/(2*zHalf)*h;
  for(let j=0;j<1750;j++){let x=r()*2*xHalf-xHalf,z=r()*2*zHalf-zHalf,a=Math.abs(x);if(a>4.50||Math.abs(z)>10.0)continue;
   g.strokeStyle=r()<.65?'rgba(30,37,34,.055)':'rgba(220,223,210,.085)';g.lineWidth=.55+r()*.7;g.beginPath();g.moveTo(fx(x),fz(z));g.lineTo(fx(x+(r()-.5)*.045),fz(z+(r()-.5)*.13));g.stroke();}
  // Subtle smooth weld around stair patch, not an abrupt black edge.
  if(deck==='lower'){g.strokeStyle='rgba(100,115,107,.26)';g.lineWidth=.70;for(let z of [7.48,10.15]){g.beginPath();g.moveTo(fx(-3.75),fz(z));g.lineTo(fx(3.75),fz(z));g.stroke()}}
 },false);
}
function upholsteryTexture(){
 const r=rand(1702);
 return texture(512,512,(g,w,h)=>{
  const img=g.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let n=(r()+r()+r()-1.5)*6,roll=.9*Math.sin(x*.042+Math.sin(y*.025)) +.6*Math.sin(y*.035);
   let i=(y*w+x)*4;img.data[i]=crop(193+n+roll,0,255);img.data[i+1]=crop(105+n+roll,0,255);img.data[i+2]=crop(65+n+roll,0,255);img.data[i+3]=255;
  }
  g.putImageData(img,0,0);
  for(let j=0;j<20000;j++){let f=r();g.fillStyle=f<.5?'rgba(44,23,16,.035)':'rgba(255,230,200,.05)';g.fillRect(r()*w,r()*h,.55+r()*.35,.7+r()*.4);}
 });
}
function displayAtlas(){
 // Own typography and diagrams; user brief is informational, not verbatim
 // reproduction of the display or third party historical photographs.
 return texture(512,1024,(g,w,h)=>{
  g.fillStyle='#f0e9d8';g.fillRect(0,0,w,h);g.fillStyle='#a42632';g.fillRect(0,0,w,160);g.fillStyle='#fff4e3';g.font='600 59px "Noto Sans CJK SC",sans-serif';g.textAlign='center';g.fillText('百年轮渡',256,80);g.font='600 22px sans-serif';g.fillText('SHANGHAI FERRIES',256,120);
  g.fillStyle='#6b514b';g.font='600 29px "Noto Sans CJK SC",sans-serif';g.fillText('过江 · 城市 · 记忆',256,216);
  g.fillStyle='#b59470';g.fillRect(30,239,452,2);
  // Original schematic of the two banks, river, crossing and ticket icon.
  g.fillStyle='#d5dad3';g.fillRect(32,272,448,254);g.strokeStyle='#7fa6b0';g.lineWidth=86;g.beginPath();g.moveTo(163,272);g.bezierCurveTo(64,352,368,389,257,526);g.stroke();
  g.strokeStyle='#e7e1d3';g.lineWidth=4;for(let i=0;i<8;i++){g.beginPath();g.moveTo(32,290+i*29);g.lineTo(480,307+i*27);g.stroke()}
  g.strokeStyle='#af3536';g.lineWidth=7;g.beginPath();g.moveTo(128,365);g.lineTo(374,427);g.stroke();for(let x of [[128,365],[374,427]]){g.fillStyle='#a42632';g.beginPath();g.arc(...x,11,0,Math.PI*2);g.fill();}
  g.fillStyle='#595855';g.font='25px "Noto Sans CJK SC",sans-serif';g.textAlign='left';g.fillText('浦西',58,350);g.fillText('浦东',368,475);
  const labels=[['轮渡票','FERRY TICKET'],['过江筹码','PASSENGER TOKEN'],['公共交通','PUBLIC TRANSPORT']];
  for(let i=0;i<3;i++){let y=566+i*123;g.fillStyle='#ae343e';g.fillRect(32,y,105,73);g.strokeStyle='#e9cfab';g.lineWidth=3;g.strokeRect(43,y+13,83,48);g.fillStyle='#572d2d';g.font='bold 30px "Noto Sans CJK SC",sans-serif';g.fillText(labels[i][0],160,y+33);g.fillStyle='#777568';g.font='21px sans-serif';g.fillText(labels[i][1],160,y+62);g.fillStyle='#bba78d';g.fillRect(32,y+90,447,1);}
  g.fillStyle='#aa3037';g.fillRect(0,h-51,w,51);g.fillStyle='#fff';g.font='20px sans-serif';g.textAlign='center';g.fillText('Huangpu River • Shanghai',256,h-19);
 });
}
function pmat(color,roughness,metalness=0,more={}){return new T.MeshPhysicalMaterial({color,roughness,metalness,...more})}
function mapPositions(mesh,fn){
 const geo=mesh.geometry.clone(),p=geo.attributes.position,uv=geo.attributes.uv||new T.Float32BufferAttribute(p.count*2,2);
 for(let i=0;i<p.count;i++){let v=fn(p.getX(i),p.getY(i),p.getZ(i));uv.setXY(i,v[0],v[1])}geo.setAttribute('uv',uv);mesh.geometry=geo;
}
function colorGeometry(mesh,fn){
 const g=mesh.geometry.clone(),p=g.attributes.position;const col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){let c=fn(p.getX(i),p.getY(i),p.getZ(i));col.set(c,i*3);}
 g.setAttribute('color',new T.BufferAttribute(col,3));mesh.geometry=g;
}
function cloneWithVertex(mesh,fn,mat){
 mesh.material=mat||mesh.material.clone();mesh.material.vertexColors=true;colorGeometry(mesh,fn);
}
// On the same returned F04 vessel, create a strictly optional material pass.
// Existing mesh positions/index/normal transforms and collision masks are untouched.
export function applyF06Appearance(base){
 const vessel=base?.vessel;if(!vessel||vessel.userData.f06)throw Error('fresh F04 passenger vessel required');
 const stats={materials:0,dimmedLightSources:0,physicalDownlights:0,appearanceMeshes:0};vessel.userData.f06={version:'F06',source:'F04 original geometry and F05 routes unchanged',stats};
 // Exact pre-existing array identity audit. Cloned UV/color attributes are
 // permitted; native position, normal, index and transforms must remain
 // byte-for-byte identical. Existing visible lamp trim also remains geometry.
 const native=[];
 vessel.traverse(o=>{if(o.isMesh){let g=o.geometry;native.push({o,
  position:g.attributes.position?.array,normal:g.attributes.normal?.array,index:g.index?.array,
  transform:[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()]});}});
 const same=(a,b)=>a===b||!!(a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i])));

 const micro=grains(21,[137,137,137],32),vinyl=upholsteryTexture(),floorLow=surfaceTexture('lower'),floorUpper=surfaceTexture('upper'),wallMicro=grains(78,[150,150,150],7);
 const floorMicro=micro.clone();floorMicro.repeat.set(28,66);floorMicro.needsUpdate=true;
 const white=pmat(0xe4e6df,.38,.015,{clearcoat:.22,clearcoatRoughness:.44,bumpMap:wallMicro,bumpScale:.0012,envMapIntensity:.8});
 const roof=pmat(0xe1e3de,.40,.02,{clearcoat:.17,clearcoatRoughness:.50,bumpMap:wallMicro,bumpScale:.0009,envMapIntensity:.72});
 const soft=pmat(0xffffff,.52,.0,{map:vinyl,bumpMap:micro,bumpScale:.0011,clearcoat:.09,clearcoatRoughness:.40,envMapIntensity:.77});
 const baseFloor=pmat(0xffffff,.55,.0,{map:floorLow,bumpMap:floorMicro,bumpScale:.0018,clearcoat:.17,clearcoatRoughness:.66});
 const upperFloor=pmat(0xffffff,.57,.0,{map:floorUpper,bumpMap:floorMicro,bumpScale:.0018,clearcoat:.09,clearcoatRoughness:.62});
 const greyStep=pmat(0x89938c,.56,.035,{bumpMap:micro,bumpScale:.0008,clearcoat:.13,clearcoatRoughness:.55});
 const red=new T.Color(0xb72d37),neutral=new T.Color(0xe4e6df),grey=new T.Color(0x929f98);
 const c1=new T.Color(0x303936),c2=new T.Color(0xabb3af);
 const atlas=displayAtlas(),display=pmat(0xffffff,.55,.03,{map:atlas,clearcoat:.18,clearcoatRoughness:.29});
 const UVfloor=(x,y,z)=>[(x+5.22)/10.44,1-(z+13.33)/26.66];
 let replaced=[];
 vessel.traverse(o=>{
  if(o.isPointLight){
   // original near-ceiling point sources illuminate their own sheet and cause
   // ugly specular starbursts. Replace with bounded downward practicals.
   o.visible=false;stats.dimmedLightSources++;return;
  }
  if(!o.isMesh||Array.isArray(o.material))return;
  let m=o.material,n=m.name,geo=o.geometry;
  if(o.name==='F04 lower native floor'){
   o.material=baseFloor;mapPositions(o,UVfloor);replaced.push(o);return;
  }
  if(o.name.startsWith('F04 stair tread')){o.material=greyStep;replaced.push(o);return;}
  if(n==='F04 cabin'){
   // Merged upper cabin floor surface; original lower floor separately handled.
   o.material=upperFloor;mapPositions(o,UVfloor);replaced.push(o);return;
  }
  if(n==='F04 white'){
   // Genuine visual depth: use near-neutral satin paint, slightly darker
   // contact at wall toe; original cabin and hull shape preserved.
   const m=white.clone();cloneWithVertex(o,(x,y,z)=>{
    let f=(y> -2.72&&y< -2.42? .75+.25*Math.min(1,(y+2.72)/.25):1);
    if(y>=0&&y<.40&&Math.abs(x)>2.70&&Math.abs(x)<3.51&&Math.abs(z)<7.4)f*=.79+.21*Math.min(1,y/.27);
    // pale shadow in recess, physically bounded near lower seating and sill.
    return [f,f,f];
   },m);replaced.push(o);return;
  }
  if(n==='F04 roof'){o.material=roof;replaced.push(o);return;}
  if(n==='F04 seat'){
   // Actual continuous orange marine upholstery; slight edge shading.
   const m=soft.clone();cloneWithVertex(o,(x,y,z)=>{
    const y0=y< -1.3?-2.72:0,a=y-y0;let f=.87+.13*crop((a-.39)/.17,0,1);
    // preserve signature orange on upper and lower F04 seat geometry.
    return [f,f,f];
   },m);replaced.push(o);return;
  }
  if(n==='F04 seatEdge'){o.material=pmat(0x95512e,.59,.0,{bumpMap:micro,bumpScale:.0006});replaced.push(o);return;}
  if(n==='F04 steel'){o.material=pmat(0xc0c6c2,.34,.8,{roughnessMap:wallMicro,envMapIntensity:.75});replaced.push(o);return;}
  if(n==='F04 trim'){
   // Lower museum side frames are red lacquered metal. Restrict exact
   // existing display support rectangle volume; other seals retain charcoal.
   let m=pmat(0xffffff,.45,.12,{clearcoat:.21,clearcoatRoughness:.45});
   cloneWithVertex(o,(x,y,z)=>{
    let inDisplay=Math.abs(Math.abs(x)-3.49)<.07&&y>=-2.74&&y<-1.11&&[-6.7,-4.25,3.8,6.6].some(v=>Math.abs(z-v)<.31);
    let c=inDisplay?red:c1;return [c.r,c.g,c.b];
   },m);replaced.push(o);return;
  }
  if(n==='F04 glass'||n==='F04 skyGlass'){
   // Transparent native view remains full 3D. Fresnel specular on thin clear
   // pane; slight cool tinted glass, no opaque fake photography.
   o.material=pmat(n==='F04 glass'?0x9eb7b6:0xbad1d2,.10,.03,{transparent:true,opacity:n==='F04 glass'?.19:.075,depthWrite:false,side:T.DoubleSide,clearcoat:.76,clearcoatRoughness:.10,envMapIntensity:.55});replaced.push(o);return;
  }
  if(n==='F04 light'){
   // Broad light bars are now subdued seam trims; original shapes untouched.
   o.material=pmat(0xf6f2e7,.57,0,{emissive:0xfff0d7,emissiveIntensity:.065,envMapIntensity:.25});replaced.push(o);return;
  }
  if(n==='F04 deck'){
   // Existing timber deck on outside retains source-based slat rhythm. Cut
   // overly-strong bump and use a satin non-glossy weathered finish.
   let m=o.material.clone();m.roughness=.76;m.bumpScale=.0032;m.envMapIntensity=.73;o.material=m;replaced.push(o);return;
  }
  // Existing lower display faces: identify only original F04 history geometry.
  if(m.map&&n===''&&geo){geo.computeBoundingBox();let b=geo.boundingBox;if(b.min.y< -1.5&&b.max.y< -1.15&&b.min.y> -2.3&&Math.abs(b.max.x-3.44)<.10){o.material=display;replaced.push(o);}}
 });
 stats.materials=replaced.length;
 const detail=new T.Group();detail.name='F06 passenger appearance (no navigation mesh changes)';
 const pbr={
  seam:pmat(0x9eaaa5,.62,.03),
  chrome:pmat(0xb0b9b6,.34,.68,{envMapIntensity:.65}),
  trim:pmat(0xe5e8e1,.58,.02),
  lens:pmat(0xf2eee6,.55,0,{emissive:0xfff0db,emissiveIntensity:.55,envMapIntensity:.35}),
  red:pmat(0xb52c3b,.39,.09,{clearcoat:.30,clearcoatRoughness:.38}),
  cushionSeam:pmat(0xa65230,.58,.01),
  warmSill:pmat(0xaf6b50,.52,.015,{clearcoat:.25,clearcoatRoughness:.46}),
  greyInset:pmat(0xb6bfb8,.37,.11),
  ceiling:pmat(0xe4e5e0,.39,.015,{clearcoat:.22,clearcoatRoughness:.44,emissive:0xd9d7c9,emissiveIntensity:.065,envMapIntensity:.72})
 };
 function box(m,x,y,z,w,h,d,r=0){let mesh=new T.Mesh(r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.45,h*.45,d*.45)):new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);detail.add(mesh);mesh.receiveShadow=true;return mesh;}
 function disk(m,x,y,z,r,h){let mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,24),m);mesh.position.set(x,y,z);detail.add(mesh);return mesh;}
 // Source lower ceiling is longitudinal lightly slotted painted panels.
 // A thin cosmetic lining covers unrealistic 5cm transverse gaps in the
 // original soffit while preserving all F04 surfaces and exact stair aperture.
 // The mild emissive bias represents local indirect illumination only.
 // This is authored interior finish, not a measured engineering structure.
 function ceilingRun(x0,x1,z0,z1){
  let n=Math.ceil((x1-x0)/.68),w=(x1-x0)/n;
  for(let i=0;i<n;i++)box(pbr.ceiling,x0+(i+.5)*w,-.170,(z0+z1)/2,w-.004,.013,z1-z0,.002);
 }
 ceilingRun(-4.67,4.67,-10.07,7.10);
 ceilingRun(-4.67,-1.70,7.10,9.96);
 ceilingRun(-.04,4.67,7.10,9.96);
 // Flush round low-energy ceiling lights, satin bezel and warm-neutral lens.
 // Lights illuminate down, not the ceiling itself. Scope is inferred spacing.
 for(let level of ['lower','upper']){
  let y=level==='lower'?-.185:2.616,xs=level==='lower'?[-2.65,0,2.65]:[-3.14,3.14];
  for(let x of xs)for(let z of [-6.4,-3.2,0,3.2,6.4]){
   disk(pbr.chrome,x,y+.002,z,.104,.015);disk(pbr.lens,x,y-.008,z,.083,.009);stats.physicalDownlights++;
  }
  // Four wide down-facing lights per lower cabin and four upper. Position
  // near real visible fixture, bounded radius, no unshadowed ceiling flare.
  for(let z of [-5.5,-1.8,2.0,5.7]){
   const l=new T.SpotLight(0xffeddb,level==='lower'?19:14,5.6,Math.PI*.40,.90,2);
   l.position.set(0,y-.045,z);l.target.position.set(0,y-2.3,z);l.castShadow=false;detail.add(l,l.target);
  }
 }
 // Small white window sills with terracotta arm/sill lining, as visible in
 // source upper seating reference. Existing blocked seating zone only.
 for(let side of [-1,1])for(let z of [-5.7,-3.8,-1.7,3.0,5.2,6.8]){
  let len=z===6.8?1.10:1.60;
  box(pbr.warmSill,side*3.44,.825,z,.13,.029,len-.15,.012);
  // visible stitch seam, original continuous cushion bounds.
  box(pbr.cushionSeam,side*(3.09-.31),.512,z,.012,.014,len-.16,.005);
  box(pbr.cushionSeam,side*(3.09+.18),1.028,z,.014,.012,len-.15,.005);
  // Recessed white seat-end trim and small two-port USB panel.
  box(pbr.greyInset,side*(3.09-.366),.31,z+.48,.010,.064,.13,.009);
  for(let i=0;i<2;i++)box(pbr.seam,side*(3.09-.373),.317,z+.453+i*.043,.008,.018,.026,.004);
 }
 // Soft continuous armchair upholstery visible in actual photos. Add a
 // narrow curved seat/back transition fillet within the existing F04 seat
 // volume, never touching the aisle/collision boundary. This eliminates the
 // visibly detached cushion junction without replacing native bench solids.
 const filletMat=soft.clone();filletMat.side=T.DoubleSide;
 function cushionFillet(side,x,y,z,len){
  const pos=[],uv=[],R=.12,back=x+Math.sign(x)*.1775,cx=back-side*R,cy=y+.56+R;
  const point=(a,b)=>[cx+side*R*Math.sin(a),cy-R*Math.cos(a),z+(b-.5)*(len-.16)];
  for(let i=0;i<12;i++){
   let a=i/12*Math.PI*.5,b=(i+1)/12*Math.PI*.5;
   let p=point(a,0),q=point(b,0),r=point(b,1),t=point(a,1);
   if(side>0)pos.push(...p,...q,...r,...p,...r,...t);else pos.push(...p,...r,...q,...p,...t,...r);
   // texture grain aligned along physical cushion length
   let f=i/12,g=(i+1)/12;
   if(side>0)uv.push(f,0,g,0,g,1,f,0,g,1,f,1);else uv.push(f,0,g,1,g,0,f,0,f,1,g,1);
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  // Thin band is seen from seat interior only. Existing surfaces remain.
  let m=new T.Mesh(g,filletMat);detail.add(m);m.receiveShadow=true;
 }
 for(let side of [-1,1]){
  for(let z of [-5.7,-3.8,-1.7,3.0,5.2,6.8])cushionFillet(side,side*3.09,0,z,z===6.8?1.10:1.60);
  for(let z of [-8,-5.55,-3.1,3.25,5.55])cushionFillet(side,side*4.12,-2.72,z,1.67);
 }
 // Add broad glossy red metal rails on the existing museum panel supports,
 // explicitly within pre-existing lower collision-excluded furniture strip.
 // No independent central case, as placement would require new route proof.
 for(let side of [-1,1])for(let z of [-6.7,-4.25,3.8,6.6]){
  for(let dz of [-.30,.30])box(pbr.red,side*3.49,-1.95,z+dz,.09,1.52,.045,.009);
  for(let y of [-2.64,-2.14,-1.45])box(pbr.red,side*3.45,y,z,.05,.052,.65,.012);
  box(pbr.greyInset,side*3.44,-2.37,z,.035,.23,.49,.014);
 }
 // Add physical ceiling ventilation cassette trim in lower cabin. It stays
 // flush overhead and has modeled dark intake slots, source-backed fixture class.
 for(let z of [-6.4,.15,6.4]){
  box(pbr.trim,0,-.183,z,.78,.035,.78,.045);
  box(pbr.greyInset,0,-.205,z,.58,.015,.58,.027);
  for(let j=0;j<9;j++)box(pbr.seam,-.24+j*.06,-.216,z,.012,.008,.46,.005);
 }
 stats.appearanceMeshes=detail.children.filter(o=>o.isMesh).length;
 // Batch detail geometry by material for web-friendly single static transforms.
 const batches=new Map();for(let o of [...detail.children])if(o.isMesh){o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(g);detail.remove(o);o.geometry.dispose();}
 for(let [m,gs] of batches){let g=mergeGeometries(gs,false),mesh=new T.Mesh(g,m);mesh.name='F06 '+m.uuid;mesh.receiveShadow=true;detail.add(mesh);for(let gg of gs)gg.dispose();}
 vessel.add(detail);
 stats.originalGeometry={meshes:native.length,positionNormalIndexAndTransformPreserved:0,failures:[]};
 for(let a of native){let o=a.o,g=o.geometry;if(same(a.position,g.attributes.position?.array)&&same(a.normal,g.attributes.normal?.array)&&same(a.index,g.index?.array)&&same(a.transform,[...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()]))stats.originalGeometry.positionNormalIndexAndTransformPreserved++;else stats.originalGeometry.failures.push(o.name);}
 // Every new detail vertex within standing body height must belong to the
 // pre-existing blocked furniture strip. This is a conservative vertex
 // audit complementary to native floor/seam and swept route checks.
 stats.detailEnvelope={samples:0,standingHeightSamples:0,unblocked:0,examples:[]};
 for(let o of detail.children)if(o.isMesh){let p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),level=y<-.05?'lower':'upper',floor=level==='lower'?F04.lowerY:0;stats.detailEnvelope.samples++;
   if(y-floor>=.02&&y-floor<=1.75){stats.detailEnvelope.standingHeightSamples++;
    if(canOccupy(level,x,z,0)){stats.detailEnvelope.unblocked++;if(stats.detailEnvelope.examples.length<12)stats.detailEnvelope.examples.push({level,x,y,z});}
   }
  }
 }
 if(stats.originalGeometry.failures.length||stats.detailEnvelope.unblocked)throw new Error('F06 native/detail scope gate failed: '+JSON.stringify(stats));
 return {base,vessel,detail,stats};
}
