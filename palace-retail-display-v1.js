/** PRD1: remove exactly the generic native backing plane within native
 * Palace V41 lower windows, retain source facade and unrelated shadow. */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
import source from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import evidence from './reference/palace-retail-display-v1.json' with {type:'json'};
const MODES=new Set(['day','dusk','night']),W=(p,y=0)=>new T.Vector3(...toWorld(p[0],p[1],y));
const near=(a,b,e=2e-6)=>Math.abs(a-b)<e;
const v=new T.Vector3(),attrNames=['position','uv','normal'];
function srcPlan(group){
 const au=group?.userData?.nanjingHotelAudit,r=au?.palaceRetailV41,t=au?.targetFaces?.find(f=>f.kind==='palace');
 if(!r||!t||r.retail!==10||r.grilleHoles!==60||r.records.length!==10||!near(t.length,evidence.faceLength))throw Error('PRD1 requires exact V42/V41');
 for(let i=0;i<r.records.length;i++){const a=r.records[i],p=evidence.nativeRecordPins[i];for(let k of ['x','w','lo','hi','recessM','transomFraction'])if(!near(a[k],p[k]))throw Error('PRD1 native pin '+k);if(a.omega!==p.omega)throw Error('PRD1 sign state');}
 const A=W(source.palace.fromEN,t.grade),B=W(source.palace.toEN,t.grade),u=B.clone().sub(A).normalize(),up=new T.Vector3(0,1,0),n=u.clone().cross(up),basis=new T.Matrix4().makeBasis(u,up,n).setPosition(A),local=(q)=>{q.sub(A);return[q.dot(u),q.y,q.dot(n)]};
 const meshes=group.children.filter(o=>o.isMesh),shadow=meshes.filter(o=>o.material?.userData?.heritageMaterial==='shadow');
 if(shadow.length!==1||!meshes.some(o=>o.material?.userData?.palaceGlassV37))throw Error('PRD1 requires source shadow and glass');
 const g=shadow[0].geometry,p=g.attributes.position,pin=evidence.shadowPin;
 if(g.index||p.count%3!==0||Object.keys(g.attributes).sort().join()!==attrNames.slice().sort().join())throw Error('PRD1 native shadow topology');
 // Pin the original two long-face triangles only, independent of world grade.
 const targetOffsets=[];for(const t of pin.targetTriangles){const matches=[];for(let i=0;i<p.count;i+=3){let valid=true;for(let j=0;j<3;j++){const a=local(v.fromBufferAttribute(p,i+j)),b=t.local[j];if(a.some((x,k)=>!near(x,b[k],.00012))){valid=false;break;}}if(valid)matches.push(i);}if(matches.length!==1)throw Error('PRD1 native shadow triangle pin');targetOffsets.push(matches[0]);}
 const openings=r.records.map((b,i)=>({i,b,minX:b.x-b.w*.5+.060,maxX:b.x+b.w*.5-.060,minY:b.lo+(b.hi-b.lo)*.035,maxY:b.lo+(b.hi-b.lo)*.505}));
 return {A,B,u,n,basis,local,openings,shadow:shadow[0],meshes,targetOffsets};
}
function vertex(g,i,local){let a={};for(const k of attrNames){const p=g.attributes[k];a[k]=Array.from({length:p.itemSize},(_,j)=>p.array[i*p.itemSize+j]);}a.xy=local(new T.Vector3(...a.position));return a;}
function lerp(a,b,t){let c={};for(const k of [...attrNames,'xy'])c[k]=a[k].map((x,i)=>x+(b[k][i]-x)*t);return c;}
function split(poly,k,q,sign){const out=[],inside=[];let a=poly.at(-1),d=(a.xy[k]-q)*sign;for(const b of poly){let e=(b.xy[k]-q)*sign;if((d>=0)!==(e>=0)){const c=lerp(a,b,d/(d-e));out.push(c);inside.push(c);}if(e>=0)inside.push(b);else out.push(b);a=b;d=e;}return {inside,out};}
function subtractRect(poly,r){const outs=[];let inside=poly;for(const [k,q,s] of [[0,r.minX,1],[0,r.maxX,-1],[1,r.minY,1],[1,r.maxY,-1]]){if(inside.length<3)break;const x=split(inside,k,q,s);if(x.out.length>=3)outs.push(x.out);inside=x.inside;}return outs;}
function signedArea(a,b,c){return Math.abs((b.xy[0]-a.xy[0])*(c.xy[1]-a.xy[1])-(b.xy[1]-a.xy[1])*(c.xy[0]-a.xy[0]))*.5;}
export function clipPalaceLowerShadow(group){
 const plan=srcPlan(group),orig=plan.shadow.geometry,targets=new Set(plan.targetOffsets),data=Object.fromEntries(attrNames.map(k=>[k,[]]));let removedArea=0,replacementTriangles=0;
 const push=a=>{for(const k of attrNames)data[k].push(...a[k]);};
 for(let i=0;i<orig.attributes.position.count;i+=3){const tr=[0,1,2].map(j=>vertex(orig,i+j,plan.local));if(!targets.has(i)){tr.forEach(push);continue;}
  removedArea+=signedArea(...tr);let pieces=[tr];for(const rect of plan.openings)pieces=pieces.flatMap(p=>subtractRect(p,rect));
  for(const p of pieces)for(let j=1;j+1<p.length;j++){let a=signedArea(p[0],p[j],p[j+1]);if(a<1e-10)continue;removedArea-=a;replacementTriangles++;[p[0],p[j],p[j+1]].forEach(push);}
 }
 const g=new T.BufferGeometry();for(const k of attrNames)g.setAttribute(k,new T.Float32BufferAttribute(data[k],orig.attributes[k].itemSize));g.computeBoundingBox();g.computeBoundingSphere();
 if(!(removedArea>55&&removedArea<90)||replacementTriangles<20)throw Error('PRD1 invalid clip area');
 return {plan,geometry:g,removedArea,replacementTriangles,sourceTri:orig.attributes.position.count/3};
}
function nativeInterior(plan){
 let found={};for(const pin of evidence.interiorMeshPins){const options=plan.meshes.filter(o=>o.material?.color?.getHexString()===pin.color&&o.material?.emissive?.getHexString()===pin.e&&o.geometry.attributes.position.count===pin.verts&&o.material.userData.hn1Material===true);
  if(options.length!==1)throw Error('PRD1 interior material pin '+pin.color);const o=options[0],a=o.geometry.attributes.position,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.count;i++){let p=plan.local(v.fromBufferAttribute(a,i));for(let k=0;k<3;k++){min[k]=Math.min(min[k],p[k]);max[k]=Math.max(max[k],p[k]);}}if([min,max].some((p,j)=>p.some((x,k)=>!near(x,pin.box[j][k],.00015))))throw Error('PRD1 interior geometry pin '+pin.color);found[pin.color]=o;
 }
 return found;
}
const material=(color,emissive,rough=.72,metal=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:0});
export function preparePalaceRetailDisplayV1({heritageGroup,parent=null,enabled=false,mode='dusk',gain=1}={}){
 if(!MODES.has(mode)||!Number.isFinite(gain)||gain<0||gain>1.5)throw Error('PRD1 appearance bounds');
 const dest=parent??heritageGroup?.parent??heritageGroup;
 if(!dest?.isObject3D||dest.getObjectByName('PRD1 Palace retail lower interior'))throw Error('PRD1 invalid/duplicate parent');
 const clip=clipPalaceLowerShadow(heritageGroup),p=clip.plan,interior=nativeInterior(p),shadowOrig=p.shadow.geometry;
 const group=new T.Group();group.name='PRD1 Palace retail lower interior';
 heritageGroup.updateWorldMatrix(true,false);dest.updateWorldMatrix(true,false);
 const world=dest.matrixWorld.clone().invert().multiply(heritageGroup.matrixWorld).multiply(p.basis);
 const backing=material(0x9b7750,0xffbc6d),returns=material(0xa7885d,0xffc77d,.62),gold=material(0xd0b27e,0xffcf90,.38,.35);
 const newMats=[backing,returns,gold],lists=newMats.map(()=>[]);
 const box=(i,x,y,z,w,h,d)=>{let g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);g.applyMatrix4(world);lists[i].push(g);};
 for(const r of p.openings){const {b}=r,H=b.hi-b.lo,cy=b.lo+H*.27;
  // Secondary shallow case-wall behind original shelves, paper and product
  // geometry; physically bounded to native aperture and duplicated only
  // as a new inner liner, not a second facade or flat photo.
  box(0,b.x,cy,-.973,b.w-.18,H*.44,.018);
  for(const k of [-1,1]){
   box(1,b.x+k*(b.w*.44),cy,-.90,.075,H*.43,.14);
   box(2,b.x+k*(b.w*.39),cy,-.875,.024,H*.39,.035);
  }
  box(1,b.x,b.lo+H*.475,-.93,b.w-.22,.055,.10);
 }
 for(let i=0;i<lists.length;i++){const g=mergeGeometries(lists[i]);for(const x of lists[i])x.dispose();g.computeBoundingSphere();g.computeBoundingBox();const m=new T.Mesh(g,newMats[i]);m.name='PRD1 case '+i;group.add(m);}
 // Native paper geometry is unique to these ten lower displays. Partition
 // its original non-indexed triangles by original source registered bay:
 // six/three generic products remain, bright neutral center where N14 shows
 // luminous campaign-space. No photograph, logo or advertisement added.
 const paper=interior.bdb9a8,origPaper=paper.geometry,pg=origPaper.clone(),pa=pg.attributes.position,neutral=paper.material.clone(),cream=paper.material.clone();
 neutral.color.setHex(0xe4ddce);neutral.emissive.setHex(0xfff4e4);
 cream.color.setHex(0xc9ac7d);cream.emissive.setHex(0xffce83);
 pg.clearGroups();let last=null,start=0;for(let i=0;i<pa.count;i+=3){let x=0;for(let j=0;j<3;j++)x+=p.local(v.fromBufferAttribute(pa,i+j))[0]/3;const b=p.openings.find(r=>x>r.b.x-r.b.w/2&&x<r.b.x+r.b.w/2);if(!b)throw Error('PRD1 native paper bay mismatch');const k=b.b.omega?0:1;if(last!==null&&k!==last){pg.addGroup(start,i-start,last);start=i;}last=k;}pg.addGroup(start,pa.count-start,last);
 const strip=interior.e4d2ad,stripMat=strip.material.clone(),face=interior.d9d9d3,faceMat=face.material.clone(),orig={paper:paper.material,strip:strip.material,face:face.material};
 stripMat.emissive.setHex(0xffdca9);faceMat.emissive.setHex(0xfff4e7);
 let live=!!enabled,which=mode,mult=gain,disposed=false;
 function apply(){if(disposed)throw Error('PRD1 disposed');const a=(which==='day'?0:which==='night'?1.12:1)*mult,active=live&&which!=='day'&&mult>0;
  backing.emissiveIntensity=.31*a;returns.emissiveIntensity=.43*a;gold.emissiveIntensity=1.28*a;neutral.emissiveIntensity=2.15*a;cream.emissiveIntensity=.90*a;stripMat.emissiveIntensity=2.25*a;faceMat.emissiveIntensity=.73*a;
  p.shadow.geometry=active?clip.geometry:shadowOrig;paper.geometry=active?pg:origPaper;paper.material=active?[neutral,cream]:orig.paper;strip.material=active?stripMat:orig.strip;face.material=active?faceMat:orig.face;group.visible=active;
 }
 function audit(){return {active:group.visible,enabled:live,mode:which,gain:mult,clippedSourceTriangles:2,originalTargetOffsets:p.targetOffsets,sourceTriangles:clip.sourceTri,clippedTriangles:clip.geometry.attributes.position.count/3,replacementTriangles:clip.replacementTriangles,removedAreaM2:clip.removedArea,bays:p.openings.length,paperGroups:pg.groups.length,interiorDraws:group.children.length,interiorTriangles:group.children.reduce((s,o)=>s+o.geometry.index.count/3,0),source:'N11 N14 relative appearance + native shadow intersection; not measured lighting'};}
 dest.add(group);apply();
 return {group,plan:p,audit,setEnabled(v){live=!!v;apply();return audit();},setMode(v){if(!MODES.has(v))throw Error('PRD1 invalid mode');which=v;apply();return audit();},setGain(v){if(!Number.isFinite(v)||v<0||v>1.5)throw Error('PRD1 invalid gain');mult=v;apply();return audit();},dispose(){if(disposed)return;live=false;apply();group.removeFromParent();clip.geometry.dispose();pg.dispose();for(const o of group.children)o.geometry.dispose();for(const m of [...newMats,neutral,cream,stripMat,faceMat])m.dispose();disposed=true;}};
}
