/** Exact mapped middle Nanjing sightline extension, independently observed facade morphology.
 * No photograph pixels, no added walk domain, no claims of surveyed heights or current tenant signage.
 */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toWorld, fromWorld } from './bund-frame.js';
import plan from './reference/nanjing-inland-context-v1.json' with {type:'json'};

const P=(e,s,h=0)=>new T.Vector3(...toWorld(e,s,h));
const V=(x,y,z)=>new T.Vector3(x,y,z);
const hash=(n)=>{let x=(n^0x45d9f3b)>>>0;x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296};
const area=(r)=>r.reduce((n,a,i)=>{const b=r[(i+1)%r.length];return n+a[0]*b[1]-b[0]*a[1]},0)/2;
const length=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const materialsKey=(m)=>m.name;
// Exact source texture bytes are recovered from earlier verified private source archives;
// these are material scans, not building photographs.
function texturesFrom(loader,paths,noTexture=false){
 const maps={}; if(noTexture)return maps;
 for(const [k,path] of Object.entries(paths)){
  const t=loader.load(path);t.colorSpace=k.endsWith('color')?T.SRGBColorSpace:T.NoColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;maps[k]=t;
 }
 return maps;
}
function makeMaterials(maps){
 const materials={},setMode=[];
 const add=(name,opts)=>{const m=new T.MeshStandardMaterial(opts);m.name='Nanjing inland '+name;materials[name]=m;return m;};
 const mineral=(name,color)=>{let m=add(name,{color,roughness:.80,map:maps.stonecolor??null,normalMap:maps.stonenormal??null,roughnessMap:maps.stonerough??null});m.normalScale.set(.40,.40);return m;};
 mineral('stone',0xd1ceca);mineral('trim',0xebe4d9);mineral('darkstone',0x98989a);mineral('modern',0xd9d3c7);
 const brick=(name,color,pale)=>{let m=add(name,{color,roughness:.82,map:maps[pale?'palecolor':'redcolor']??null,normalMap:maps[pale?'palenormal':'rednormal']??null,roughnessMap:maps[pale?'palerough':'redrough']??null});m.normalScale.set(.62,.62);return m;};
 brick('greybrick',0x727b84,true);brick('redbrick',0xb7a4a0,false);
 add('roof',{color:0x544d4d,roughness:.92});add('tile',{color:0x725046,roughness:.80});
 add('metal',{color:0x4c4947,metalness:.50,roughness:.36});add('darkframe',{color:0x262525,roughness:.44,metalness:.18});
 add('glass',{color:0x42565f,roughness:.24,metalness:.15,emissive:0x111823,emissiveIntensity:.08});
 add('glassblue',{color:0x354956,roughness:.30,metalness:.12,emissive:0x141d2a,emissiveIntensity:.14});
 let warm=add('warmglass',{color:0x8e7d60,roughness:.25,metalness:.12,emissive:0xe9b061,emissiveIntensity:.35});
 let store=add('shopglass',{color:0x534b40,roughness:.23,metalness:.06,emissive:0xcfa26d,emissiveIntensity:.30});
 add('storeframe',{color:0x674c35,roughness:.48,metalness:.35});
 let soffit=add('soffit',{color:0x998d78,roughness:.65,emissive:0xd9a66b,emissiveIntensity:.12});
 let strip=add('strip',{color:0x978361,roughness:.7,emissive:0xffc880,emissiveIntensity:.12});
 // Bounded facade wash: additive broad falloff on outward stone/brick normals.
 // This is authored architectural look-development at 200+ m, not photometry.
 const wash={value:.42};
 for(const name of ['stone','trim','darkstone','greybrick','redbrick','modern']){
  const m=materials[name],weights=name==='trim'?.90:name==='stone'?.58:name==='darkstone'?.36:name==='modern'?.20:.45;
  m.onBeforeCompile=sh=>{
   sh.uniforms.inlandWash=wash;
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 inlWorld; varying vec3 inlN;').replace('#include <project_vertex>','#include <project_vertex>\ninlWorld=(modelMatrix*vec4(transformed,1.)).xyz;inlN=normalize(mat3(modelMatrix)*normal);');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 inlWorld; varying vec3 inlN; uniform float inlandWash;')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float v=max(0.,1.-abs(inlN.y)); float lower=exp(-max(0.,inlWorld.y-1.6)/8.5);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.75,.48)*inlandWash*v*(.16+.42*lower)*${weights.toFixed(2)};`);
  };
  m.customProgramCacheKey=()=> 'inland-v1-material-'+name;
 }
 return {materials,setMode(mode){const a=mode==='day'?0:mode==='night'?1:.61;wash.value=a;warm.emissiveIntensity=.08+.72*a;store.emissiveIntensity=.08+1.00*a;soffit.emissiveIntensity=.07+.30*a;strip.emissiveIntensity=.05+.70*a;}};
}

