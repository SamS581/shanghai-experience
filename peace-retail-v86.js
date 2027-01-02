/** PRV86: three source-supported Peace Hotel lower storefront bays only.
 * Reversible exact native source triangle partition, genuine recessed geometry
 * and existing HR2 Fresnel glass. No photo pixels, guessed shops or route edit. */
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toWorld } from './bund-frame.js';
import { hotelFacadePlan } from './nanjing-hotel-approach-v42.js';
import evidence from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import pin from './reference/peace-retail-v86-pins.json' with {type:'json'};

const modes=new Set(['day','dusk','night']),up=new T.Vector3(0,1,0),eps=.00018;
const close=(a,b)=>Math.abs(a-b)<1e-6;
const W=(e,s,y)=>new T.Vector3(...toWorld(e,s,y));
const mat=(name,color,roughness,metalness=0,extra={})=>{
 const m=new T.MeshStandardMaterial({color,roughness,metalness,...extra});m.name=name;return m;
};
function checkedPlan(g,worldEN) {
 const f=g?.userData?.nanjingHotelAudit?.targetFaces?.find(t=>t.kind==='peace');
 if(!f||f.retail!==19||f.portals?.length!==3||f.upper?.apertures!==504||!close(f.length,133.384211959287)||!Number.isFinite(f.grade))throw Error('PRV86 requires exact HR2/HR3 native Peace elevation');
 const A=worldEN(...evidence.peace.fromEN,f.grade),B=worldEN(...evidence.peace.toEN,f.grade),U=B.clone().sub(A).normalize(),N=U.clone().cross(up),L=A.distanceTo(B);
 if(!close(L,f.length))throw Error('PRV86 native plan frame mismatch');
 const plan=hotelFacadePlan('peace',L),portals=[39.74024459405561,64.35444453293435,88.96864447181308],bays=plan.bays.slice(9,12);
 if(!plan.portals.every((p,i)=>close(p.x,portals[i]))||!bays.every((b,i)=>close(b.x,[70.74847785608081,76.78654450237372,82.82461114866662][i])&&close(b.w,4.770072650571398)&&b.lo===.34&&b.hi===6.6))throw Error('PRV86 exact native bay plan changed');
 const basis=new T.Matrix4().makeBasis(U,up,N).setPosition(A),local=p=>{const d=p.clone().sub(A);return[d.dot(U),d.y,d.dot(N)];};
 return {face:f,A,U,N,L,basis,local,bays};
}
function geometryView(src,r) {
 // Preserve the original attribute objects, exact original retained vertex order
 // and full original bounds. One index view per affected existing draw.
 const g=new T.BufferGeometry(),p=src.attributes.position,arr=[];
 for(let i=0;i<p.count/3;i++)if(i<r.triStart||i>=r.triEndExclusive)arr.push(i*3,i*3+1,i*3+2);
 for(const [k,v] of Object.entries(src.attributes))g.setAttribute(k,v);
 g.setIndex(new T.BufferAttribute(p.count<=65535?Uint16Array.from(arr):Uint32Array.from(arr),1));
 g.boundingBox=src.boundingBox?.clone()??null;g.boundingSphere=src.boundingSphere?.clone()??null;
 if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();
 return g;
}
function disposeView(g){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);g.dispose();}
function fnvLocal(h,v){
 for(const x of v){const n=Math.round(x*1000);for(let k=0;k<4;k++)h=Math.imul(h^((n>>>(8*k))&255),16777619)>>>0;}return h;
}
// Source-built Three.js default hooks are semantically identical in the
// unminified and esbuild-minified runtime, but default cacheKey() returns
// onBeforeCompile.toString() and thus has different literal spelling.
// Require exact built-in function identity, not a permissive string match.
function matchesPinnedShader(m,r) {
 if(r.key==='onBeforeCompile( /* shaderobject, renderer */ ) {}')
  return m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey;
 return m.customProgramCacheKey()===r.key;
}
function meshPins(group,F) {
 const all=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)),records=[];
 for(const r of pin.sourceNativePins){
  const found=all.filter(o=>o.material?.userData?.hn1Material===true&&o.material.color?.getHexString()===r.color&&o.material.emissive?.getHexString()===r.emissive&&matchesPinnedShader(o.material,r)&&o.geometry?.attributes.position?.count===r.count&&(!r.tag||o.material.userData.heritageMaterial===r.tag));
  if(found.length!==1)throw Error('PRV86 native material pin missing or partition already owned: '+r.color);
  const mesh=found[0],source=mesh.geometry,p=source.attributes.position;
  if(source.index||source.groups.length||source.drawRange.start!==0||source.drawRange.count!==Infinity||Object.keys(source.morphAttributes).length||p.count%3||mesh.position.lengthSq()>1e-10||mesh.quaternion.angleTo(new T.Quaternion())>1e-7||mesh.scale.distanceTo(new T.Vector3(1,1,1))>1e-7)throw Error('PRV86 unexpected native source topology '+r.color);
  if(r.tag==='peaceGlassHR2'&&(!mesh.material.transparent||mesh.material.depthWrite!==false||mesh.material.userData.hr2Glass!==true))throw Error('PRV86 native lower glass not preserved');
  const counts=[0,0,0],v=new T.Vector3();let hash=2166136261;
  for(let i=r.triStart;i<r.triEndExclusive;i++){
   const q=[0,1,2].map(j=>F.local(v.fromBufferAttribute(p,i*3+j)));
   const bay=F.bays.findIndex(b=>q.every(a=>a[0]>=b.x-b.w*.5-.19-eps&&a[0]<=b.x+b.w*.5+.19+eps&&a[1]>=-.001-eps&&a[1]<=6.77+eps&&a[2]>=-1.42-eps&&a[2]<=.25+eps));
   if(bay<0)throw Error('PRV86 removal leaves exact three-bay envelope: '+r.color);
   counts[bay]++;for(const a of q)hash=fnvLocal(hash,a);
  }
  if(counts.some((n,k)=>n!==r.countByBay[k])||hash.toString(16).padStart(8,'0')!==r.targetLocalMillimeterFNV1a)throw Error('PRV86 target ordered position pin changed: '+r.color);
  records.push({mesh,source,material:mesh.material,pin:r});
 }
 if(records.reduce((s,r)=>s+r.pin.triEndExclusive-r.pin.triStart,0)!==3648)throw Error('PRV86 bounded source removal count changed');
 return records;
}
export function peaceRetailV86Plan(heritageGroup,worldEN=W) {
 if(!heritageGroup?.isObject3D||typeof worldEN!=='function')throw Error('PRV86 source heritage/world frame unavailable');
 return checkedPlan(heritageGroup,worldEN);
}
export function preparePeaceRetailV86({heritageGroup,parent=null,worldEN=W,enabled=false,mode='dusk'}={}) {
 if(!modes.has(mode))throw Error('PRV86 invalid appearance mode');
 const dest=parent??heritageGroup?.parent??heritageGroup;
 if(!dest?.isObject3D||dest.getObjectByName('PRV86 Peace source three-bay retail'))throw Error('PRV86 invalid/duplicate destination');
 const F=peaceRetailV86Plan(heritageGroup,worldEN),records=meshPins(heritageGroup,F);
 const byColor=Object.fromEntries(records.map(r=>[r.pin.color,r]));
 const glass=byColor.bac7c7.material,stoneSrc=byColor['6d6457'].material;
 // Painted carbon-dark metal, not matte-black panels. Native tile source
 // reused for inferred polished dark granite plinth; no texture transfer
 // from the private/restoration photo. The polish is an authored look.
 const plinth=mat('PRV86 dark polished stone',0x514f4b,.34,0,{map:stoneSrc.map??null,normalMap:stoneSrc.normalMap??null,normalScale:new T.Vector2(.11,.11)});
 const frame=mat('PRV86 dark painted grouped mullions',0x363936,.46,.32);
 const panel=mat('PRV86 recessed dark metal spandrel',0x282c2a,.59,.22);
 const rail=mat('PRV86 satin dark louvres and beads',0x414440,.46,.29);
 const reveal=mat('PRV86 neutral recessed reveals',0x615b50,.78,0,{emissive:0xa78b64,emissiveIntensity:0});
 const backing=mat('PRV86 unbranded neutral recessed backing',0x4c4941,.83,0,{emissive:0xc2a575,emissiveIntensity:0});
 const fabric=mat('PRV86 observed ivory lower sheer folds',0xcfcabb,.93,0,{side:T.DoubleSide});
 const upperFabric=mat('PRV86 dark neutral upper sheer folds',0x8e8a7f,.94,0,{side:T.DoubleSide});
 const own=[plinth,frame,panel,rail,reveal,backing,fabric,upperFabric],materials=[...own,glass],parts=materials.map(()=>[]);
 const group=new T.Group();group.name='PRV86 Peace source three-bay retail';
 heritageGroup.updateWorldMatrix(true,false);dest.updateWorldMatrix(true,false);
 const transform=dest.matrixWorld.clone().invert().multiply(heritageGroup.matrixWorld).multiply(F.basis);
 const bounds=[],geometries=[];
 const {glass:levels,outwardLimitM,depthLimitM}=pin.candidateCalibration;
 const [lowerBottom,lowerTop,upperBottom,upperTop]=levels;
 const roleOf=(m)=>materials.indexOf(m);
 function add(m,g,bi){
  if(g.index){let non=g.toNonIndexed();g.dispose();g=non;}
  const p=g.attributes.position;const b=F.bays[bi];
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   if(x<b.x-b.w/2-.055||x>b.x+b.w/2+.055||y<-.001||y>6.665||z<depthLimitM-eps||z>outwardLimitM+eps){g.dispose();throw Error('PRV86 candidate geometry outside source envelope '+m.name);}
   if(m===plinth&&g.attributes.uv){const n=g.attributes.normal,uv=g.attributes.uv,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));uv.setXY(i,(ax>ay&&ax>az?z:x)/1.6,(ay>ax&&ay>az?z:y)/1.6);}
  }
  g.computeBoundingBox();bounds[bi].union(g.boundingBox);
  g.applyMatrix4(transform);parts[roleOf(m)].push(g);geometries.push(g);
 }
 function box(m,bi,x,y,z,w,h,d){
  if(Math.min(w,h,d)<=.00001)throw Error('PRV86 invalid part dimensions');
  let g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);add(m,g,bi);
 }
 function pane(bi,x,lo,hi,w){
  const g=new T.PlaneGeometry(w,hi-lo);g.translate(x,(lo+hi)/2,-.56);add(glass,g,bi);
 }
 function fold(m,bi,x,lo,hi,w,z,phase){
  if(w<=.02||hi-lo<=.02)throw Error('PRV86 invalid curtain dimensions');
  const count=Math.ceil(w/.036),g=new T.PlaneGeometry(w,hi-lo,count,9),p=g.attributes.position;
  // Convex paired folds, fine vertical textile relief. No pasted photo/texture.
  for(let j=0;j<p.count;j++){
   const u=p.getX(j),v=p.getY(j),a=(u+w*.5)*Math.PI*2/.145+phase;
   p.setZ(j,.032*Math.sin(a)+.008*Math.sin(2*a+.35)+.006*Math.sin(v*.9+phase));
   p.setX(j,u+.005*Math.sin(v*1.1+a*.5));
  }
  g.computeVertexNormals();g.translate(x,(lo+hi)/2,z);add(m,g,bi);
 }
 try{
  for(const [i,b] of F.bays.entries()){
   bounds[i]=new T.Box3();const x=b.x,w=b.w,left=x-w/2,right=x+w/2;
   // Higher continuous dark polished stone plinth with thin native-volume cap.
   box(plinth,i,x,.352,-.28,w+.07,.70,.78);
   box(plinth,i,x,.716,-.278,w+.078,.028,.776);
   // New neutral depth envelope behind glass with simple stone/timber-neutral
   // surfaces, no fictitious furniture or merch. Native shadow core retained.
   box(backing,i,x,(6.52+.74)/2,-2.588,w-.13,6.52-.74,.056);
   for(const a of [-1,1])box(reveal,i,x+a*(w/2-.055),(6.54+.73)/2,-1.62,.105,6.54-.73,1.98);
   box(reveal,i,x,.754,-1.63,w-.13,.035,1.98);
   box(reveal,i,x,6.555,-1.62,w-.13,.06,1.98);
   // Separate real upper and lower panes, same source HR2 Fresnel shader.
   pane(i,x,lowerBottom+.035,lowerTop-.043,w-.135);
   pane(i,x,upperBottom+.045,upperTop-.040,w-.135);
   for(const [lo,hi] of [[lowerBottom,lowerTop],[upperBottom,upperTop]]){
    for(const a of [-1,1])box(frame,i,x+a*(w/2-.065),(lo+hi)/2,-.505,.094,hi-lo,.102);
    for(const y of [lo+.035,hi-.038])box(frame,i,x,y,-.502,w-.035,.076,.105);
   }
   // Source modern photo: two heavy lower vertical mullions, three broad
   // pane modules, much finer silver-ish retaining bead on each side.
   for(const a of [-1,1]){
    const xx=x+a*w/6;
    box(frame,i,xx,(lowerBottom+lowerTop)/2,-.500,.063,lowerTop-lowerBottom-.05,.108);
    for(const k of [-1,1])box(rail,i,xx+k*.040,(lowerBottom+lowerTop)/2,-.512,.010,lowerTop-lowerBottom-.10,.045);
   }
   // Old photo: four upper modules with grouped double mullions and
   // narrow top transoms. Independently authored 0.26m transom band.
   const unit=(w-.13)/4,offset=(w-.13)/2;
   for(let j=1;j<4;j++)for(const a of [-1,1])box(frame,i,x-offset+j*unit+a*.027,(upperBottom+upperTop)/2,-.507,.035,upperTop-upperBottom-.07,.095);
   box(frame,i,x,upperTop-.29,-.507,w-.106,.043,.09);
   // Genuine two-part spandrel: broad upper inset panel with enclosing
   // bead, lower louvred gray panel split in two with interrupted bars.
   const lo=lowerTop,hi=upperBottom,mid=lo+.80,backZ=-.535;
   box(panel,i,x,(lo+hi)/2,backZ,w-.045,hi-lo-.04,.075);
   for(const y of [lo+.048,mid,hi-.040])box(frame,i,x,y,-.468,w-.06,.090,.079);
   for(const a of [-1,1])box(frame,i,x+a*(w/2-.071),(lo+hi)/2,-.468,.095,hi-lo-.05,.079);
   // Upper smooth recessed plate with small rectangular raised bead.
   const insetLo=mid+.106,insetHi=hi-.115,insetW=w-.37;
   for(const y of [insetLo,insetHi])box(rail,i,x,y,-.470,insetW,.025,.048);
   for(const a of [-1,1])box(rail,i,x+a*insetW/2,(insetLo+insetHi)/2,-.470,.025,insetHi-insetLo,.048);
   for(const xx of [x-w*.25,x+w*.25]){
    const slatsW=w*.5-.145;
    for(let y=lo+.135;y<mid-.09;y+=.062){
     // Thin, angled cross section: actual depth and lower lip, not a
     // painted texture or a solid bronze box.
     box(rail,i,xx,y,-.476,slatsW,.019,.060);
     box(panel,i,xx,y-.016,-.488,slatsW,.013,.025);
    }
   }
   box(frame,i,x,(lo+mid)/2,-.468,.044,mid-lo-.12,.078);
   // Modern source shows mostly closed first lower sheer; adjacent
   // two much clearer neighboring windows. Keep no fabricated interiors.
   if(i===0){
    const Wp=(w-.22)/3;
    for(let j=0;j<3;j++)fold(fabric,i,x+(j-1)*Wp,lowerBottom+.047,lowerTop-.052,Wp-.025,-.83,i+j*.8);
   }else{
    const side=i===1?1:-1,wp=i===1?w*.11:w*.09;
    fold(fabric,i,x+side*(w/2-.10-wp/2),lowerBottom+.05,lowerTop-.052,wp,-.88,1.6+i);
   }
   for(let j=0;j<4;j++)if(!(i===1&&j===2)&&!(i===2&&j===1)){
    fold(upperFabric,i,x-offset+(j+.5)*unit,upperBottom+.067,upperTop-.070,unit-.07,-.97,j*.72+i);
   }
  }
  for(const [i,list] of parts.entries()){
   if(!list.length)continue;
   const geom=mergeGeometries(list,false);if(!geom)throw Error('PRV86 candidate buffer merge failed');
   geom.computeBoundingBox();geom.computeBoundingSphere();const mesh=new T.Mesh(geom,materials[i]);
   mesh.name=i===8?'PRV86 exact shared native HR2 glazing':materials[i].name;
   mesh.castShadow=i!==8;mesh.receiveShadow=true;group.add(mesh);
  }
  for(const p of geometries)p.dispose();
  for(const r of records)r.view=geometryView(r.source,r.pin);
 }catch(e){for(const g of geometries)g.dispose();for(const m of group.children)m.geometry.dispose();for(const m of own)m.dispose();for(const r of records)if(r.view)disposeView(r.view);throw e;}
 let live=false,which=mode,disposed=false;
 function audit(){
  return {enabled:live,mode:which,ownedSourceDraws:records.length,removedSourceTriangles:records.reduce((acc,r)=>acc+(r.pin.triEndExclusive-r.pin.triStart),0),retainedSourceTriangles:records.reduce((acc,r)=>acc+r.view.index.count/3,0),exactSourceVertexBuffersShared:records.every(r=>Object.entries(r.source.attributes).every(([k,v])=>r.view.attributes[k]===v)),newTriangles:group.children.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0),newDraws:group.children.length,sourceGlassShared:group.children.some(m=>m.material===glass),bays:F.bays.map((b,i)=>({i:9+i,x:b.x,w:b.w,localMin:bounds[i].min.toArray(),localMax:bounds[i].max.toArray(),lowerSheer:i===0?'mostlyClosed':'clearWithNarrowSide'})),glassLevels:levels,limits:'Conditional source-calibrated common glass height, authored section details; neutral unbranded bounded reveal, not actual shop interior; no source pixels, lights, wall/portal/route edits.'};
 }
 function apply(on){
  if(disposed)throw Error('PRV86 disposed');
  // Do not clobber a competing patch on the shared merged frame/glass.
  for(const r of records)if(r.mesh.geometry!==(live?r.view:r.source)||r.mesh.material!==r.material)throw Error('PRV86 source ownership conflict '+r.pin.color);
  for(const r of records)r.mesh.geometry=on?r.view:r.source;
  live=on;group.visible=on;
 }
 function appearance(){
  const s=which==='day'?0:which==='night'?1.1:1;
  // Very weak relative diffuse warmth only in deep recesses; no actual
  // measured exposure or fixture spectrum. No new dynamic light.
  reveal.emissiveIntensity=.018*s;backing.emissiveIntensity=.024*s;
 }
 group.visible=false;dest.add(group);appearance();try{apply(!!enabled);}catch(e){group.removeFromParent();for(const m of group.children)m.geometry.dispose();for(const m of own)m.dispose();for(const r of records)disposeView(r.view);throw e;}
 return {group,plan:F,audit,setEnabled(on){apply(!!on);return audit();},setMode(v){if(!modes.has(v))throw Error('PRV86 invalid appearance mode');if(disposed)throw Error('PRV86 disposed');which=v;appearance();return audit();},dispose(){if(disposed)return;apply(false);group.removeFromParent();for(const m of group.children)m.geometry.dispose();for(const m of own)m.dispose();for(const r of records)disposeView(r.view);disposed=true;}};
}
