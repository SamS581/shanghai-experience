// Texture object identity and UV state stay private to each material; only immutable verified image Source is shared.
// THREE r188 WebGLTextures uses Source identity + exact cache key below. Install before any renderer upload.
export const gpuTextureKey=t=>[t.wrapS,t.wrapT,t.wrapR||0,t.magFilter,t.minFilter,t.anisotropy,t.internalFormat,t.format,t.type,t.generateMipmaps,t.mipmapsAutoUpdate,t.premultiplyAlpha,t.flipY,t.unpackAlignment,t.colorSpace].join();
export function ordinaryImageTexture(t){
 const im=t?.image;
 return !!(t?.isTexture&&!t.isDataTexture&&!t.isCubeTexture&&!t.isCompressedTexture&&!t.isVideoTexture&&!t.isRenderTargetTexture&&!t.isExternalTexture&&!t.isCanvasTexture&&!t.isDepthTexture&&(!t.mipmaps||!t.mipmaps.length)&&im?.complete===true&&typeof im.src==='string'&&im.naturalWidth>0&&im.naturalHeight>0);
}
export function normalizedAssetURL(url,base){const u=new URL(url,base);if(u.search||u.hash||!['http:','https:'].includes(u.protocol))return null;return u.href;}
export async function verifyTextureAssets(entries,{base,fetcher=fetch,digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('')}={}){
 const verified=new Map();
 for(const e of entries){const u=normalizedAssetURL(e.path,base);if(!u||new URL(u).origin!==new URL(base).origin||!/^[a-f0-9]{64}$/.test(e.sha256))throw Error('Invalid local texture manifest entry');
  const r=await fetcher(u,{cache:'force-cache'});if(!r.ok||r.redirected)throw Error('Texture verification fetch failed');const data=await r.arrayBuffer(),sha=await digest(data);if(sha!==e.sha256)throw Error('Texture checksum mismatch: '+e.path);
  verified.set(u,{sha256:sha,bytes:data.byteLength});
 }
 return verified;
}
export function createImmutableTexturePool(verified,{renderer=null,base,enabled=false}={}){
 const canonical=new Map(),history=new Set(),adopted=new WeakSet();
 function key(t){if(!ordinaryImageTexture(t))return null;const u=normalizedAssetURL(t.image.currentSrc||t.image.src,base);return verified.get(u)??null;}
 function adopt(t){
  if(adopted.has(t))return t;const e=key(t);if(!e)return t;
  // Must never swap a Source already registered in renderer properties.
  if(renderer?.properties?.get(t)?.__webglInit!==undefined)throw Error('Texture Source adoption after WebGL upload forbidden');
  const im=t.image,k=e.sha256+':'+im.naturalWidth+'x'+im.naturalHeight;
  const prior=canonical.get(k);if(!prior)canonical.set(k,t.source);else if(enabled)t.source=prior;
  adopted.add(t);const record={texture:t,hash:e.sha256,key:k,merged:!!prior&&enabled};history.add(record);t.addEventListener('dispose',()=>history.delete(record));return t;
 }
 function install(TextureLoader){
  const original=TextureLoader.prototype.load;
  function wrapped(url,onLoad,onProgress,onError){return original.call(this,url,t=>{adopt(t);if(onLoad)onLoad(t);},onProgress,onError);}
  TextureLoader.prototype.load=wrapped;
  return ()=>{if(TextureLoader.prototype.load!==wrapped)throw Error('TextureLoader hook ownership changed');TextureLoader.prototype.load=original;};
 }
 function audit(){const bySource=new Map(),potential=new Map();let total=0;for(const h of history){const t=h.texture,image=t.image,w=image.naturalWidth,height=image.naturalHeight,b=Math.ceil(w*height*4*(t.generateMipmaps?4/3:1));const k=gpuTextureKey(t);let keys=bySource.get(t.source);if(!keys)bySource.set(t.source,keys=new Map());keys.set(k,b);potential.set(h.key+':'+k,b);total+=b;}
  const actual=[...bySource.values()].reduce((n,m)=>n+[...m.values()].reduce((a,b)=>a+b,0),0),dedup=[...potential.values()].reduce((n,b)=>n+b,0);return {enabled,eligibleTextureObjects:history.size,distinctSourceObjects:bySource.size,sourceAndGPUKeys:[...bySource.values()].reduce((n,m)=>n+m.size,0),potentialUniqueGPUKeys:potential.size,estimatedPerTextureBytes:total,estimatedCurrentSourceGPUBytes:actual,estimatedSharedSourceGPUBytes:dedup,estimatedPotentialReductionBytes:actual-dedup,limits:'Reference footprint estimate, not allocated VRAM. Distinct sampler/format/color keys remain separate.'};}
 function release(){canonical.clear();history.clear();}return {adopt,install,audit,release};
}
