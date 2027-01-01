// Estimate only discovered, actually created WebGL texture allocations.
// Uses native renderer.properties texture handles to deduplicate shared
// immutable Source+sampler uploads. Not hardware-resident VRAM.
export function auditUploadedTextureHandles(scene,renderer){
 const discovered=new Map(),handles=new Map(),withNoHandle=[],unestimated=[];
 function add(t,ref){
  if(!t?.isTexture)return;const list=discovered.get(t)??[];if(list.length<8&&!list.includes(ref))list.push(ref);discovered.set(t,list);
 }
 function fromMaterial(m,ref){if(!m)return;for(const [k,v] of Object.entries(m))if(v?.isTexture)add(v,ref+':'+k);
  for(const [k,u] of Object.entries(m.uniforms??{})){if(u?.value?.isTexture)add(u.value,ref+':uniform:'+k);else if(Array.isArray(u?.value))for(const v of u.value)add(v,ref+':uniform:'+k);}
 }
 scene.traverse(o=>{for(const m of [].concat(o.material??[]))fromMaterial(m,o.name||m.name||o.parent?.name||o.type);});
 add(scene.background,'scene:background');add(scene.environment,'scene:environment');
 const props=renderer.properties;
 if(!props?.has||!props?.get)throw Error('Native renderer texture properties unavailable');
 function bytes(t){
  const source=t.image??t.source?.data;
  const face=Array.isArray(source)?source[0]:source;
  const width=face?.width??face?.videoWidth,height=face?.height??face?.videoHeight,depth=face?.depth??1;
  if(t.isCompressedTexture&&t.mipmaps?.length&&t.mipmaps.every(m=>m.data?.byteLength!=null)){
   return {estimate:t.mipmaps.reduce((s,m)=>s+m.data.byteLength,0),basis:'explicit compressed/native mip payload',width,height};
  }
  if(!Number.isFinite(width*height*depth)||width<=0||height<=0||depth<=0)return null;
  // Conservative full RGBA size; packed, depth and driver-specific
  // formats can differ. Mip chain computed exactly in integer dimensions.
  const rgbaBpp=t.type===1016?8:t.type===1015?16:4,faces=Array.isArray(source)?source.length:1;
  let w=width,h=height,d=depth,texels=w*h*d;
  if(t.generateMipmaps)while(w>1||h>1||(t.isData3DTexture&&d>1)){w=Math.max(1,w>>1);h=Math.max(1,h>>1);d=t.isData3DTexture?Math.max(1,d>>1):d;texels+=w*h*d;if(w===1&&h===1&&!t.isData3DTexture)break}
  return {estimate:texels*faces*rgbaBpp,basis:'conservative RGBA/mip dimensions',width,height};
 }
 for(const [t,refs] of discovered){
  const properties=props.has(t)?props.get(t):null,h=properties?.__webglTexture;
  if(!h){withNoHandle.push({name:t.name||'unnamed',refs});continue;}
  const shape=bytes(t);let entry=handles.get(h);
  if(!entry){entry={textureObjects:0,estimate:0,unknown:0,estimates:new Set(),basis:new Set(),refs:[],dims:new Set()};handles.set(h,entry);}
  entry.textureObjects++;
  if(!shape){entry.unknown++;unestimated.push({name:t.name||'unnamed',refs});}
  else{entry.estimate=Math.max(entry.estimate,shape.estimate);entry.estimates.add(shape.estimate);entry.basis.add(shape.basis);entry.dims.add(shape.width+'x'+shape.height);}
  for(const ref of refs)if(entry.refs.length<12&&!entry.refs.includes(ref))entry.refs.push(ref);
 }
 const list=[...handles.values()].map(x=>({...x,estimates:[...x.estimates],basis:[...x.basis],dims:[...x.dims]})).sort((a,b)=>b.estimate-a.estimate);
 return {sceneReferencedTextureObjects:discovered.size,uploadedReferencedTextureObjects:list.reduce((n,x)=>n+x.textureObjects,0),uniqueDiscoveredWebGLTextureHandles:list.length,rendererMemoryTextureCount:renderer.info.memory.textures,undiscoveredRendererTextureCount:renderer.info.memory.textures-list.length,conservativeDiscoveredUploadedBytes:list.reduce((n,x)=>n+x.estimate,0),sharedTextureObjects:list.reduce((n,x)=>n+x.textureObjects-1,0),conflictingHandleEstimates:list.filter(x=>x.estimates.length>1).length,unestimatedTextureObjects:unestimated.length,topHandles:list.slice(0,25),unestimated:unestimated.slice(0,12),notes:'Estimates for discoverable referenced native WebGL handles, deduplicated by handle identity. Unreferenced internal/post/decoder resources may not be discovered; handle existence is not physical VRAM residency. Missing dimensions and conflicting per-handle estimates are explicit.'};
}
