/** PRT1: source-conditioned Palace V41 upper retail transom backlight.
 * Opt-in detached group, native V41 source pins; no existing geometry or
 * material is changed. Day/disabled/gain=0 hides the candidate entirely.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
import facadeSource from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import evidence from './reference/palace-retail-transom-v1.json' with {type:'json'};
const EPS=2e-6,near=(a,b)=>Math.abs(a-b)<EPS;
const W=(p,y=0)=>new T.Vector3(...toWorld(p[0],p[1],y));
const MODES=new Set(['day','dusk','night']);
const gainRange=[0,1.55];
function immutableRecord(actual,pin){
 for(const k of ['x','w','lo','hi','recessM','transomFraction'])if(!Number.isFinite(actual[k])||!near(actual[k],pin[k]))throw Error('PRT1 source retail audit mismatch: '+k);
 if(actual.omega!==pin.omega||actual.upperGrilleHoles!==pin.upperGrilleHoles)throw Error('PRT1 source grille topology mismatch');
}
export function palaceRetailTransomPlan(heritageGroup){
 const audit=heritageGroup?.userData?.nanjingHotelAudit,r=audit?.palaceRetailV41,target=audit?.targetFaces?.find(t=>t.kind==='palace');
 if(!r||!target||r.retail!==10||r.grilleHoles!==60||r.records?.length!==10||!Number.isFinite(target.grade)||!near(target.length,evidence.faceLength))throw Error('PRT1 requires exact native V42/V41 Palace retail');
 // The source face direction is exact from the existing mapped elevation.
 const A=W(facadeSource.palace.fromEN,target.grade),B=W(facadeSource.palace.toEN,target.grade),u=B.clone().sub(A).normalize(),up=new T.Vector3(0,1,0),n=u.clone().cross(up),L=A.distanceTo(B);
 if(!near(L,target.length))throw Error('PRT1 mapped face mismatch');
 const basis=new T.Matrix4().makeBasis(u,up,n).setPosition(A),bays=[];
 // Source target materials must be present. No broad color search or shader
 // replacement based on similar materials elsewhere in scene.
 let glass=false;heritageGroup.traverse(o=>{if(o.isMesh&&o.material?.userData?.palaceGlassV37===true&&o.material.transparent===true&&o.material.depthWrite===false)glass=true});
 if(!glass)throw Error('PRT1 source Palace glass unavailable');
 for(let i=0;i<r.records.length;i++){
  const a=r.records[i],pin=evidence.nativeRecordPins[i];immutableRecord(a,pin);
  const H=a.hi-a.lo,w=a.w*.95,h=H*.19,cy=a.lo+H*.875,pitch=w/6;
  const slots=pin.qualifiedHoleCenters.map(j=>({record:i,j,x:a.x-w*.5+(j+.5)*pitch,y:cy,slotW:pitch*.62,slotH:h*.72,pitch,grilleHeight:h,tier:i<5?'bright':i<7?'warm':'soft'}));
  bays.push({i,record:a,slots,skipped:Array.from({length:6},(_,j)=>j).filter(j=>!pin.qualifiedHoleCenters.includes(j))});
 }
 return {basis,L,A,B,u,n,grade:target.grade,bays,slots:bays.flatMap(b=>b.slots)};
}
const material=(color,emissive,rough=.72,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:0,side:T.FrontSide});
export function preparePalaceRetailTransomV1({heritageGroup,parent=null,enabled=false,mode='dusk',gain=1}={}){
 if(!MODES.has(mode)||!Number.isFinite(gain)||gain<gainRange[0]||gain>gainRange[1])throw Error('PRT1 invalid appearance parameters');
 const dest=parent??heritageGroup?.parent??heritageGroup;
 if(!dest?.isObject3D)throw Error('PRT1 native parent unavailable');
 if(dest.getObjectByName('PRT1 Palace V41 recessed upper transoms'))throw Error('PRT1 duplicate patch');
 const p=palaceRetailTransomPlan(heritageGroup),group=new T.Group();group.name='PRT1 Palace V41 recessed upper transoms';
 // The source face basis is baked in the original heritage geometry's
 // local metric coordinates. Convert to the independent destination
 // parent so the original native child list and range-cull state stay intact.
 heritageGroup.updateWorldMatrix(true,false);dest.updateWorldMatrix(true,false);
 const local=dest.matrixWorld.clone().invert().multiply(heritageGroup.matrixWorld).multiply(p.basis);
 const mats={
  bright:material(0xc8ae7d,0xffc06d),
  warm:material(0xbfa476,0xffbe71),
  soft:material(0xb09972,0xf5c17e),
  inset:material(0x51402c,0x9b6c3e,.58,.34),
  trim:material(0x806344,0xb38a51,.44,.49)
 };
 const batches=new Map(),add=(k,g)=>{if(!batches.has(k))batches.set(k,[]);g.applyMatrix4(local);batches.get(k).push(g)};
 const box=(k,x,y,z,w,h,d)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);add(k,g)};
 const depths=evidence.geometryNativeDepths;
 // Panels sit well behind the original glass box and pierced grille,
 // in front of the V41 dark back. Each panel overfills its opening
 // slightly to avoid revealing black void when viewed obliquely.
 // A small original deco-like dark central insert yields observed
 // source bright perimeter/dark center contrast, not copied artwork.
 for(const s of p.slots){
  box(s.tier,s.x,s.y,depths.newPanelCenterZ,s.pitch*.89,s.grilleHeight*.93,depths.newPanelDepth);
  const w=s.slotW*.48,h=s.slotH*.66,r=Math.min(w*.16,.028),front=depths.newInsertFrontZ;
  const shape=new T.Shape([
    new T.Vector2(-w*.5+r,-h*.5),new T.Vector2(w*.5-r,-h*.5),new T.Vector2(w*.5,-h*.5+r),
    new T.Vector2(w*.5,h*.5-r),new T.Vector2(w*.5-r,h*.5),new T.Vector2(-w*.5+r,h*.5),
    new T.Vector2(-w*.5,h*.5-r),new T.Vector2(-w*.5,-h*.5+r)
  ]);
  const g=new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false,steps:1});g.translate(s.x,s.y,front-.014);add('inset',g);
  // Two understated raised cross-bars, similar general deco geometry,
  // but no reconstructed specific trademark or exact ornament.
  for(const yy of [-h*.31,h*.31])box('trim',s.x,s.y+yy,front+.004,w*.65,.021,.018);
 }
 let triangles=0;
 for(const [k,list] of batches){
  const non=list.map(g=>g.index?g.toNonIndexed():g),g=mergeGeometries(non);for(const q of new Set([...list,...non]))q.dispose();if(!g)throw Error('PRT1 geometry merge failed '+k);
  g.computeBoundingSphere();g.computeBoundingBox();const mesh=new T.Mesh(g,mats[k]);mesh.name='PRT1 '+k;mesh.castShadow=false;mesh.receiveShadow=false;group.add(mesh);triangles+=g.attributes.position.count/3;
 }
 let live=!!enabled,which=mode,mult=gain,disposed=false;
 function apply(){
  if(disposed)throw Error('PRT1 disposed');
  const modeScale=which==='day'?0:which==='night'?1.18:1.0;
  // Relative source photo evidence only, not a luminance-calibrated result.
  // Source-adjacent first bays brighter; far west restrained.
  const a=modeScale*mult;
  mats.bright.emissiveIntensity=1.36*a;mats.warm.emissiveIntensity=1.10*a;mats.soft.emissiveIntensity=.79*a;
  mats.inset.emissiveIntensity=.025*a;mats.trim.emissiveIntensity=.11*a;
  group.visible=live&&which!=='day'&&mult>0;
 }
 function snapshot(){return {enabled:live,visible:group.visible,mode:which,gain:mult,faceLength:p.L,grade:p.grade,retailBays:p.bays.length,qualifiedSlots:p.slots.length,skipped:p.bays.flatMap(b=>b.skipped.map(j=>[b.i,j])),triangles,draws:group.children.length,depths,source:'N14 transom contrast and V41 exact native holes; authored lighting not calibrated'};}
 dest.add(group);apply();
 return {group,plan:p,audit:snapshot,setEnabled(v){live=!!v;apply();return snapshot();},setMode(v){if(!MODES.has(v))throw Error('PRT1 unknown appearance mode');which=v;apply();return snapshot();},setGain(v){if(!Number.isFinite(v)||v<gainRange[0]||v>gainRange[1])throw Error('PRT1 gain outside bound');mult=v;apply();return snapshot();},dispose(){if(disposed)return;group.removeFromParent();for(const mesh of group.children)mesh.geometry.dispose();for(const m of Object.values(mats))m.dispose();disposed=true;}};
}
