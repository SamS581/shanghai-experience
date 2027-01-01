// Native scene inventory, not a GPU-driver or resident-VRAM measurement.
// Dedupe geometry buffers and texture objects; estimate ordinary RGBA8
// uploads, count actual compressed mip payload bytes when available.
// Renderer info counts actual renderer allocations; private JS arrays may
// include never-uploaded hidden assets. Render targets may not be reachable
// through material uniforms. Never use this as hardware FPS evidence.
export function auditResourceBudget(scene,renderer){
 const geometries=new Set(), materials=new Set(),textures=new Map(),buffers=new Set();
 let meshes=0,visibleMeshes=0,logicalTriangles=0,visibleLogicalTriangles=0,geometryBytes=0,instancedBytes=0;
 function attr(a,instance=false){
  const arr=a?.data?.array??a?.array;if(!arr?.buffer||buffers.has(arr.buffer))return;
  buffers.add(arr.buffer);if(instance)instancedBytes+=arr.buffer.byteLength;else geometryBytes+=arr.buffer.byteLength;
 }
 function texture(t,where){
  if(!t?.isTexture)return;
  let e=textures.get(t);if(!e){const im=t.image??t.source?.data;const face=Array.isArray(im)?im[0]:im;const w=face?.width??0,h=face?.height??0,depth=face?.depth??1;let bytesPerPixel=4;
   // Common HalfFloatType=1016, FloatType=1015. Count approximate RGBA
   // assuming ordinary color targets. Depth/stencil/implementation format
   // can differ; this intentionally errs on the side of an upper estimate.
   if(t.type===1016)bytesPerPixel=8;else if(t.type===1015)bytesPerPixel=16;
   const faces=Array.isArray(im)?im.length:1;
   const comp=t.isCompressedTexture&&t.mipmaps?.every(m=>m.data?.byteLength);
   const mipFactor=t.generateMipmaps&&w&&h?4/3:1;
   const bytes=comp?t.mipmaps.reduce((n,m)=>n+m.data.byteLength,0):Math.ceil(w*h*depth*faces*bytesPerPixel*mipFactor);
   e={name:t.name||'unnamed',width:w,height:h,type:t.type,format:t.format,compressed:!!comp,estimatedBytes:bytes,refs:[]};
   textures.set(t,e);
  }
  if(e.refs.length<6&&!e.refs.includes(where))e.refs.push(where);
 }
 function material(m,group){
  if(!m||materials.has(m))return;materials.add(m);
  const n=m.name||group;
  for(const [key,v] of Object.entries(m)){if(v?.isTexture)texture(v,n+':'+key);}
  for(const [key,u] of Object.entries(m.uniforms??{})){const v=u?.value;if(v?.isTexture)texture(v,n+':uniform:'+key);}
 }
 function walk(o,parentVisible,group){
  const vis=parentVisible&&o.visible;if(o.isMesh){
   meshes++;if(vis)visibleMeshes++;
   const g=o.geometry;
   if(g){const tr=(g.index?.count??g.attributes?.position?.count??0)/3*(o.isInstancedMesh?o.count:1);logicalTriangles+=tr;if(vis)visibleLogicalTriangles+=tr;
    if(!geometries.has(g)){geometries.add(g);attr(g.index);for(const a of Object.values(g.attributes))attr(a);for(const arr of Object.values(g.morphAttributes??{}))for(const a of arr)attr(a);}
   }if(o.isInstancedMesh){attr(o.instanceMatrix,true);attr(o.instanceColor,true);}
   for(const m of [].concat(o.material??[]))material(m,o.name||group);
  }
  for(const c of o.children??[])walk(c,vis,c.name||group);
 }
 walk(scene,true,'scene');texture(scene.background,'background');texture(scene.environment,'environment');
 const list=[...textures.values()].sort((a,b)=>b.estimatedBytes-a.estimatedBytes);
 return {meshObjects:meshes,visibleMeshObjects:visibleMeshes,uniqueGeometries:geometries.size,uniqueMaterials:materials.size,uniqueReferencedTextures:textures.size,logicalTriangles,visibleLogicalTriangles,geometryBufferBytes:geometryBytes,instancedBufferBytes:instancedBytes,estimatedReferencedTextureBytes:list.reduce((n,t)=>n+t.estimatedBytes,0),topTextures:list.slice(0,25),actualRendererAllocations:{...renderer.info.memory},actualLastSubmitted:{...renderer.info.render},notes:'Inventory includes hidden or unuploaded referenced assets; rough format/mip estimates, may omit inaccessible render targets. Not measured resident VRAM or performance. Logical triangles are not frustum-culled; actual submitted includes multiple render passes.'};
}
