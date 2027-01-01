import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {bundFrame as b} from './bund-frame.js';
import {removeMappedDongchangProxy} from './skyline-dongchang-remediator.js';
import {ORIGINAL_CITY,PROXY_CITY,FULL_ATLAS_V39,fetchPinned,loadPinnedCity,extractOriginalAtlas,createStagedSkyline} from './skyline-staged-v39.js';
const assets=[ORIGINAL_CITY,PROXY_CITY,FULL_ATLAS_V39];
const available=await Promise.all(assets.map(a=>access(a.path).then(()=>true,()=>false))).then(a=>a.every(Boolean));
const nativeTest=(name,fn)=>test(name,{skip:!available?'restore private exact skyline assets per checkpoint manifest':false},fn);
const original=available?await readFile(ORIGINAL_CITY.path):Buffer.alloc(0),proxy=available?await readFile(PROXY_CITY.path):Buffer.alloc(0),atlas=available?await readFile(FULL_ATLAS_V39.path):Buffer.alloc(0);
const buffers=new Map(assets.map((a,i)=>[a.path.slice(2),[original,proxy,atlas][i]]));
const base='https://example.test/';const digest=async a=>createHash('sha256').update(new Uint8Array(a)).digest('hex');
const copy=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
function fixture(fail=new Set(),calls=[]){return async (url,{signal}={})=>{const key=new URL(url).pathname.slice(1);calls.push(key);if(signal?.aborted)throw new Error('aborted');const b=buffers.get(key);return {ok:!!b&&!fail.has(key),redirected:false,arrayBuffer:async()=>copy(b)}};}
nativeTest('actual pinned original GLB contains the exact full JPEG, no parse on fallback',async()=>{const a=extractOriginalAtlas(copy(original));assert.equal(await digest(a),FULL_ATLAS_V39.sha256);assert.deepEqual(new Uint8Array(a),new Uint8Array(atlas));for(const p of assets)assert.equal((await fetchPinned(p,{base,fetcher:fixture(),hash:digest})).byteLength,p.bytes);await assert.rejects(fetchPinned({...PROXY_CITY,sha256:'bad'},{base,fetcher:fixture(),hash:digest}),/integrity/);});
nativeTest('single source geometry load, exact fallback and cancellation',async()=>{let parsed=0,calls=[];const loader={parseAsync:async()=>({count:++parsed})};
 let r=await loadPinnedCity({base,loader,fetcher:fixture(new Set(),calls),hash:digest});assert.equal(r.kind,'proxy');assert.equal(parsed,1);assert.equal(calls.length,1);
 calls=[];r=await loadPinnedCity({base,loader,fetcher:fixture(new Set([PROXY_CITY.path.slice(2)]),calls),hash:digest});assert.equal(r.kind,'original');assert.equal(parsed,2);assert.equal(calls.length,2);
 const a=new AbortController();a.abort();await assert.rejects(loadPinnedCity({base,loader,signal:a.signal,fetcher:fixture(),hash:digest}),e=>e.name==='AbortError');assert.equal(parsed,2);
});
nativeTest('strict native geometry gate on actual decoded original and certified proxy',async()=>{globalThis.self=globalThis;globalThis.createImageBitmap=async ()=>({width:1,height:1});await MeshoptDecoder.ready;
 let reports=[];for(const [bytes,sha] of [[original,ORIGINAL_CITY.sha256],[proxy,PROXY_CITY.sha256]]){
 const q=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(copy(bytes),base);
 q.scene.rotation.y=Math.PI;q.scene.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);q.scene.updateMatrixWorld(true);
 if(sha===PROXY_CITY.sha256)assert.throws(()=>removeMappedDongchangProxy(q.scene,T,{sourceSHA256:sha,apply:true}),/gate failed/);
 assert.throws(()=>removeMappedDongchangProxy(q.scene,T,{sourceSHA256:'fake',apply:true,allowAtlasProxy:true}),/gate failed/);
 const a=removeMappedDongchangProxy(q.scene,T,{sourceSHA256:sha,apply:true,allowAtlasProxy:sha===PROXY_CITY.sha256});assert.equal(a.total,17153);assert.equal(a.removedFaces.length,22);assert.equal(a.ambiguous,0);assert.ok(a.unchangedAttributes&&a.unchangedOutsideMeshes&&a.unchangedKeptIndices);reports.push(a); }
 assert.deepEqual(reports[0].removedFaces,reports[1].removedFaces);console.log(JSON.stringify({nativeDongchangProof:reports}));
});
function lifecycle({fail=new Set(),calls=[],wait=null,now=()=>100,retryMs=3000}={}){
 const proxyTexture=new T.Texture({width:2048,height:1536}),other=new T.Texture({width:5712,height:4284}),m={map:proxyTexture},retired=[];
 const fetcher=fixture(fail,calls);
 const prepare=async ({fetcher:f,signal,asset,hash})=>{if(wait)await wait;if(signal.aborted)throw Error('aborted');await fetchPinned(asset,{base,fetcher:f,signal,hash});let status='prepared';return {commit(){m.map=other;status='committed'},rollback(){m.map=proxyTexture;status='rollback'},retireProxy(){retired.push(true);status='retired'},audit:()=>({status})}};
 return {q:createStagedSkyline({kind:'proxy',base,renderer:{},proxyTexture,materials:()=>[m],fetcher,hash:digest,prepare,now,retryMs}),m,proxyTexture,other,retired};
}
nativeTest('permission stays false before single-flight, succeeds after direct full texture',async()=>{let release;const wait=new Promise(r=>release=r),calls=[],p=lifecycle({calls,wait});assert.equal(p.q.permit(),false);assert.equal(p.q.audit().status,'preparing');const a=p.q.request(),b=p.q.request();assert.equal(a,b);assert.equal(p.m.map,p.proxyTexture);release();assert.equal(await a,true);assert.equal(p.m.map,p.other);assert.equal(p.retired.length,1);assert.equal(p.q.permit(),true);assert.equal(p.q.audit().attempts,1);assert.equal(calls.length,1)});
nativeTest('texture request falls back to actual verified GLB image without another geometry parse',async()=>{const calls=[],p=lifecycle({calls,fail:new Set([FULL_ATLAS_V39.path.slice(2)])});assert.equal(await p.q.request(),true);assert.equal(p.q.audit().source,'original-glb-extract');assert.deepEqual(calls,[FULL_ATLAS_V39.path.slice(2),ORIGINAL_CITY.path.slice(2)]);assert.equal(p.retired.length,1)});
nativeTest('failure leaves proxy live; cooldown prevents fetch storms; explicit retry recovers',async()=>{const calls=[],fail=new Set([FULL_ATLAS_V39.path.slice(2),ORIGINAL_CITY.path.slice(2)]),p=lifecycle({calls,fail});assert.equal(await p.q.request(),false);assert.equal(p.m.map,p.proxyTexture);assert.equal(p.q.permit(),false);assert.equal(calls.length,2);fail.clear();assert.equal(await p.q.request({retry:true}),true);assert.equal(p.q.permit(),true)});
nativeTest('page cancellation preserves original proxy and rejects progression',async()=>{let release;const p=lifecycle({wait:new Promise(r=>release=r)}),a=p.q.request();p.q.dispose();release();assert.equal(await a,false);assert.equal(p.m.map,p.proxyTexture);assert.equal(p.retired.length,0);assert.equal(p.q.permit(),false);assert.equal(p.q.audit().status,'disposed')});


nativeTest('failed proxy geometry validation disposes detached parsed object before exact original fallback',async()=>{let parsed=0,disposed=0;const loader={parseAsync:async()=>({scene:{traverse(fn){fn({geometry:{dispose(){disposed++}}})}}})};const r=await loadPinnedCity({base,loader,fetcher:fixture(),hash:digest,validate:(g,sha,kind)=>{parsed++;if(kind==='proxy')throw Error('geometry gate rejected');return {ok:true}}});assert.equal(r.kind,'original');assert.equal(parsed,2);assert.equal(disposed,1);assert.deepEqual(r.validation,{ok:true});});
