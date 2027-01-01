import {FULL_ATLAS,prepareSkylineAtlasUpgrade,collectAtlasBindings} from './skyline-atlas-upgrade.js';
export const ORIGINAL_CITY=Object.freeze({path:'./private-assets/pudong-architectural-heroes-meshopt.glb',bytes:9795672,sha256:'71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'});
export const PROXY_CITY=Object.freeze({path:'./staged-skyline-assets/skyline-atlas-lod-2048.glb',bytes:3565992,sha256:'274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9'});
export const FULL_ATLAS_V39=Object.freeze({...FULL_ATLAS,path:'./staged-skyline-assets/skyline-atlas-full-exact.jpg'});
const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
const cancellation=()=>Object.assign(Error('Skyline stage cancelled'),{name:'AbortError'});
const cancelled=s=>{if(s?.aborted)throw cancellation()};
function urlOf(path,base){const u=new URL(path,base);if(u.origin!==new URL(base).origin||!['http:','https:'].includes(u.protocol))throw Error('Skyline origin mismatch');return u.href}
export async function fetchPinned(asset,{base,signal,fetcher=fetch,hash=digest}={}){
 cancelled(signal);const r=await fetcher(urlOf(asset.path,base),{signal});if(!r.ok||r.redirected)throw Error('Skyline fetch failed');
 const bytes=await r.arrayBuffer();cancelled(signal);if(bytes.byteLength!==asset.bytes||await hash(bytes)!==asset.sha256)throw Error('Skyline integrity mismatch');cancelled(signal);return bytes;
}
export async function loadPinnedCity({base,loader,validate=null,signal,fetcher=fetch,hash=digest}={}){
 let proxyError=null;for(const [kind,asset] of [['proxy',PROXY_CITY],['original',ORIGINAL_CITY]]){
  let gltf=null;try{const bytes=await fetchPinned(asset,{base,signal,fetcher,hash});gltf=await loader.parseAsync(bytes,new URL('.',urlOf(asset.path,base)).href);cancelled(signal);const validation=validate?await validate(gltf,asset.sha256,kind):null;cancelled(signal);return {gltf,kind,sha256:asset.sha256,proxyError,validation};}
  catch(e){if(gltf)disposeUnattachedGLTF(gltf);if(signal?.aborted||e.name==='AbortError')throw e;if(kind==='original')throw new Error('Both verified skyline sources failed',{cause:e});proxyError=String(e);}
 }
}
function disposeUnattachedGLTF(gltf){const geo=new Set(),mats=new Set(),tex=new Set();gltf?.scene?.traverse(o=>{if(o.geometry)geo.add(o.geometry);for(const m of [].concat(o.material||[]))mats.add(m)});for(const m of mats)for(const t of Object.values(m))if(t?.isTexture)tex.add(t);for(const t of tex)t.dispose();for(const m of mats)m.dispose();for(const g of geo)g.dispose();}
export function extractOriginalAtlas(bytes){
 const d=new DataView(bytes);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==bytes.byteLength||d.getUint32(16,true)!==0x4e4f534a)throw Error('Invalid original city GLB');
 const jsize=d.getUint32(12,true),bin=20+jsize;if(d.getUint32(bin+4,true)!==0x004e4942||bin+8+d.getUint32(bin,true)!==bytes.byteLength)throw Error('Invalid original city BIN');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,jsize))),im=j.images?.[3],v=j.bufferViews?.[im?.bufferView];if(im?.mimeType!=='image/jpeg'||v?.buffer!==0||v.byteLength!==FULL_ATLAS.bytes||bin+8+(v.byteOffset||0)+v.byteLength>bytes.byteLength)throw Error('Exact atlas view missing');
 return bytes.slice(bin+8+(v.byteOffset||0),bin+8+(v.byteOffset||0)+v.byteLength);
}
// One-flight lifecycle. Proxy remains live on failure/cancellation, no invisible unload.
// Network fallback extracts the JPEG from verified original GLB bytes, never parses another geometry.
export function createStagedSkyline({kind,base,renderer,proxyTexture,materials,fetcher=fetch,hash=digest,prepare=prepareSkylineAtlasUpgrade,now=()=>performance.now(),retryMs=3000}={}){
 if(!['original','proxy'].includes(kind))throw Error('Invalid skyline stage');
 let status=kind==='original'?'ready':'proxy',error=null,source=kind==='original'?'original-glb':null,flight=null,abort=null,attempts=0,retryAt=0,upgradeAudit=null,disposed=false;
 async function attempt(signal){
  for(const candidate of ['separate-atlas','original-glb-extract']){
   let swap;
   try{
    let f=fetcher;
    if(candidate==='original-glb-extract'){const original=await fetchPinned(ORIGINAL_CITY,{base,signal,fetcher,hash}),atlas=extractOriginalAtlas(original);await verifyAtlas(atlas,hash);f=async()=>({ok:true,redirected:false,arrayBuffer:async()=>atlas});}
    swap=await prepare({renderer,proxyTexture,materials:materials(),asset:FULL_ATLAS_V39,base,signal,fetcher:f,hash});
    cancelled(signal);swap.commit();if(collectAtlasBindings(materials(),proxyTexture.source).length!==0)throw Error('Incomplete staged atlas bindings');
    swap.retireProxy({allReferencesReplaced:true});upgradeAudit=swap.audit();source=candidate;status='ready';error=null;return true;
   }catch(e){if(swap){try{swap.rollback()}catch{}}if(signal.aborted||disposed)throw cancellation();error=String(e);}
  }
  return false;
 }
 async function verifyAtlas(bytes,hash){if(bytes.byteLength!==FULL_ATLAS.bytes||await hash(bytes)!==FULL_ATLAS.sha256)throw Error('Atlas extraction integrity mismatch')}
 function request({retry=false}={}){
  if(disposed)return Promise.resolve(false);if(status==='ready')return Promise.resolve(true);if(flight)return flight;
  if(!retry&&now()<retryAt)return Promise.resolve(false);status='preparing';attempts++;abort=new AbortController();const signal=abort.signal;
  flight=attempt(signal).catch(e=>{error=String(e);return false}).then(ok=>{if(!ok&&!disposed){status='proxy';retryAt=now()+retryMs;}return ok&&!disposed;}).finally(()=>{flight=null;abort=null;});
  return flight;
 }
 function permit(){if(status==='ready'&&!disposed)return true;void request();return false;}
 function dispose(){disposed=true;abort?.abort();status='disposed';}
 return {request,permit,dispose,audit:()=>({kind,status,source,attempts,error,upgradeAudit,ready:status==='ready'&&!disposed})};
}

