// Texture-only progressive atlas upgrade; exact native geometry remains in place.
// No mutation of a live Texture.source (Three r188 disposal cache is keyed by Source).
import * as T from 'three';
export const FULL_ATLAS={path:'skyline-atlas-full-exact.jpg',bytes:6939478,sha256:'a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2',width:5712,height:4284};
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
const aborted=signal=>{if(signal?.aborted)throw Object.assign(new Error('Atlas upgrade cancelled'),{name:'AbortError'});};
export function collectAtlasBindings(materials,proxySource){
 const bindings=[],seen=new Set();for(const m of materials){if(!m||seen.has(m))continue;seen.add(m);
  for(const [key,t] of Object.entries(m))if(t?.isTexture&&t.source===proxySource)bindings.push({owner:m,key,old:t,material:m});
  for(const u of Object.values(m.uniforms??{}))if(u?.value?.isTexture&&u.value.source===proxySource)bindings.push({owner:u,key:'value',old:u.value,material:m});
 }
 return bindings;
}
async function matchGLTFDecode(bytes,proxyImage){
 const blob=new Blob([bytes],{type:'image/jpeg'});
 // Exact Three r188 GLTFLoader uses ImageBitmapLoader with no color-space conversion and no premultiply.
 if(typeof ImageBitmap!=='undefined'&&proxyImage instanceof ImageBitmap)return createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
 // Fallback matches GLTFLoader's HTMLImage/TextureLoader route.
 if(typeof HTMLImageElement!=='undefined'&&proxyImage instanceof HTMLImageElement){
  const u=URL.createObjectURL(blob),im=new Image();try{im.src=u;await im.decode();return im;}finally{URL.revokeObjectURL(u);}
 }
 throw Error('Unsupported original GLTF atlas decode path');
}
export async function prepareSkylineAtlasUpgrade({renderer,proxyTexture,materials,asset=FULL_ATLAS,base=location.href,fetcher=fetch,hash=digest,decodeImage=matchGLTFDecode,signal,maxEstimatedIncrementalBytes=160*1024*1024}={}){
 if(!proxyTexture?.isTexture||!proxyTexture.image||!renderer?.initTexture)throw Error('Missing native proxy or renderer');
 const source=proxyTexture.source,bindings=collectAtlasBindings(materials,source);if(!bindings.length)throw Error('No current proxy atlas bindings');
 const unique=[...new Set(bindings.map(b=>b.old))];
 // Conservative per-texture-object upper bound; same Source/cache-key sharing may lower actual allocation.
 const estimatedKeys=new Set();let estimated=0;
 for(const t of unique){const key=[t.wrapS,t.wrapT,t.wrapR||0,t.magFilter,t.minFilter,t.anisotropy,t.internalFormat,t.format,t.type,t.generateMipmaps,t.mipmapsAutoUpdate,t.premultiplyAlpha,t.flipY,t.unpackAlignment,t.colorSpace].join();if(estimatedKeys.has(key))continue;estimatedKeys.add(key);const bpp=t.type===T.FloatType?16:t.type===T.HalfFloatType?8:4;estimated+=Math.ceil(asset.width*asset.height*bpp*(t.generateMipmaps?4/3:1));}
 if(estimated>maxEstimatedIncrementalBytes)throw Error('Atlas upgrade exceeds bounded estimated allocation');
 if(renderer.capabilities?.maxTextureSize&&Math.max(asset.width,asset.height)>renderer.capabilities.maxTextureSize)throw Error('Full atlas exceeds renderer texture limit');
 aborted(signal);const url=new URL(asset.path,base);if(url.origin!==new URL(base).origin||!['https:','http:'].includes(url.protocol))throw Error('Atlas must be approved same-origin HTTP(S)');
 const response=await fetcher(url.href,{signal});if(!response.ok||response.redirected)throw Error('Atlas fetch failed');
 const bytes=await response.arrayBuffer();if(bytes.byteLength!==asset.bytes||await hash(bytes)!==asset.sha256)throw Error('Full atlas integrity mismatch');aborted(signal);
 const image=await decodeImage(bytes,proxyTexture.image),w=image.width??image.naturalWidth,h=image.height??image.naturalHeight;
 if(w!==asset.width||h!==asset.height){image.close?.();throw Error('Decoded atlas dimension mismatch');}
 const fullSource=new T.TextureSource(image),replacement=new Map();let status='prepared';
 try{aborted(signal);for(const t of unique){const n=t.clone();n.source=fullSource;n.needsUpdate=true;replacement.set(t,n);}
  for(const n of replacement.values()){aborted(signal);renderer.initTexture(n);}aborted(signal);
 }catch(e){for(const n of replacement.values())n.dispose();image.close?.();throw e;}
 function validate(expected){for(const b of bindings)if(b.owner[b.key]!==expected(b))throw Error('Atlas binding changed during staging');}
 function commit(){if(status!=='prepared')throw Error('Atlas upgrade not prepared');aborted(signal);validate(b=>b.old);for(const b of bindings)b.owner[b.key]=replacement.get(b.old);status='committed';}
 function rollback(){if(status==='retired')throw Error('Proxy already retired');if(status==='committed'){validate(b=>replacement.get(b.old));for(const b of bindings)b.owner[b.key]=b.old;}if(status==='prepared'||status==='committed'){for(const n of replacement.values())n.dispose();image.close?.();status='rolledback';}}
 // Caller must verify all scene-visible AND inactive source/night material references were supplied.
 // The parser may still hold proxy Source; do not close proxy ImageBitmap implicitly.
 function retireProxy({allReferencesReplaced=false}={}){if(status!=='committed'||!allReferencesReplaced)throw Error('Proxy retirement requires complete binding proof');validate(b=>replacement.get(b.old));for(const t of unique)t.dispose();status='retired';}
 return {commit,rollback,retireProxy,audit:()=>({status,bindings:bindings.length,proxyTextureObjects:unique.length,newGPUKeysEstimated:estimatedKeys.size,estimatedIncrementalRGBABytes:estimated,assetSha256:asset.sha256,dimensions:[w,h]})};
}