function buildFactory(mats){
 const buckets=new Map(),stats={archOpenings:0,rectOpenings:0,storeOpenings:0,columns:0,dormers:0,balconies:0};
 function add(m,g){
  let x=buckets.get(m)||[];let c=g.index?g.toNonIndexed():g;
  if(!c.attributes.uv){const u=new Float32Array(c.attributes.position.count*2);c.setAttribute('uv',new T.BufferAttribute(u,2));}
  if(!c.attributes.normal)c.computeVertexNormals();
  // Retain only exact final attribute arrays, not thousands of temporary geometry wrappers.
  x.push([c.attributes.position.array,c.attributes.normal.array,c.attributes.uv.array]);buckets.set(m,x);
  if(c!==g)g.dispose();c.dispose();
 }
 const mesh=(m,points,indices,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.toArray()),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2));g.setIndex(indices);g.computeVertexNormals();add(m,g);};
 // Edge frame local X along actual façade, Y up, Z points into mapped footprint.
 function faceFrame(r,i,y){
  const a=r[i],b=r[(i+1)%r.length],l=length(a,b),u=P(...b).sub(P(...a)).normalize();
  const inward=V(-u.z,0,u.x).multiplyScalar(area(r)>0?1:-1);
  // EN to world is 180-degree rotation, signed area preserved. For positive
  // winding internal side is left in EN; transformed world XZ left (-z,+x).
  const o=P(...a,y);
  return {a,b,l,u,inward,o,at(x,y,z){return o.clone().addScaledVector(u,x).add(V(0,y,0)).addScaledVector(inward,z);}};
 }
 function scale(m){return m===mats.greybrick||m===mats.redbrick?[.87,1.44]:[2,2];}
 function quad(m,f,x0,y0,x1,y1,z=0){
  if(x1-x0<1e-5||y1-y0<1e-5)return;
  const [sx,sy]=scale(m);
  const pts=[f.at(x0,y0,z),f.at(x1,y0,z),f.at(x1,y1,z),f.at(x0,y1,z)];
  let ix=[0,1,2,0,2,3],n=pts[1].clone().sub(pts[0]).cross(pts[2].clone().sub(pts[0]));
  if(n.dot(f.inward)>0)ix=[0,2,1,0,3,2];
  mesh(m,pts,ix,[[x0/sx,y0/sy],[x1/sx,y0/sy],[x1/sx,y1/sy],[x0/sx,y1/sy]]);
 }
 function box(m,f,x,y,z,w,h,d){
  if(Math.min(w,h,d)<1e-5)return;
  const geo=new T.BoxGeometry(w,h,d),basis=new T.Matrix4().makeBasis(f.u,V(0,1,0),f.inward);
  const uv=geo.attributes.uv,normal=geo.attributes.normal,[sx,sy]=scale(m);
  for(let i=0;i<uv.count;i++){const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i));uv.setXY(i,uv.getX(i)*(nx>.9?d:w)/sx,uv.getY(i)*(ny>.9?d:h)/sy);}
  geo.applyMatrix4(basis);if(basis.determinant()<0){const ix=geo.index.array;for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];}geo.translate(...f.at(x,y,z).toArray());add(m,geo);
 }
 function shellSegment(m,f,pts,z=0){
  if(pts.length<3)return;const [sx,sy]=scale(m),v=pts.map(p=>new T.Vector2(...p));let tri=T.ShapeUtils.triangulateShape(v,[]).flat();if(!tri.length)return;
  const pp=pts.map(p=>f.at(p[0],p[1],z));let aa=pp[tri[1]].clone().sub(pp[tri[0]]).cross(pp[tri[2]].clone().sub(pp[tri[0]]));
  if(aa.dot(f.inward)>0)for(let i=0;i<tri.length;i+=3)[tri[i+1],tri[i+2]]=[tri[i+2],tri[i+1]];
  mesh(m,pp,tri,pts.map(p=>[p[0]/sx,p[1]/sy]));
 }
 function arch(m,f,c,base,top,w,z=0){
  const r=w*.5,h=Math.min(r,(top-base)*.46),spring=top-h;
  const points=[[c-r,base],[c+r,base],[c+r,spring]];
  for(let i=1;i<=12;i++){let t=Math.PI*i/12;points.push([c+r*Math.cos(t),spring+h*Math.sin(t)]);}
  shellSegment(m,f,points,z);
  return {r,h,spring,pts:points};
 }
 function archTrim(m,f,c,spring,r,h,thick=.16){
  for(let i=0;i<12;i++){
   let a=Math.PI*i/12,b=Math.PI*(i+1)/12;
   shellSegment(m,f,[[c+r*Math.cos(a),spring+h*Math.sin(a)],[c+r*Math.cos(b),spring+h*Math.sin(b)],[c+(r+thick)*Math.cos(b),spring+(h+thick)*Math.sin(b)],[c+(r+thick)*Math.cos(a),spring+(h+thick)*Math.sin(a)]],-.10);
  }
  box(m,f,c,spring+h+.07,-.13,.22,.28,.22);
 }
 // Complete bay surface around a real hole, backing glass is behind the front plane.
 function bay(f,x0,x1,y0,y1,{wall,trim,width,base,top,kind='rect',glass,frame=mats.darkframe,store=false,sill=true,header=true}){
  let c=(x0+x1)/2,w=Math.min(width,(x1-x0)-.14),xL=c-w/2,xR=c+w/2;
  if(w<=.14){quad(wall,f,x0,y0,x1,y1);return;}
  quad(wall,f,x0,y0,xL,y1);quad(wall,f,xR,y0,x1,y1);quad(wall,f,xL,y0,xR,base);
  const inset=store?.36:.28;
  if(kind==='arch'){
   const {r,h,spring,pts}=arch(glass,f,c,base,top,w,inset);
   // Exact arch aperture: fan-shaped wall segments ABOVE the arch, no opaque fill over glass.
   for(let i=0;i<12;i++){
    let aa=Math.PI*i/12,bb=Math.PI*(i+1)/12,xA=c+r*Math.cos(aa),xB=c+r*Math.cos(bb),aY=spring+h*Math.sin(aa),bY=spring+h*Math.sin(bb);
    shellSegment(wall,f,[[xA,aY],[xB,bY],[xB,y1],[xA,y1]],0);
   }
   if(header)archTrim(trim,f,c,spring,r,h,.15);
   box(frame,f,c,spring,inset-.025,w,.075,.075);
   stats.archOpenings++;
  }else{
   quad(wall,f,xL,top,xR,y1);quad(glass,f,xL,base,xR,top,inset);
   if(header)box(trim,f,c,top+.055,-.055,w+.20,.13,.20);
   stats.rectOpenings++;
  }
  // Real reveal geometry from outer slab edge to inset plane, frames/cross-mullions.
  for(const xx of [xL,xR]){
   box(wall,f,xx+(xx===xL?-.035:.035),(base+top)/2,inset/2,.07,top-base,inset);
   box(frame,f,xx+(xx===xL?.035:-.035),(base+top)/2,inset-.035,.065,top-base,.06);
  }
  box(frame,f,c,base+.035,inset-.035,w,.07,.07);
  box(frame,f,c,(base+top)/2,inset-.04,.075,top-base,.07);
  if(!store)box(frame,f,c,base+(top-base)*.56,inset-.04,w,.065,.07);
  if(sill)box(trim,f,c,base-.045,-.06,w+.25,.13,.28);
  if(store){stats.storeOpenings++;box(frame,f,c,base+(top-base)*.78,inset-.04,w,.09,.07);}
 }
 function bands(f,ys,m=mats.trim){
  for(const y of ys){box(m,f,f.l/2,y,-.065,f.l,.12,.19);box(m,f,f.l/2,y-.10,-.035,f.l,.08,.13);}
 }
 function roof(r,y,m){
  const v=r.map(p=>new T.Vector2(p[0],p[1])),tri=T.ShapeUtils.triangulateShape(v,[]).flat();
  if(!tri.length)return;
  const pp=r.map(p=>P(...p,y));const nn=pp[tri[1]].clone().sub(pp[tri[0]]).cross(pp[tri[2]].clone().sub(pp[tri[0]]));
  if(nn.y<0)for(let i=0;i<tri.length;i+=3)[tri[i+1],tri[i+2]]=[tri[i+2],tri[i+1]];
  mesh(m,pp,tri,r.map(p=>[p[0]/4,p[1]/4]));
 }
 function pilaster(f,x,y0,y1,w=.46,m=mats.trim){
  box(m,f,x,(y0+y1)/2,-.08,w,y1-y0,.26);
  box(m,f,x,y0+.17,-.12,w+.13,.34,.33);
  box(m,f,x,y1-.16,-.12,w+.19,.28,.36);
  stats.columns++;
 }
 function balcony(f,c,y,w){
  box(mats.trim,f,c,y,-.20,w,.12,.52);box(mats.metal,f,c,y+.56,-.44,w,.055,.05);
  for(let i=0;i<=6;i++)box(mats.metal,f,c-w/2+w*i/6,y+.31,-.44,.035,.50,.035);
  stats.balconies++;
 }
 function dormer(f,c,base,w){
  let h=2.2;
  // French Renaissance pale rectangular body and segmental upper pediment.
  box(mats.trim,f,c,base+1.0,.43,w,2,.65);
  quad(mats.glassblue,f,c-w*.32,base+.50,c+w*.32,base+1.65,.095);
  box(mats.darkframe,f,c,base+1.10,.06,.06,1.2,.06);
  for(let j=0;j<8;j++){let a=Math.PI*j/8,b=Math.PI*(j+1)/8;
   shellSegment(mats.trim,f,[[c+w*.5*Math.cos(a),base+1.82+.45*Math.sin(a)],[c+w*.5*Math.cos(b),base+1.82+.45*Math.sin(b)],[c+(w*.5+.13)*Math.cos(b),base+1.82+.56*Math.sin(b)],[c+(w*.5+.13)*Math.cos(a),base+1.82+.56*Math.sin(a)]],.08);
  }
  stats.dormers++;
 }
 function fillUpperRoof(record,r,h,grade){
  const inner=record.insetRoof;
  roof(r,grade+h,mats.roof);
  if(record.kind!=='cian')return;
  // Visible mansard silhouette: matching edge strips rise inward, dark roof cap;
  // exact mapped footprint stays at base. This is authored relative geometry.
  for(let i=0;i<r.length;i++){
   const f=faceFrame(r,i,grade);if(f.l<5)continue;
   const pts=[f.at(0,h,0),f.at(f.l,h,0),f.at(f.l,h+1.85,1.55),f.at(0,h+1.85,1.55)];
   mesh(mats.tile,pts,[0,1,2,0,2,3],[[0,0],[f.l,0],[f.l,2],[0,2]]);
   if(record.facade.includes(i)){
    const count=Math.max(1,Math.round(f.l/5.3));for(let j=0;j<count;j++)dormer(f,f.l*(j+.5)/count,h+.12,Math.min(1.7,f.l/count*.58));
   }
  }
  if(inner?.length>=3)roof(inner,grade+h+1.84,mats.roof);
 }
 function makeBlock(record,grade){
  const r=record.ring,k=record.kind,h=record.height;
  for(let i=0;i<r.length;i++){
   const f=faceFrame(r,i,grade),l=f.l;
   if(l<.3)continue;
   const isFront=record.facade.includes(i),wall=k==='cian'?mats.greybrick:k==='cichang'?mats.redbrick:k==='central'||k==='meilun'?mats.stone:mats.darkstone;
   if(k==='background'){
    // Distant mapped masses: low-geometry apertures formed by wall quads
    // and physically inset glazing. No thousands of duplicated frame boxes
    // where actual reference detail is unknown and subpixel at route distance.
    let floors=record.levels,sy=h/floors,nx=Math.min(18,Math.max(1,Math.round(l/4.15)));
    for(let j=0;j<floors;j++)for(let q=0;q<nx;q++){
     const x0=q*l/nx,x1=(q+1)*l/nx,w=(x1-x0)*.56,c=(x0+x1)/2,y0=j*sy,y1=(j+1)*sy,lo=y0+.73,hi=y1-.62;
     quad(wall,f,x0,y0,c-w/2,y1);quad(wall,f,c+w/2,y0,x1,y1);
     quad(wall,f,c-w/2,y0,c+w/2,lo);quad(wall,f,c-w/2,hi,c+w/2,y1);
     quad(hash(record.id+j*138+q*7)<.12?mats.warmglass:mats.glass,f,c-w/2,lo,c+w/2,hi,.18);
     stats.rectOpenings++;
    }
    bands(f,[h-.12],mats.darkstone);continue;
   }
   let floors,types,ys,nominal;
   if(k==='central'){floors=5;ys=[0,4.2,9.3,13.2,17.4,h];types=['retail','arch','rect','rect','modern'];nominal=4.0;}
   else if(k==='meilun'){floors=6;ys=[0,4.25,8.35,12.25,16.2,20.0,h];types=['retail','arch','rect','loggia','loggia','modern'];nominal=4.15;}
   else if(k==='cian'){floors=4;ys=[0,4.4,8.45,12.5,h-2.8];types=['retail','arch','rect','arch'];nominal=3.45;}
   else{floors=4;ys=[0,4.4,8.45,12.55,h];types=['retail','rect','rect','modern'];nominal=4.0;}
   const baseRoof=ys.at(-1),n=Math.max(1,Math.round(l/nominal));
   for(let j=0;j<floors;j++){
    let y0=ys[j],y1=ys[j+1],hh=y1-y0,type=types[j];
    const loggia=(k==='meilun'&&isFront&&l>25&&(j===3||j===4)&&i===2);
    for(let q=0;q<n;q++){
     const x0=q*l/n,x1=(q+1)*l/n,c=(x0+x1)/2,w=x1-x0,store=j===0,mid=(q+0.5)/n;
     let kind=type==='arch'&&isFront?'arch':'rect',visible= isFront||l>10;
     if(!visible){quad(type==='modern'?mats.modern:wall,f,x0,y0,x1,y1);continue;}
     let isLog=loggia&&mid>.33&&mid<.67;
     let material=type==='modern'?mats.modern:wall,trim=k==='cian'&&j===1?mats.redbrick:mats.trim;
     const gl=store?mats.shopglass:(hash(record.id+j*739+q*17+i*53)<(k==='meilun'?.27:.16)?mats.warmglass:mats.glassblue);
     if(store){
      kind=k==='cichang'&&w>2.7&&isFront?'arch':'rect';
      bay(f,x0,x1,y0,y1,{wall:k==='cian'?mats.darkstone:wall,trim,width:w*.75,base:y0+.28,top:y1-.82,kind,glass:gl,frame:mats.storeframe,store:true,sill:false});
      box(mats.darkframe,f,c,y1-.35,-.10,w*.78,.46,.18);
      if(isFront&&q%3===0)box(mats.soffit,f,c,y1-.63,-.18,w*.58,.07,.36);
     }else if(isLog){
      // Actual recessed gallery under full-height classical paired columns.
      quad(mats.darkstone,f,x0,y0,x1,y1,.65);quad(gl,f,x0+.25,y0+.65,x1-.25,y1-.42,.62);
      balcony(f,c,y0+.38,w*.86);
      if(j===3)pilaster(f,x0+.07,y0,y1+4.0,.42,mats.trim);
     }else{
      const width=w*(type==='modern'?.58:k==='central'&&type==='arch'?.70:k==='cian'?.54:.54);
      bay(f,x0,x1,y0,y1,{wall:material,trim,width,base:y0+.70,top:y1-.58,kind,glass:gl,frame:mats.darkframe,header:type!=='modern'});
      if(k==='cian'&&isFront&&j>=1&&(q%2===0||n===1))balcony(f,c,y0+.55,width+.25);
      if(k==='cichang'&&isFront&&j===1)pilaster(f,x0+.14,y0+.06,y1-.08,.31,mats.trim);
      if(k==='meilun'&&isFront&&j===2&&q%3===0)pilaster(f,x0+.10,y0+.05,y1-.12,.31,mats.stone);
     }
    }
   }
   bands(f,ys.slice(1,-1),k==='cian'||k==='cichang'?mats.trim:mats.stone);
   bands(f,[baseRoof-.14],mats.trim);
   if(isFront&&k!=='cian'){
    const c=Math.max(1,Math.floor(l/.65));for(let q=0;q<c;q++)box(mats.trim,f,l*(q+.5)/c,baseRoof-.34,-.1,.10,.20,.2);
   }
  }
  fillUpperRoof(record,r,k==='cian'?h-2.8:h,grade);
 }
 function finish(group){
  let triangles=0;
  for(const [m,gs] of buckets){
   const counts=[0,0,0];for(const g of gs)for(let k=0;k<3;k++)counts[k]+=g[k].length;
   const arrays=counts.map(n=>new Float32Array(n)),o=[0,0,0];
   for(const g of gs)for(let k=0;k<3;k++){arrays[k].set(g[k],o[k]);o[k]+=g[k].length;}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(arrays[0],3));g.setAttribute('normal',new T.BufferAttribute(arrays[1],3));g.setAttribute('uv',new T.BufferAttribute(arrays[2],2));
   g.computeBoundingSphere();g.computeBoundingBox();const mesh=new T.Mesh(g,m);mesh.name=materialsKey(m);mesh.receiveShadow=true;group.add(mesh);triangles+=g.attributes.position.count/3;gs.length=0;
  }
  return {...stats,triangles,draws:buckets.size};
 }
 return {makeBlock,finish};
}
function groundGeometry(groundPlan,nanjing,baseFloor){
 const floor=nanjing.floor,attr=floor.geometry.attributes.position,uv=floor.geometry.attributes.uv;
 const columns=19,lastStart=attr.count-columns,first=V().fromBufferAttribute(attr,lastStart),last=V().fromBufferAttribute(attr,attr.count-1);
 const firstUV=uv.getX(lastStart),lastUV=uv.getX(attr.count-1);
 const positions=[[],[]],uvs=[[],[]],samples=new Map();let gap=0,gradeMin=Infinity,gradeMax=-Infinity;
 if(attr.count!==161*19)throw Error('Expected exact native V40 161x19 floor vertices');
 for(const tri of groundPlan.triangles){
  const k=tri.crossing?1:0,tmp=[],tu=[];
  for(const [e,s,arc,l] of tri.points){
   let p=P(e,s);
   if(Math.abs(arc-groundPlan.nativeSourceArcM)<1e-3){
    const t=T.MathUtils.clamp((l/2.8-firstUV)/(lastUV-firstUV),0,1),p0=first.clone().lerp(last,t);
    gap=Math.max(gap,Math.hypot(p.x-p0.x,p.z-p0.z));p=p0;
   }else{
    const key=e.toFixed(5)+','+s.toFixed(5);if(!samples.has(key))samples.set(key,baseFloor(e,s));const y=samples.get(key);if(!Number.isFinite(y))throw Error('No source context underlying floor at '+e+' '+s);
    p.y=y+.018;
   }
   gradeMin=Math.min(gradeMin,p.y);gradeMax=Math.max(gradeMax,p.y);
   tmp.push(p);tu.push([l/2.8,arc/2.8]);
  }
  if(tmp[1].clone().sub(tmp[0]).cross(tmp[2].clone().sub(tmp[0])).y<0){[tmp[1],tmp[2]]=[tmp[2],tmp[1]];[tu[1],tu[2]]=[tu[2],tu[1]];}
  positions[k].push(...tmp.flatMap(v=>v.toArray()));uvs[k].push(...tu.flat());
 }
 const geos=positions.map((arr,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs[i],2));g.computeVertexNormals();g.computeBoundingSphere();return g;});
 return {geos,gap,gradeMin,gradeMax};
}

