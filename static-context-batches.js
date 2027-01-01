// Conservative renderer-only exact context batching. Requires Three r188 WebGLMultiDraw.
// Keep the original invisible Mesh in its parent for exact ray identity/support.
// Only ordinary opaque MeshStandard/Physical materials w/default hooks; no nav/ground.
import * as T from 'three';
import {partitionStaticMesh} from './static-context-chunks.js';

export function supportsContextBatching(renderer){
 return !!renderer?.isWebGLRenderer && renderer.extensions?.has('WEBGL_multi_draw')===true;
}
function defaultHooks(o){
 return o.onBeforeRender===T.Object3D.prototype.onBeforeRender
 && o.onAfterRender===T.Object3D.prototype.onAfterRender
 && o.onBeforeShadow===T.Object3D.prototype.onBeforeShadow
 && o.onAfterShadow===T.Object3D.prototype.onAfterShadow;
}
function permitted(mesh){
 const m=mesh.material,g=mesh.geometry;
 if(mesh.isMesh!==true||mesh.isBatchedMesh||mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.children.length||!mesh.parent||!mesh.visible||!m||Array.isArray(m)||!g||!defaultHooks(mesh)||mesh.raycast!==T.Mesh.prototype.raycast||mesh.customDepthMaterial||mesh.customDistanceMaterial||m.transparent||m.transmission>0||m.wireframe||!m.depthTest||!m.depthWrite||m.blending!==T.NormalBlending||m.stencilWrite||m.polygonOffset||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)||mesh.matrixWorld.determinant()<=0)return false;
 return !Object.values(g.attributes).some(a=>!(a.array instanceof Float32Array)||a.normalized||a.gpuType!==T.FloatType||a.isInterleavedBufferAttribute||a.isGLBufferAttribute);
}
function exactBatch(rec){
 const {original,chunks}=rec,m=original.material;
 const vertices=chunks.reduce((n,c)=>n+c.geometry.attributes.position.count,0);
 const indices=chunks.reduce((n,c)=>n+(c.geometry.index?.count??0),0);
 const batch=new T.BatchedMesh(chunks.length,vertices,indices||vertices*2,m);
 batch.name=(original.name||'Context mesh')+' [exact context BatchedMesh]';
 batch.position.copy(original.position);batch.quaternion.copy(original.quaternion);batch.scale.copy(original.scale);
 batch.matrix.copy(original.matrix);batch.matrixAutoUpdate=original.matrixAutoUpdate;
 batch.matrixWorldAutoUpdate=original.matrixWorldAutoUpdate;
 batch.layers.mask=original.layers.mask;batch.renderOrder=original.renderOrder;
 batch.castShadow=original.castShadow;batch.receiveShadow=original.receiveShadow;
 batch.frustumCulled=original.frustumCulled;batch.perObjectFrustumCulled=true;batch.sortObjects=false;
 // The original remains in the hierarchy and is the sole collision/raycast target.
 // Raycaster ignores Object3D.visible for native Mesh.raycast; render-only batch is deliberately not a second hit.
 batch.raycast=()=>{};
 let exactAttributeValues=0,exactIndexValues=0,triangleCount=0;
 const ident=new T.Matrix4(),check=new T.Matrix4();
 for(const child of chunks){
  const g=child.geometry,gid=batch.addGeometry(g),iid=batch.addInstance(gid),range=batch.getGeometryRangeAt(gid);
  batch.setMatrixAt(iid,ident);batch.getMatrixAt(iid,check);if(!check.equals(ident))throw Error('Nonidentity batch instance');
  if(range.vertexCount!==g.attributes.position.count||range.count!==(g.index?.count??g.attributes.position.count))throw Error('Batched range mismatch');
  for(const [name,a] of Object.entries(g.attributes)){
   const d=batch.geometry.attributes[name];if(!d||d.itemSize!==a.itemSize||d.normalized!==a.normalized||d.array.constructor!==a.array.constructor||d.gpuType!==a.gpuType)throw Error('Attribute contract mismatch');
   const start=range.vertexStart*a.itemSize;
   for(let j=0;j<a.array.length;j++)if(!Object.is(a.array[j],d.array[start+j]))throw Error('Batched attribute value changed');
   exactAttributeValues+=a.array.length;
  }
  if(g.index){for(let j=0;j<g.index.count;j++)if(batch.geometry.index.getX(range.indexStart+j)-range.vertexStart!==g.index.getX(j))throw Error('Batched index changed');exactIndexValues+=g.index.count;}
  triangleCount+=range.count/3;
  const box=batch.getBoundingBoxAt(gid,new T.Box3()),sphere=batch.getBoundingSphereAt(gid,new T.Sphere());if(!box.equals(g.boundingBox)||!sphere.equals(g.boundingSphere))throw Error('Batched bounds changed');
 }
 if(triangleCount!==rec.audit.sourceTriangles)throw Error('Triangle count changed');
 batch.computeBoundingBox();batch.computeBoundingSphere();
 const audit={...rec.audit,batchedMeshes:1,exactBatchAttributeValues:exactAttributeValues,exactBatchIndexValues:exactIndexValues,batchBytes:Object.values(batch.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(batch.geometry.index?.array.byteLength??0),sourceBytes:Object.values(original.geometry.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(original.geometry.index?.array.byteLength??0)};
 for(const c of chunks)c.geometry.dispose();
 return {original,parent:rec.parent,batch,audit,visible:original.visible};
}
export function addStaticContextBatches(groups,{renderer=null,enabled=false,cellM=96,minTriangles=12000,minSpan=110,axis='xz',exclude=()=>false,maxBatchBytes=96*1024*1024,nativeAudit=false}={}){
 const supported=supportsContextBatching(renderer);
 if(!supported&&!nativeAudit)return {entries:[],setEnabled:()=>false,audit:()=>({enabled:false,supported:false,reason:'WEBGL_multi_draw unavailable; preserve original geometry, avoid per-chunk draw fallback.'})};
 const meshes=[],seen=new Set();for(const g of groups.filter(Boolean))g.traverse(o=>{if(o.isMesh&&!seen.has(o)&&!exclude(o)){seen.add(o);meshes.push(o);}});
 const entries=[],skipped=[];let allocated=0;
 for(const mesh of meshes){
  mesh.updateWorldMatrix(true,false);if(!permitted(mesh)){skipped.push({mesh:mesh.uuid,reason:'ineligible material/geometry/object'});continue;}
  let rec=partitionStaticMesh(mesh,{cellM,minTriangles,minSpan,axis});if(!rec)continue;
  const estimate=rec.chunks.reduce((n,c)=>n+Object.values(c.geometry.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(c.geometry.index?.count??0)*4,0);
  if(allocated+estimate>maxBatchBytes){for(const c of rec.chunks)c.geometry.dispose();skipped.push({mesh:mesh.uuid,reason:'bounded additional geometry memory'});continue;}
  const entry=exactBatch(rec);entries.push(entry);allocated+=entry.audit.batchBytes;
 }
 let active=false;
 function setEnabled(on){on=!!on;if(on&&!supported&&!nativeAudit)return false;if(on===active)return active;
  if(on){for(const e of entries){if(e.original.parent!==e.parent||e.original.visible!==e.visible)throw Error('Original context state changed before batch activation');}
   for(const e of entries){e.original.visible=false;e.parent.add(e.batch);}
  }else for(const e of entries){e.parent.remove(e.batch);e.original.visible=e.visible;}
  for(const g of groups.filter(Boolean))g.updateMatrixWorld(true);active=on;return active;
 }
 function audit(){const totals=entries.reduce((a,e)=>{for(const [k,v] of Object.entries(e.audit))if(typeof v==='number')a[k]=(a[k]??0)+v;return a;},{});return {enabled:active,supported,nativeAudit,axis,cellM,minTriangles,minSpan,sourceMeshes:entries.length,skipped,additionalGeometryBytes:allocated,...totals,scope:'Southern/context visual-only exact triangle partition. No LOD or deletion; native original remains sole ray target.'};}
 function dispose(){setEnabled(false);for(const e of entries)e.batch.dispose();}
 setEnabled(enabled);
 return {entries,setEnabled,audit,dispose};
}
