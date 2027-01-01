// Exact triangle partition for geographically broad static context batches.
// This is *not* LOD or decimation. Each original triangle and every attribute
// is retained exactly once. Conservative per-chunk bounds allow Three.js to
// cull each render camera (including mirror/probe cameras) independently.
// Do not apply to transparent/blended, skinned, morphing or multi-material
// objects, or to native navigation/route meshes. Baseline remains reversible.
import * as T from 'three';

function eligible(mesh,{minTriangles,minSpan}) {
 const g=mesh.geometry,m=mesh.material;
 if(!mesh.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||!g||!m||Array.isArray(m)||m.transparent||m.transmission>0||g.morphAttributes&&Object.keys(g.morphAttributes).length||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute||a.isGLBufferAttribute))return false;
 const n=g.index?.count??g.attributes.position?.count??0;
 if(n%3||n/3<minTriangles)return false;
 g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3());
 return Math.max(s.x,s.z)>=minSpan;
}

export function partitionStaticMesh(mesh,{cellM=96,minTriangles=256,minSpan=110,axis='xz'}={}) {
 if(!(cellM>0))throw Error('Invalid spatial cell size');
 if(!eligible(mesh,{minTriangles,minSpan}))return null;
 const geom=mesh.geometry,position=geom.attributes.position,raw=position.array,index=geom.index?.array??null,n=index?.length??position.count;
 mesh.updateWorldMatrix(true,false);const e=mesh.matrixWorld.elements,sz=position.itemSize;
 const cells=new Map();const t=(i)=>index?index[i]:i;
 // Assign whole triangles to a cell by centroid. True triangle extent may
 // straddle it; bounding spheres include every vertex (no clipping at cell).
 for(let i=0;i<n;i+=3){
  const a=t(i)*sz,b=t(i+1)*sz,c=t(i+2)*sz;
  const x=(raw[a]+raw[b]+raw[c])/3,y=(raw[a+1]+raw[b+1]+raw[c+1])/3,z=(raw[a+2]+raw[b+2]+raw[c+2])/3;
  const wx=e[0]*x+e[4]*y+e[8]*z+e[12],wz=e[2]*x+e[6]*y+e[10]*z+e[14];
  const key=axis==='z'?`z${Math.floor(wz/cellM)}`:`${Math.floor(wx/cellM)},${Math.floor(wz/cellM)}`;let bucket=cells.get(key);if(!bucket){bucket=[];cells.set(key,bucket);}bucket.push(i);
 }
 if(cells.size<=1)return null;
 const seen=new Uint8Array(n/3),chunks=[];let tri=0,attributeValues=0,sourceVertices=0,actualVertices=0;
 for(const [key,starts] of cells){
  let src=[],dstIndex=[];
  if(index){const map=new Map();for(const i of starts){if(seen[i/3]++)throw Error('Duplicate source triangle');for(let j=0;j<3;j++){const v=t(i+j);let q=map.get(v);if(q===undefined){q=src.length;map.set(v,q);src.push(v);}dstIndex.push(q);}}}
  else for(const i of starts){if(seen[i/3]++)throw Error('Duplicate source triangle');src.push(i,i+1,i+2);}
  const g=new T.BufferGeometry();
  for(const [name,a] of Object.entries(geom.attributes)){
   const C=a.array.constructor,A=new C(src.length*a.itemSize);let q=0;
   for(const v of src)for(let k=0;k<a.itemSize;k++)A[q++]=a.array[v*a.itemSize+k];
   const attr=new T.BufferAttribute(A,a.itemSize,a.normalized);attr.setUsage(a.usage);attr.name=a.name;attr.gpuType=a.gpuType;g.setAttribute(name,attr);
   // Exact audit against the original vertex data (native typed-array values).
   for(let j=0;j<src.length;j++)for(let k=0;k<a.itemSize;k++)if(!Object.is(A[j*a.itemSize+k],a.array[src[j]*a.itemSize+k]))throw Error(`Changed vertex attribute ${name}`);
   attributeValues+=A.length;
  }
  if(index){const A=src.length<=65535?Uint16Array:Uint32Array;g.setIndex(new T.BufferAttribute(new A(dstIndex),1));}
  // Verify exact triangle corner mapping and winding after per-cell remap.
  for(let j=0;j<starts.length;j++)for(let k=0;k<3;k++)if(src[index?dstIndex[3*j+k]:3*j+k]!==t(starts[j]+k))throw Error('Triangle corner remap mismatch');
  g.computeBoundingBox();g.computeBoundingSphere();
  const child=mesh.clone(false);child.geometry=g;child.material=mesh.material;child.name=(mesh.name||'static context')+` [cell ${key}]`;child.frustumCulled=true;child.matrixWorldNeedsUpdate=true;
  chunks.push(child);tri+=starts.length;sourceVertices+=3*starts.length;actualVertices+=src.length;
 }
 if(tri!==n/3||seen.some(x=>x!==1))throw Error('Missing source triangles');
 return {original:mesh,parent:mesh.parent,index:mesh.parent?.children.indexOf(mesh)??-1,chunks,audit:{sourceTriangles:n/3,chunks:chunks.length,triangleCornerSamples:sourceVertices,exactAttributeValues:attributeValues,sourceVertexCount:position.count,chunkVertexCount:actualVertices,exact:true}};
}

export function addStaticContextChunks(groups,{enabled=false,cellM=96,minTriangles=256,minSpan=110,axis='xz',exclude=()=>false}={}){
 const entries=[],meshes=[];for(const group of groups.filter(Boolean))group.traverse(o=>{if(o.isMesh&&!exclude(o))meshes.push(o);});
 for(const mesh of meshes){const rec=partitionStaticMesh(mesh,{cellM,minTriangles,minSpan,axis});if(rec)entries.push(rec);}
 let active=false;
 function putAt(parent,o,i){parent.add(o);const children=parent.children,at=children.indexOf(o);children.splice(at,1);children.splice(Math.min(Math.max(0,i),children.length),0,o);}
 function setEnabled(on){on=!!on;if(on===active)return;
  if(on){for(const r of entries){r.parent.remove(r.original);let i=r.index;for(const c of r.chunks)putAt(r.parent,c,i++);}}
  else{for(const r of entries)for(const c of r.chunks)r.parent.remove(c);for(const r of entries)putAt(r.parent,r.original,r.index);}
  for(const g of groups.filter(Boolean))g.updateMatrixWorld(true);active=on;
 }
 const totals=entries.reduce((a,r)=>{for(const [k,v] of Object.entries(r.audit))if(typeof v==='number')a[k]=(a[k]??0)+v;return a;},{});
 setEnabled(enabled);
 return {setEnabled,audit:()=>({enabled:active,cellM,axis,sourceMeshes:entries.length,...totals,scope:'Exact spatial triangle partition; same attributes, winding, materials, transforms. Excludes blended/animated/route geometry. No LOD or decimation.',exact:true}),entries};
}