export function prepareNanjingInlandContext(scene,nanjing,{grade=()=>0,baseFloor,enabled=false,mapPlan=plan,noTextures=false,existingIds=[]}={}){
 if(!nanjing?.floor||typeof baseFloor!=='function')throw Error('Native Nanjing floor and independent context support required');
 const root=new T.Group();root.name='source mapped inland Nanjing context reviewed';scene.add(root);root.visible=enabled;
 const buildingGroup=new T.Group();buildingGroup.name='source classified middle Nanjing buildings';root.add(buildingGroup);
 const loader=new T.TextureLoader();
 const maps=texturesFrom(loader,{stonecolor:'./bank12-stone/stone.webp',stonenormal:'./bank12-stone/normal.webp',stonerough:'./bank12-stone/rough.webp',palecolor:'./palace-brick-v1-assets/palace-brick-color.webp',palenormal:'./palace-brick-v1-assets/palace-brick-normal.webp',palerough:'./palace-brick-v1-assets/palace-brick-roughness.webp',redcolor:'./private-assets/heritage-v7/texture/red_brick_color.webp',rednormal:'./private-assets/heritage-v7/texture/red_brick_normal.webp',redrough:'./private-assets/heritage-v7/texture/red_brick_roughness.webp'},noTextures);
 const m=makeMaterials(maps),ids=[],stat={archOpenings:0,rectOpenings:0,storeOpenings:0,columns:0,dormers:0,balconies:0,triangles:0,draws:0};
 for(const record of mapPlan.buildings){
  if(existingIds.includes(String(record.id)))throw Error('Refusing to overlap existing mapped native '+record.id);
  if(ids.includes(record.id)||record.ring.length<3||!Number.isFinite(record.height))throw Error('Invalid map record');
  let c=record.ring.reduce((a,p)=>[a[0]+p[0]/record.ring.length,a[1]+p[1]/record.ring.length],[0,0]);
  const y=grade(...c);if(!Number.isFinite(y))throw Error('Missing context grade');
  const factory=buildFactory(m.materials),building=new T.Group();building.name=record.name||'mapped context '+record.id;building.userData.osmId=record.id;factory.makeBlock(record,y);const result=factory.finish(building);for(const k of Object.keys(stat))stat[k]+=result[k];buildingGroup.add(building);ids.push(record.id);
 }
 
 const floorGroup=new T.Group();floorGroup.name='Nanjing exact geographic continuation paving not navigable';root.add(floorGroup);
 const {geos,gap,gradeMin,gradeMax}=groundGeometry(mapPlan,nanjing,baseFloor);
 if(gap>.08)throw Error('Native paving seam mismatch '+gap);
 // Share the actual native paver material, but DO NOT modify original physical
 // reflector geometry or the navigation group. Distant continuation uses only
 // material response; real planar reflection remains the original near route.
 const paving=new T.Mesh(geos[0],nanjing.floor.material);paving.name='Visual continuation of native paver surface';paving.receiveShadow=true;floorGroup.add(paving);
 const asphalt=new T.MeshStandardMaterial({color:0x777677,roughness:.65});
 const asphaltMesh=new T.Mesh(geos[1],asphalt);asphaltMesh.name='Mapped secondary street crossing surfaces';asphaltMesh.receiveShadow=true;floorGroup.add(asphaltMesh);
 const audit={source:mapPlan.mapSource,ids,heroIds:mapPlan.buildings.filter(b=>b.kind!=='background').map(b=>b.id),mappedArc:mapPlan.mappedContextArcM,sourceArea:mapPlan.newGroundAreaM2,groundTriangles:geos.reduce((s,g)=>s+g.attributes.position.count/3,0),gradeMin,gradeMax,seamMaxM:gap,originalNavigationUnchanged:true,reflectionScope:'Only original reflector; visual distant continuation shares physical paver material',...stat};
 return {group:root,setMode:m.setMode,setEnabled:on=>{root.visible=!!on;return {...audit,enabled:root.visible};},audit:()=>({...audit,enabled:root.visible})};
}
