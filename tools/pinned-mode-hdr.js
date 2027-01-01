import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
export const MODE_HDR=Object.freeze({
 day:Object.freeze({bytes:529457,sha256:'3a55c5e28b2f9f2964769285d3e3ceede03dd5a7c29df97da8bc4f2503f8c707'}),
 dusk:Object.freeze({bytes:529457,sha256:'fa77b65318f6a6ddbe542f03ebceb523be0e78ccf1a30ca971e50eabef0b119a'}),
 night:Object.freeze({bytes:529457,sha256:'ef9da45984d422613e0f532ee1c3b46552279386816295d5a2aa66b2c0664075'})
});
const sha=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');
const cancel=()=>Object.assign(Error('Appearance resources disposed or cancelled'),{name:'AbortError'});
const check=s=>{if(s?.aborted)throw cancel()};
export async function fetchModeHDR(mode,{base=location.href,fetcher=fetch,hash=sha,signal}={}){
 const pin=MODE_HDR[mode];if(!Object.hasOwn(MODE_HDR,mode))throw Error('Unknown HDR mode');
 const u=new URL('./private-assets/lighting-v30/derived/'+mode+'-relative.hdr',base);
 if(u.origin!==new URL(base).origin||!['https:','http:'].includes(u.protocol))throw Error('HDR origin mismatch');
 check(signal);const r=await fetcher(u.href,{signal,redirect:'error'});if(!r.ok||r.redirected)throw Error('HDR fetch failed');
 const b=await r.arrayBuffer();check(signal);if(b.byteLength!==pin.bytes||await hash(b)!==pin.sha256)throw Error('HDR integrity mismatch');check(signal);return b;
}
export function createPinnedHDRLoader({renderer,fetcher=fetch,base,hash,loader=()=>new HDRLoader(),makePMREM=r=>new T.PMREMGenerator(r)}={}){
 return async(mode,{signal}={})=>{
  const b=await fetchModeHDR(mode,{base,fetcher,hash,signal});let source=null,pmrem=null,target=null;
  try{
   check(signal);if(renderer.getContext?.()?.isContextLost?.())throw Error('HDR renderer context lost');
   source=loader().createDataTexture(b);source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;
   pmrem=makePMREM(renderer);target=pmrem.fromEquirectangular(source);check(signal);
   if(renderer.getContext?.()?.isContextLost?.())throw Error('HDR renderer context lost');
   const out=target;target=null;return out;
  }finally{target?.dispose();source?.dispose();pmrem?.dispose();}
 };
}
export function createPinnedModeResources({load,modes=['day','dusk','night'],disposeResource=x=>x?.dispose?.(),lifecycle=globalThis}={}){
 if(typeof load!=='function'||modes.length!==new Set(modes).size)throw Error('Invalid deferred mode configuration');
 const allowed=new Set(modes),ready=Object.create(null),pending=new Map(),errors=new Map(),retired=new WeakSet();let closed=false;
 const retire=x=>{if(x&&!retired.has(x)){retired.add(x);disposeResource(x)}};
 const valid=m=>{if(!allowed.has(m))throw Error('Unknown appearance mode '+m);if(closed)throw cancel()};
 function prepare(mode){valid(mode);if(ready[mode])return Promise.resolve(ready[mode]);if(pending.has(mode))return pending.get(mode).work;errors.delete(mode);
  const abort=new AbortController();const entry={abort,work:null};
  entry.work=Promise.resolve().then(()=>{check(abort.signal);return load(mode,{signal:abort.signal})}).then(x=>{
   if(!x)throw Error('Missing mode resource '+mode);if(closed||abort.signal.aborted){retire(x);throw cancel()}ready[mode]=x;return x;
  }).catch(e=>{if(!closed)errors.set(mode,String(e));throw e}).finally(()=>pending.delete(mode));
  pending.set(mode,entry);return entry.work;
 }
 function requireMode(mode){valid(mode);if(!ready[mode])throw Error('Prepare appearance resources before switching to '+mode);return ready[mode];}
 function pagehide(e){if(!e.persisted)dispose()}
 function dispose(){if(closed)return;closed=true;lifecycle?.removeEventListener?.('pagehide',pagehide);for(const x of pending.values())x.abort.abort();for(const mode of Object.keys(ready)){retire(ready[mode]);delete ready[mode]}}
 lifecycle?.addEventListener?.('pagehide',pagehide);
 return {ready,prepare,requireMode,dispose,audit:()=>({loaded:Object.keys(ready),pending:[...pending.keys()],errors:Object.fromEntries(errors),closed,aborted:closed,sourcePins:MODE_HDR})};
}
