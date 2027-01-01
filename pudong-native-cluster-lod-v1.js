// Optional renderer-only exact world-cell culling + native index LOD.
// Original immutable Mesh remains in hierarchy as sole ray target.
// Native attributes and transforms are shared, source triangle order retained.
import * as T from 'three';
import descriptor from './reference/pudong-native-lod-v1.json' with {type:'json'};
const PREFIX='measured_upperLandmarks001',EXCLUDE_NAMES=new Set(['measured_upperLandmarks001_15','measured_upperLandmarks001_16','measured_upperLandmarks001_17','measured_upperLandmarks001_18','measured_upperLandmarks001_19']); // source Dusk planting, parent owns bank optimization
const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength)))).map(x=>x.toString(16).padStart(2,'0')).join('');
export async function decodePudongLodPatchV1(raw,sourceSHA=descriptor.sourceSHA256){
 if(sourceSHA!==descriptor.sourceSHA256)throw Error('Pudong original source SHA mismatch');
 const u=raw instanceof Uint8Array?raw:new Uint8Array(raw);if(u.byteLength!==descriptor.bytes||await sha(u)!==descriptor.sha256)throw Error('Pudong candidate index artifact hash mismatch');
 const result=new Map();for(const e of descriptor.entries){const b=u.slice(e.offsetBytes,e.offsetBytes+e.byteLength);if(await sha(b)!==e.sha256)throw Error('Pudong index slice mismatch');
 const idx=new Uint16Array(e.byteLength/2),dv=new DataView(b.buffer,b.byteOffset,b.byteLength);for(let i=0;i<idx.length;i++){idx[i]=dv.getUint16(i*2,true);if(idx[i]>=e.vertexCount)throw Error('Pudong index out of source range');}result.set(e.meshName,{...e,index:new T.BufferAttribute(idx,1)});}
 return result;
}
export async function loadPudongLodPatchV1(url='./private-assets/pudong-native-lod-v1.uint16',sourceSHA=descriptor.sourceSHA256){const r=await fetch(url);if(!r.ok)throw Error('Pudong LOD private artifact unavailable');return decodePudongLodPatchV1(await r.arrayBuffer(),sourceSHA);}
export async function verifyPudongLodEntry(mesh,entry){
 const g=mesh.geometry;if(mesh.name!==entry.meshName||g.attributes.position.count!==entry.vertexCount||g.index.count!==entry.sourceTriangles*3||await sha(g.index.array)!==entry.sourceIndexSHA256)return false;
 for(const [k,h] of Object.entries(entry.sourceAttributeSHA256))if(!g.attributes[k]||await sha(g.attributes[k].array)!==h)return false;return true;
}
export function nativeWorldPoints(mesh){
 mesh.updateWorldMatrix(true,false);const a=mesh.geometry.attributes.position,p=new Float64Array(a.count*3),box=new T.Box3(),v=new T.Vector3();
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld);p.set(v.toArray(),i*3);box.expandByPoint(v);}return {points:p,box};
}
export function createNativeIndexPlan(index,points,{horizontalM=128,verticalM=64,id='full'}={}){
 if(!index||index.itemSize!==1||index.count%3)throw Error('Native indexed triangles required');const ar=index.array,cells=[],runs=[],map=new Map();let last=null;const count=index.count;
 // World metric, not quantized local bounds. Full triangle belongs to its
 // centroid cell; box encloses EVERY corner, including boundary straddlers.
 for(let i=0;i<count;i+=3){const A=ar[i]*3,B=ar[i+1]*3,C=ar[i+2]*3;if(Math.max(A,B,C)+2>=points.length)throw Error('Index source out of range');
  const x=(points[A]+points[B]+points[C])/3,y=(points[A+1]+points[B+1]+points[C+1])/3,z=(points[A+2]+points[B+2]+points[C+2])/3;
  const key=[Math.floor(x/horizontalM),Math.floor(y/verticalM),Math.floor(z/horizontalM)].join(',');let cell=map.get(key);
  if(!cell){cell={id:cells.length,key,box:new T.Box3(),triangles:0};map.set(key,cell);cells.push(cell);}
  for(const a of [A,B,C]){const xx=points[a],yy=points[a+1],zz=points[a+2];cell.box.min.x=Math.min(cell.box.min.x,xx);cell.box.min.y=Math.min(cell.box.min.y,yy);cell.box.min.z=Math.min(cell.box.min.z,zz);cell.box.max.x=Math.max(cell.box.max.x,xx);cell.box.max.y=Math.max(cell.box.max.y,yy);cell.box.max.z=Math.max(cell.box.max.z,zz);}cell.triangles++;
  if(last&&last.cell===cell.id&&last.start+last.count===i)last.count+=3;else{last={cell:cell.id,start:i,count:3};runs.push(last);}
 }
 for(const c of cells)c.box.expandByScalar(.0001);
 if(cells.reduce((n,x)=>n+x.triangles,0)*3!==count||runs.reduce((n,x)=>n+x.count,0)!==count)throw Error('Native cell gap/duplication');
 return {id,index,cells,runs,triangles:count/3};
}
export function nativeFrustum(camera){return new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);}
export function selectNativeIndexRuns(plan,frustum){
 const vis=plan.cells.map(c=>frustum.intersectsBox(c.box));const runs=plan.runs.filter(r=>vis[r.cell]);return {vis,runs,indexCount:runs.reduce((n,r)=>n+r.count,0),all:vis.every(Boolean),key:plan.id+':'+vis.map(x=>+x).join('')};
}
export function nativeLodMinDistance(camera,viewportHeight,minimum=650){
 if(!camera?.isPerspectiveCamera||!Number.isFinite(viewportHeight)||viewportHeight<=0)return Infinity;
 const proofFocal=descriptor.referenceViewportHeightPx/(2*Math.tan(descriptor.referenceCameraFovDeg*Math.PI/360));
 const actualFocal=Math.abs(camera.projectionMatrix.elements[5])*viewportHeight*.5;if(!Number.isFinite(actualFocal)||actualFocal<=0)return Infinity;
 return minimum*Math.max(1,actualFocal/proofFocal);
}
function defaultHooks(o){return o.onBeforeRender===T.Object3D.prototype.onBeforeRender&&o.onAfterRender===T.Object3D.prototype.onAfterRender&&o.onBeforeShadow===T.Object3D.prototype.onBeforeShadow&&o.onAfterShadow===T.Object3D.prototype.onAfterShadow;}
function eligible(mesh,minTriangles){const m=mesh.material,g=mesh.geometry;
 return mesh.isMesh&&!mesh.isSkinnedMesh&&!mesh.isInstancedMesh&&!mesh.isBatchedMesh&&mesh.name.startsWith(PREFIX)&&!EXCLUDE_NAMES.has(mesh.name)&&!String(m?.name).startsWith('Dusk planting')&&mesh.visible&&mesh.parent&&mesh.children.length===0&&mesh.frustumCulled&&defaultHooks(mesh)&&mesh.raycast===T.Mesh.prototype.raycast&&!Array.isArray(m)&&m&&!m.transparent&&m.depthTest&&m.depthWrite&&!m.wireframe&&!(m.transmission>0)&&g?.index&&g.index.count/3>=minTriangles&&!g.groups.length&&g.drawRange.start===0&&(g.drawRange.count===Infinity||g.drawRange.count===g.index.count)&&!Object.values(g.attributes).some(a=>a.isGLBufferAttribute)&&!Object.keys(g.morphAttributes??{}).length;
}
export async function installPudongNativeClusterLodV1(group,{sourceSHA,patches=null,enabled=false,horizontalM=128,verticalM=64,minTriangles=512,nativeAudit=false,cluster=true}={}){
 if(sourceSHA!==descriptor.sourceSHA256)throw Error('Expected exact verified original Pudong GLB base SHA');
 group.updateMatrixWorld(true);const meshes=[];group.traverse(o=>{if(eligible(o,minTriangles))meshes.push(o);});
 const records=[],skips=[];let active=false;const viewport=new T.Vector4(),cameraWorld=new T.Vector3();
 for(const mesh of meshes){const geom=mesh.geometry,{points,box}=nativeWorldPoints(mesh),full=createNativeIndexPlan(geom.index,points,{horizontalM,verticalM,id:'full'}),patch=patches?.get(mesh.name);
  let lod=null;if(patch){if(await verifyPudongLodEntry(mesh,patch))lod=createNativeIndexPlan(patch.index,points,{horizontalM,verticalM,id:'lod'});else skips.push({mesh:mesh.name,reason:'LOD source attr/index hash changed, exact cluster only'});}
  if((full.cells.length<=1||!cluster)&&!lod)continue;
  const renderGeom=new T.BufferGeometry();for(const [k,a] of Object.entries(geom.attributes))renderGeom.setAttribute(k,a);renderGeom.setIndex(geom.index);if(!geom.boundingBox)geom.computeBoundingBox();if(!geom.boundingSphere)geom.computeBoundingSphere();renderGeom.boundingBox=geom.boundingBox.clone();renderGeom.boundingSphere=geom.boundingSphere.clone();
  const clone=mesh.clone(false);clone.name=mesh.name+' [native exact cluster render]';clone.geometry=renderGeom;Object.defineProperty(clone,'material',{get:()=>mesh.material,configurable:true,enumerable:true});clone.raycast=()=>{};clone.visible=true;
  const dynamic=new T.BufferAttribute(new geom.index.array.constructor(geom.index.count),1);dynamic.setUsage(T.DynamicDrawUsage);
  const rec={original:mesh,clone,parent:mesh.parent,geometry:geom,box,points:nativeAudit?points:null,full,lod,patch,dynamic,last:null,visible:mesh.visible,index:mesh.parent.children.indexOf(mesh),uploads:0,uploadBytes:0,renderUses:0,lastUse:null};records.push(rec);
  function select(camera,height){camera.getWorldPosition(cameraWorld);const use=lod&&box.distanceToPoint(cameraWorld)>=nativeLodMinDistance(camera,height,patch.minimumDistanceM)?lod:full;const subset=cluster?selectNativeIndexRuns(use,nativeFrustum(camera)):{vis:use.cells.map(()=>true),runs:use.runs,indexCount:use.index.count,all:true,key:use.id+':all'};return {use,subset};}
  rec.select=select;
  function setFull(){renderGeom.setIndex(geom.index);renderGeom.setDrawRange(0,geom.index.count);rec.last=null;}
  rec.setFull=setFull;
  clone.onBeforeShadow=()=>setFull(); // never approximate native shadows
  clone.onBeforeRender=(renderer,scene,camera)=>{
   if(mesh.geometry!==geom)throw Error('Native original geometry changed while cluster active');
   const height=renderer.getCurrentViewport(viewport).w;
   const {use,subset}=select(camera,height);rec.renderUses++;rec.lastUse={plan:use.id,submittedTriangles:subset.indexCount/3,cells:subset.vis.filter(Boolean).length,total:use.cells.length};
   if(subset.all){renderGeom.setIndex(use.index);renderGeom.setDrawRange(0,use.index.count);rec.last=null;return;}
   if(rec.last!==subset.key){let n=0;for(const run of subset.runs){dynamic.array.set(use.index.array.subarray(run.start,run.start+run.count),n);n+=run.count;}if(n!==subset.indexCount)throw Error('Native index subset count mismatch');if(n){dynamic.clearUpdateRanges();dynamic.addUpdateRange(0,n);dynamic.needsUpdate=true;rec.uploads++;rec.uploadBytes+=n*dynamic.array.BYTES_PER_ELEMENT;}rec.last=subset.key;}
   renderGeom.setIndex(dynamic);renderGeom.setDrawRange(0,subset.indexCount);
  };
  // Exact source transform/buffer references remain untouched.
 }
 function put(parent,obj,i){parent.add(obj);const l=parent.children,at=l.indexOf(obj);l.splice(at,1);l.splice(Math.min(Math.max(0,i),l.length),0,obj);}
 function setEnabled(on){on=!!on;if(on===active)return active;
  if(on){for(const r of records){if(r.original.parent!==r.parent||r.original.visible!==r.visible)throw Error('Native source visibility changed before activation');r.original.visible=false;put(r.parent,r.clone,r.parent.children.indexOf(r.original)+1);}}
  else{for(const r of records){r.parent.remove(r.clone);r.original.visible=r.visible;r.setFull();}}
  group.updateMatrixWorld(true);active=on;return active;
 }
 function audit(){return {enabled:active,sourceSHA,sourceMeshes:records.length,sourceTriangles:records.reduce((n,r)=>n+r.full.triangles,0),candidateTriangles:records.reduce((n,r)=>n+(r.lod?.triangles??r.full.triangles),0),sourceCells:records.reduce((n,r)=>n+r.full.cells.length,0),sourceRuns:records.reduce((n,r)=>n+r.full.runs.length,0),dynamicIndexCapacityBytes:records.reduce((n,r)=>n+r.dynamic.array.byteLength,0),lodIndexBytes:records.reduce((n,r)=>n+(r.lod?.index.array.byteLength??0),0),readonlyWorldPointBytes:records.reduce((n,r)=>n+(r.points?.byteLength??0),0),nativeAudit,cluster,lodMeshes:records.filter(r=>r.lod).map(r=>r.original.name),skips,uploads:records.reduce((n,r)=>n+r.uploads,0),uploadBytes:records.reduce((n,r)=>n+r.uploadBytes,0),lastUses:records.map(r=>({name:r.original.name,...r.lastUse})),scope:'Exact native full source triangle order for frustum culling; optional qualified index-only distance LOD; unchanged source ray targets and all native vertex buffers, no bank planting.'};}
 function dispose(){setEnabled(false);for(const r of records){
 // Do not let Three dispose source-shared vertex or native index buffers.
 // Owned dynamic index/clone VAO can be released; optional static LOD GPU
 // cache is reclaimed at renderer/scene teardown, not source mutation.
 const g=r.clone.geometry;for(const k of Object.keys(g.attributes))g.deleteAttribute(k);
 g.setIndex(r.dynamic);g.dispose();
}}
 setEnabled(enabled);return {records,setEnabled,audit,dispose};
}
