// Exact, order-preserving submission trim for explicitly selected static meshes.
// No geometry, index, position, material, object, or transform changes.
// Per-render-camera conservative bounds on consecutive original triangles.
// One contiguous draw range (holes in the middle deliberately retained).
import * as T from 'three';

function eligible(o,minTriangles,allowMaterial){
 const g=o.geometry,m=o.material,p=g?.attributes.position;
 if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.isBatchedMesh||!g||!p||p.itemSize!==3||
 !p.isBufferAttribute||p.isInterleavedBufferAttribute||p.normalized||p.gpuType!==T.FloatType||
 !m||Array.isArray(m)||m.transparent||m.transmission>0||m.wireframe||m.displacementMap||
 m.isShaderMaterial||m.isRawShaderMaterial||!allowMaterial(m,o)||
 Object.keys(g.morphAttributes??{}).length||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity)
 return false;
 const n=g.index?.count??p.count;return n%3===0&&n/3>=minTriangles;
}
export function buildStaticRange(mesh,{blockTriangles=2048,minTriangles=8192,allowMaterial=m=>(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)&&!Object.hasOwn(m,'onBeforeCompile')&& !Object.hasOwn(m,'customProgramCacheKey')}={}){
 if(!Number.isInteger(blockTriangles)||blockTriangles<=0||!Number.isInteger(minTriangles)||minTriangles<=0)throw Error('Invalid range size');
 if(!eligible(mesh,minTriangles,allowMaterial))return null;
 const g=mesh.geometry,p=g.attributes.position,index=g.index,n=index?.count??p.count;
 const bounds=[],v=new T.Vector3();let entries=0;
 for(let start=0;start<n;start+=blockTriangles*3){
  const end=Math.min(n,start+blockTriangles*3),box=new T.Box3();
  for(let i=start;i<end;i++){
   const j=index?index.getX(i):i;v.fromBufferAttribute(p,j);
   if(!Number.isInteger(j)||j<0||j>=p.count||!Number.isFinite(v.x+v.y+v.z))throw Error('Invalid source vertex');
   box.expandByPoint(v);entries++;
  }
  // Camera projection uses double-precision CPU planes and float GPU vertices.
  // Add conservative padding; never trim an edge due to numerical roundoff.
  const pad=Math.max(.05,Math.max(...box.min.toArray().map(Math.abs),...box.max.toArray().map(Math.abs))*1e-5);
  box.expandByScalar(pad);bounds.push({start,end,box});
 }
 if(entries!==n||bounds.length<2)return null;
 return {mesh,g,p,index,pVersion:p.version,indexVersion:index?.version,n,bounds};
}
export function staticVisibleRange(record,camera,frustum=new T.Frustum(),matrix=new T.Matrix4()){
 const {mesh,g,p,index,n,bounds}=record;
 if(mesh.geometry!==g||g.attributes.position!==p||g.index!==index||p.version!==record.pVersion||
 index?.version!==record.indexVersion||!camera?.isCamera||camera.isArrayCamera||
 g.drawRange.start!==0||g.drawRange.count!==Infinity)return {start:0,count:n,fallback:true};
 matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld);
 if(!matrix.elements.every(Number.isFinite))return {start:0,count:n,fallback:true};
 frustum.setFromProjectionMatrix(matrix,camera.coordinateSystem,camera.reversedDepth);
 // Nonfinite/degenerate frustum => keep original draw, never hide content.
 if(frustum.planes.some(x=>!Number.isFinite(x.constant+x.normal.lengthSq())||x.normal.lengthSq()<.5))return {start:0,count:n,fallback:true};
 let first=n,last=0,intersections=0;
 for(const b of bounds)if(frustum.intersectsBox(b.box)){first=Math.min(first,b.start);last=Math.max(last,b.end);intersections++;}
 // No visible block: do not submit zero-length call, but ensure a safe fallback if requested by pipeline.
 return {start:intersections?first:0,count:intersections?last-first:0,intersections,fallback:false};
}
export function installStaticRangeCull(renderer,groups,{enabled=false,blockTriangles=2048,minTriangles=8192,allowMaterial,exclude=()=>false}={}){
 if(!renderer?.isWebGLRenderer||typeof renderer.renderBufferDirect!=='function')throw Error('Native WebGL renderer required');
 const records=new Map();for(const root of groups.filter(Boolean))root.traverse(o=>{
  if(records.has(o)||exclude(o))return;const rec=buildStaticRange(o,{blockTriangles,minTriangles,allowMaterial});
  if(rec)records.set(o,rec);
 });
 const original=renderer.renderBufferDirect,frustum=new T.Frustum(),matrix=new T.Matrix4(),perMesh=new Map();
 let active=!!enabled,calls=0,empty=0,source=0,selected=0,fallbacks=0,disposed=false;
 function reset(){calls=empty=source=selected=fallbacks=0;perMesh.clear();}
 function draw(camera,scene,geometry,material,object,group){
  const rec=records.get(object);
  if(!active||!rec||rec.g!==geometry||group||material?.wireframe||material?.displacementMap)return original.apply(this,arguments);
  // Renderer may render a shadow depth pass with different material. Native
  // static positions remain valid; camera is the actual primary/mirror/shadow camera.
  const range=staticVisibleRange(rec,camera,frustum,matrix);
  calls++;source+=rec.n/3;selected+=range.count/3;if(range.fallback)fallbacks++;
  const label=(object.parent?.name||'')+' / '+(object.material?.userData?.heritageMaterial||object.material?.name||object.name||object.material?.type||'unknown');
  const t=perMesh.get(label)??{label,calls:0,sourceTriangles:0,selectedTriangles:0};t.calls++;t.sourceTriangles+=rec.n/3;t.selectedTriangles+=range.count/3;perMesh.set(label,t);
  if(range.fallback)return original.apply(this,arguments);
  if(!range.count){empty++;return;}
  const oldStart=geometry.drawRange.start,oldCount=geometry.drawRange.count;
  // Original drawRange is restored synchronously, including exceptional draw;
  // native ray tests and collision always see the original geometry.
  geometry.setDrawRange(range.start,range.count);
  try{return original.apply(this,arguments)}finally{geometry.setDrawRange(oldStart,oldCount);}
 }
 renderer.renderBufferDirect=draw;
 return {setEnabled(on){active=!!on&&!disposed;reset();},reset,
  audit(){return {enabled:active,sourceMeshes:records.size,blocks:[...records.values()].reduce((n,r)=>n+r.bounds.length,0),sourceReferenceTriangles:[...records.values()].reduce((n,r)=>n+r.n/3,0),calls,empty,sourceTriangles:source,selectedTriangles:selected,skippedTriangles:source-selected,fallbacks,perMesh:[...perMesh.values()].sort((a,b)=>(b.sourceTriangles-b.selectedTriangles)-(a.sourceTriangles-a.selectedTriangles)),addedGeometryBufferBytes:0,scope:'Original ordered ranges; no source index/attribute or persistent drawRange changes. Conservative per-pass bound, not LOD.'}},
  dispose(){if(renderer.renderBufferDirect!==draw)throw Error('Restore nested render wrapper in reverse order');renderer.renderBufferDirect=original;active=false;disposed=true;records.clear();perMesh.clear();}
 };
}
