import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {guardSkylineAtlasPrepare} from './skyline-atlas-context-guard.js';import {prepareSkylineAtlasUpgrade} from '../skyline-atlas-upgrade.js';
// Actual stage algorithm with small image/texture fixtures. No GPU framebuffer or actual context loss.
const base='https://example.test/',asset={path:'a.jpg',bytes:3,sha256:'testsha',width:4,height:4};
function fixture(){let lost=false,closed=0,uploaded=0,lossAtUpload=false,lossAtDecode=false;const proxy=new T.Texture({width:2,height:2}),material={map:proxy};let proxyDisposed=0,fullDisposed=0;proxy.addEventListener('dispose',()=>proxyDisposed++);
 const renderer={getContext:()=>({isContextLost:()=>lost}),capabilities:{maxTextureSize:100},initTexture(t){uploaded++;t.addEventListener('dispose',()=>fullDisposed++);if(lossAtUpload)lost=true}};
 const opts={renderer,proxyTexture:proxy,materials:[material],asset,base,hash:async()=>asset.sha256,fetcher:async()=>({ok:true,redirected:false,arrayBuffer:async()=>new ArrayBuffer(3)}),decodeImage:async()=>{if(lossAtDecode)lost=true;return {width:4,height:4,close(){closed++}}}};
 return {proxy,material,opts,loss:()=>lost=true,lossDuringUpload:()=>lossAtUpload=true,lossDuringDecode:()=>lossAtDecode=true,counters:()=>[uploaded,closed,proxyDisposed,fullDisposed]};
}
const prepare=guardSkylineAtlasPrepare(prepareSkylineAtlasUpgrade);
test('lost context before stage, during decode or upload leaves proxy unchanged and cleans candidate',async()=>{
 for(const phase of ['before','decode','upload']){
 const f=fixture();if(phase==='before')f.loss();else if(phase==='decode')f.lossDuringDecode();else f.lossDuringUpload();
 await assert.rejects(prepare(f.opts),/context lost/);assert.equal(f.material.map,f.proxy);
 assert.deepEqual(f.counters(),phase==='before'?[0,0,0,0]:phase==='decode'?[0,1,0,0]:[1,1,0,1]);
 }
});
test('loss before commit/retirement retains reversibility, healthy stage unaffected',async()=>{
 for(const phase of ['commit','retire','healthy']){const f=fixture(),swap=await prepare(f.opts);if(phase==='commit'){f.loss();assert.throws(()=>swap.commit(),/context lost/);swap.rollback();assert.equal(f.material.map,f.proxy);assert.deepEqual(f.counters(),[1,1,0,1]);}
 else if(phase==='retire'){swap.commit();f.loss();assert.throws(()=>swap.retireProxy({allReferencesReplaced:true}),/context lost/);swap.rollback();assert.equal(f.material.map,f.proxy);assert.deepEqual(f.counters(),[1,1,0,1]);}
 else{swap.commit();swap.retireProxy({allReferencesReplaced:true});assert.notEqual(f.material.map,f.proxy);assert.deepEqual(f.counters(),[1,0,1,0]);}}
});
