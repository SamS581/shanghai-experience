import {Texture,TextureLoader} from 'three';

async function verifiedImage(record,signal){
 const response=await fetch(record.path,{signal,redirect:'error',cache:'force-cache'});
 if(!response.ok)throw Error('Surface HTTP '+response.status);
 const bytes=await response.arrayBuffer();
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==record.bytes||hash!==record.sha256)throw Error('Surface integrity mismatch');
 const url=URL.createObjectURL(new Blob([bytes],{type:response.headers.get('content-type')||''}));
 try{
  const image=new Image();image.src=url;await image.decode();
  if(image.naturalWidth!==record.width||image.naturalHeight!==record.height)throw Error('Surface dimensions mismatch');
  return image;
 }finally{URL.revokeObjectURL(url)}
}

// One transaction for the whole family. Each original Texture keeps its UVs,
// sampler and color space. A failed upgrade leaves every current source intact.
export function stageSurfaces(levels,{base,load=verifiedImage,Loader=TextureLoader}={}){
 const retiring=new WeakSet();
 const controller=new AbortController(),jobs=new Map(),groups=new Map();
 let pending=null,closed=false,ready=false,fallbacks=0,failures=0,changed=0;
 for(const {exact,low} of levels){
  const key=new URL(exact.path,base).href;
  if(groups.has(key)||new URL(key).origin!==new URL(base).origin)throw Error('Invalid surface key');
  groups.set(key,{exact,low,live:new Set()});
 }
 function get(record){
  if(closed)return Promise.reject(Error('Disposed surfaces'));
  const key=record.sha256;
  if(!jobs.has(key))jobs.set(key,Promise.resolve().then(()=>load(record,controller.signal)).catch(e=>{jobs.delete(key);throw e}));
  return jobs.get(key);
 }
 const original=Loader.prototype.load;
 function wrapped(url,onLoad,onProgress,onError){
  const key=new URL((this.path||'')+url,base).href,g=groups.get(key);
  if(!g||closed||new URL(this.manager.resolveURL((this.path||'')+url),base).href!==key)
   return original.call(this,url,onLoad,onProgress,onError);
  const texture=new Texture(),manager=this.manager;
  g.live.add(texture);
  texture.addEventListener('dispose',()=>{if(!retiring.has(texture))g.live.delete(texture)});
  manager.itemStart(key);
  get(g.low).catch(()=>{fallbacks++;return get(g.exact)}).then(image=>{
   if(closed||!g.live.has(texture))throw Error('Released surface');
   texture.image=image;texture.needsUpdate=true;onLoad?.(texture);
  }).catch(e=>{manager.itemError(key);onError?.(e)}).finally(()=>manager.itemEnd(key));
  return texture;
 }
 Loader.prototype.load=wrapped;
 function detach(){if(Loader.prototype.load===wrapped)Loader.prototype.load=original}
 function upgrade(){
  if(closed)return Promise.resolve(false);
  if(ready)return Promise.resolve(true);
  if(pending)return pending;
  detach();
  const active=[...groups.values()].filter(g=>g.live.size);
  pending=Promise.all(active.map(g=>get(g.exact))).then(images=>{
   if(closed)return false;
   active.forEach((g,i)=>{
    for(const texture of g.live){
     // WebGL2 texStorage is immutable. Release the old allocation with
     // its original Source still bound before changing the dimensions.
     retiring.add(texture);
     try{texture.dispose()}finally{retiring.delete(texture)}
     texture.image=images[i];texture.needsUpdate=true;changed++;
    }
   });
   ready=true;jobs.clear();return true;
  }).catch(()=>{failures++;return false}).finally(()=>pending=null);
  return pending;
 }
 return {detach,upgrade,audit:()=>({ready,closed,changed,failures,fallbacks,pending:!!pending,
  live:[...groups.values()].reduce((n,g)=>n+g.live.size,0),families:[...groups.values()].filter(g=>g.live.size).length}),
  dispose(){closed=true;detach();controller.abort();jobs.clear();groups.clear()}};
}
