// Exact-content lazy network loader; no downscaling or material/UV changes.
import * as T from 'three';
import {gpuTextureKey} from './texture-source-sharing.js';
const digest=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b))).map(x=>x.toString(16).padStart(2,'0')).join('');
const norm=(url,base)=>{let u;try{u=new URL(url,base)}catch{return null}return u.origin===new URL(base).origin&&['http:','https:'].includes(u.protocol)&&!u.search&&!u.hash?u.href:null};
async function decode(bytes,entry){
 const blob=new Blob([bytes],{type:entry.path.endsWith('.webp')?'image/webp':'application/octet-stream'}),u=URL.createObjectURL(blob),im=new Image();
 try{
  // Exactly the HTMLImageElement path TextureLoader uses; don't create ImageBitmap
  // with different color conversion/premultiply. Await actual load and decode.
  await new Promise((ok,fail)=>{im.onload=ok;im.onerror=()=>fail(Error('Verified texture decode failed'));im.src=u;});
  if(im.decode)await im.decode();
  return im;
 }finally{im.onload=im.onerror=null;URL.revokeObjectURL(u)}
}
export function createPinnedWireTexturePool(entries,{base,renderer=null,managerOnly=null,fetcher=fetch,hash=digest,decodeImage=decode}={}){
 const byURL=new Map(),groups=new Map(),jobs=new Map(),controller=new AbortController(),live=new Map();
 let requested=0,bytesVerified=0,fetches=0,failed=0,decoded=0,unknown=0,sourceShared=0,sourceUploadPreserved=0,completed=0,loadErrors=0,inFlight=0,released=false;
 for(const e of entries){const u=norm(e.path,base);if(!u||!Number.isSafeInteger(e.bytes)||e.bytes<=0||!Number.isSafeInteger(e.width)||!Number.isSafeInteger(e.height)||e.width<=0||e.height<=0||!/^[a-f0-9]{64}$/.test(e.sha256)||byURL.has(u))throw Error('Invalid exact texture manifest');let g=groups.get(e.sha256);if(!g){g={...e,urls:[]};groups.set(e.sha256,g)}if(g.bytes!==e.bytes||g.width!==e.width||g.height!==e.height)throw Error('Inconsistent texture aliases');g.urls.push(u);byURL.set(u,g)}
 // Prefer actual west canonical names where present, then exact alternative aliases.
 for(const g of groups.values())g.urls.sort((a,b)=>Number(b.includes('/heritage-v7/texture/'))-Number(a.includes('/heritage-v7/texture/'))||a.localeCompare(b));
 async function prepare(g){
  let err;for(const url of g.urls){if(controller.signal.aborted)throw Error('Texture pool cancelled');try{
   fetches++;const response=await fetcher(url,{signal:controller.signal,cache:'force-cache'});if(!response.ok||response.redirected)throw Error('Texture fetch failed');const data=await response.arrayBuffer();
   if(data.byteLength!==g.bytes||await hash(data)!==g.sha256)throw Error('Texture integrity mismatch');bytesVerified+=data.byteLength;
   const im=await decodeImage(data,g);if((im.naturalWidth??im.width)!==g.width||(im.naturalHeight??im.height)!==g.height)throw Error('Texture dimension mismatch');
   if(controller.signal.aborted)throw Error('Texture pool cancelled');decoded++;return {image:im,source:new T.TextureSource(im)};
  }catch(e){err=e;failed++}}
  throw err??Error('No verified texture alias');
 }
 function get(g){if(released)return Promise.reject(Error('Texture pool released'));let p=jobs.get(g.sha256);if(!p){p=prepare(g);jobs.set(g.sha256,p);p.catch(()=>{if(jobs.get(g.sha256)===p)jobs.delete(g.sha256)})}return p}
 function install(TextureLoader=T.TextureLoader){
  const original=TextureLoader.prototype.load;
  function wrapped(url,onLoad,onProgress,onError){
   // Preserve custom loading managers and all unknown paths without an extra resolveURL call.
   const raw=(this.path||'')+url;
   if(released||(managerOnly&&this.manager!==managerOnly)||!byURL.has(norm(raw,base))){unknown++;return original.call(this,url,onLoad,onProgress,onError)}
   const resolved=this.manager.resolveURL(raw),g=byURL.get(norm(resolved,base));
   if(!g){unknown++;return original.call(this,url,onLoad,onProgress,onError)}
   requested++;inFlight++;const texture=new T.Texture(),manager=this.manager;let disposed=false;
   texture.addEventListener('dispose',()=>{disposed=true;live.delete(texture)});
   manager.itemStart(resolved);
   get(g).then(({source,image})=>{
    if(disposed)throw Error('Texture disposed during load');
    // Keep an already-uploaded placeholder Source rather than replacing it.
    if(renderer?.properties?.get(texture)?.__webglInit!==undefined){texture.image=image;sourceUploadPreserved++;}else{texture.source=source;sourceShared++}
    texture.needsUpdate=true;live.set(texture,g.sha256);onLoad?.(texture);completed++;
   }).catch(e=>{loadErrors++;try{onError?.(e)}finally{manager.itemError(resolved)}}).finally(()=>{inFlight--;manager.itemEnd(resolved)});
   return texture;
  }
  TextureLoader.prototype.load=wrapped;
  return ()=>{if(TextureLoader.prototype.load!==wrapped)throw Error('TextureLoader hook ownership changed');TextureLoader.prototype.load=original};
 }
 function release(){released=true;controller.abort();jobs.clear();live.clear()}
 function audit(){
  const sources=new Map(),hashKeys=new Map();let total=0;
  for(const [texture,hash] of live){const im=texture.image,w=im.naturalWidth??im.width,h=im.naturalHeight??im.height,b=Math.ceil(w*h*4*(texture.generateMipmaps?4/3:1));const k=gpuTextureKey(texture);let a=sources.get(texture.source);if(!a)sources.set(texture.source,a=new Map());a.set(k,b);hashKeys.set(hash+':'+k,b);total+=b;}
  const bytes=[...sources.values()].reduce((n,a)=>n+[...a.values()].reduce((b,v)=>b+v,0),0);
  return {declaredAliases:byURL.size,uniqueHashes:groups.size,requested,fetches,bytesVerified,decoded,failed,unknown,sourceShared,sourceUploadPreserved,completed,loadErrors,inFlight,live:live.size,release:released,distinctSourceObjects:sources.size,sourceAndGPUKeys:[...sources.values()].reduce((n,a)=>n+a.size,0),potentialUniqueGPUKeys:hashKeys.size,estimatedPerTextureBytes:total,estimatedCurrentSourceGPUBytes:bytes,limits:'Referenced immutable image footprint by Source/sampler key; not resident GPU allocation.'};
 }
 return {install,release,audit};
}

