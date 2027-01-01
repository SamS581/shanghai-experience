import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import * as T from 'three';import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';import {MODE_HDR,fetchModeHDR,createPinnedHDRLoader,createPinnedModeResources} from './pinned-mode-hdr.js';
const root=process.env.HDR_NATIVE_ROOT||'../dusk-combined',base='http://127.0.0.1:8080/viewer.html';
const raw=async mode=>{const b=await fs.readFile(root+'/private-assets/lighting-v30/derived/'+mode+'-relative.hdr');return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const response=b=>({ok:true,redirected:false,arrayBuffer:async()=>b});const fetcher=async url=>response(await raw(url.match(/(day|dusk|night)-relative/)[1]));
const tick=()=>new Promise(r=>setImmediate(r));
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class{constructor(type,attrs){Object.assign(this,attrs,{type})}};
test('actual three r188 verified three source HDRs and loaded native texture equivalence',async()=>{
 assert.equal(T.REVISION,'188');for(const mode of Object.keys(MODE_HDR)){
  const b=await fetchModeHDR(mode,{base,fetcher});const source=new HDRLoader().createDataTexture(b);
  const old=await new HDRLoader().loadAsync('data:application/octet-stream;base64,'+Buffer.from(b).toString('base64'));
  for(const k of ['wrapS','wrapT','type','format','magFilter','minFilter','anisotropy','colorSpace','flipY','generateMipmaps','unpackAlignment','premultiplyAlpha'])assert.equal(source[k],old[k],mode+' '+k);
  assert.equal(source.image.width,old.image.width);assert.equal(source.image.height,old.image.height);assert.deepEqual(source.image.data,old.image.data);source.dispose();old.dispose();
 }
});
test('tamper, wrong length, redirect, abort and mode allowlist fail closed',async()=>{
 const b=await raw('dusk'),bad=b.slice(0);new Uint8Array(bad)[100]^=1;
 await assert.rejects(fetchModeHDR('dusk',{base,fetcher:async()=>response(bad)}),/integrity/);
 await assert.rejects(fetchModeHDR('dusk',{base,fetcher:async()=>response(b.slice(0,40))}),/integrity/);
 await assert.rejects(fetchModeHDR('dusk',{base,fetcher:async()=>({...response(b),redirected:true})}),/fetch failed/);
 await assert.rejects(fetchModeHDR('constructor',{base,fetcher}),/Unknown/);
 const a=new AbortController();a.abort();await assert.rejects(fetchModeHDR('dusk',{base,fetcher,signal:a.signal}),{name:'AbortError'});
});
test('PMREM mock verifies native source exact modes, context loss and cleanup',async()=>{
 let source,sourceDisposals=0,pmremDisposals=0,targetDisposals=0,contextLost=false;
 const load=createPinnedHDRLoader({renderer:{getContext:()=>({isContextLost:()=>contextLost})},base,fetcher,loader:()=>({createDataTexture:b=>{source=new HDRLoader().createDataTexture(b);source.addEventListener('dispose',()=>sourceDisposals++);return source}}),makePMREM:()=>({fromEquirectangular:s=>{assert.equal(s.mapping,T.EquirectangularReflectionMapping);assert.equal(s.colorSpace,T.LinearSRGBColorSpace);return {dispose(){targetDisposals++}}},dispose(){pmremDisposals++}})});
 const t=await load('dusk');assert.equal(sourceDisposals,1);assert.equal(pmremDisposals,1);assert.equal(targetDisposals,0);t.dispose();contextLost=true;await assert.rejects(load('night'),/context lost/);assert.equal(sourceDisposals,1);assert.equal(targetDisposals,1);
});
test('pagehide bfcache preservation, exact loaded ownership, immediate abort of pending and late cleanup',async()=>{
 const lifecycle=new EventTarget(),disposed=[],resolvers={};const r=createPinnedModeResources({lifecycle,load:(m,{signal})=>new Promise((resolve,reject)=>{resolvers[m]={resolve,signal}}),disposeResource:x=>disposed.push(x.m)});
 let dusk=r.prepare('dusk');assert.equal(dusk,r.prepare('dusk'));await tick();resolvers.dusk.resolve({m:'dusk'});await dusk;
 let night=r.prepare('night');await tick();const persist=new Event('pagehide');Object.defineProperty(persist,'persisted',{value:true});lifecycle.dispatchEvent(persist);assert.equal(r.audit().closed,false);assert.equal(resolvers.night.signal.aborted,false);
 lifecycle.dispatchEvent(new Event('pagehide'));assert.equal(resolvers.night.signal.aborted,true);assert.equal(r.audit().closed,true);assert.deepEqual(r.audit().loaded,[]);resolvers.night.resolve({m:'night'});await assert.rejects(night,{name:'AbortError'});r.dispose();assert.deepEqual(disposed,['dusk','night']);assert.throws(()=>r.requireMode('dusk'),{name:'AbortError'});
});
test('failed mode does not remove current, can retry; close before microtask aborts no network',async()=>{
 let calls=0,failed=true;const r=createPinnedModeResources({lifecycle:null,load:async m=>{calls++;if(m==='night'&&failed)throw Error('network');return {m}}});const dusk=await r.prepare('dusk');await assert.rejects(r.prepare('night'),/network/);assert.equal(r.requireMode('dusk'),dusk);failed=false;await r.prepare('night');const p=r.prepare('day');r.dispose();await assert.rejects(p,{name:'AbortError'});assert.equal(calls,3);
});
test('context lost during PMREM or signal aborted during PMREM retires uncommitted target',async()=>{
 for(const why of ['context','abort']){let lost=false,n=0,sourceN=0,pmremN=0;const a=new AbortController();const load=createPinnedHDRLoader({renderer:{getContext:()=>({isContextLost:()=>lost})},base,fetcher,loader:()=>({createDataTexture:b=>{const t=new HDRLoader().createDataTexture(b);t.addEventListener('dispose',()=>sourceN++);return t}}),makePMREM:()=>({fromEquirectangular(){if(why==='context')lost=true;else a.abort();return {dispose(){n++}}},dispose(){pmremN++}})});
 await assert.rejects(load('dusk',{signal:a.signal}),why==='context'?/context lost/:{name:'AbortError'});assert.deepEqual([n,sourceN,pmremN],[1,1,1]);}
});
