import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {createPinnedWireTexturePool} from './pinned-wire-texture-pool.js';
import * as T from 'three';
import {readFile} from 'node:fs/promises';
import {gpuTextureKey} from './texture-source-sharing.js';
const bytes=new Uint8Array([9,8,7]),sha256=createHash('sha256').update(bytes).digest('hex'),base='https://example.test/';
const entries=[{path:'private-assets/f03-textures/a.webp',sha256,bytes:3,width:2,height:2},{path:'private-assets/heritage-v7/texture/a.webp',sha256,bytes:3,width:2,height:2}];
const digest=async b=>createHash('sha256').update(new Uint8Array(b)).digest('hex');
function setup({bad=false,renderer=null}={}){const calls=[],counts={start:0,end:0,error:0},original=[];let decoded=0;
 class Loader{constructor(){this.manager={resolveURL:x=>x,itemStart:()=>counts.start++,itemEnd:()=>counts.end++,itemError:()=>counts.error++};this.path='';}load(url){original.push(url);return {original:true}}}
 const pool=createPinnedWireTexturePool(entries,{base,renderer,hash:digest,fetcher:async url=>{calls.push(url);return {ok:true,redirected:false,arrayBuffer:async()=>bad&&url.includes('heritage-v7')?new Uint8Array([1,2,3]).buffer:bytes.buffer}},decodeImage:async()=>{decoded++;return {naturalWidth:2,naturalHeight:2}}});const uninstall=pool.install(Loader);return {pool,Loader,calls,counts,original,uninstall,decoded:()=>decoded};}
test('exact canonical content lazy single flight, two distinct mutable UV textures and unknown fallback',async()=>{const p=setup(),l=new p.Loader();assert.equal(p.calls.length,0);let a,b;const aa=new Promise((r,j)=>{a=l.load(entries[0].path,r,null,j)}),bb=new Promise((r,j)=>{b=l.load(entries[1].path,r,null,j)});a.repeat.set(2,3);b.repeat.set(7,8);const [x,y]=await Promise.all([aa,bb]);await new Promise(r=>setImmediate(r));assert.equal(x,a);assert.equal(y,b);assert.notEqual(a,b);assert.equal(a.source,b.source);assert.deepEqual(a.repeat.toArray(),[2,3]);assert.deepEqual(b.repeat.toArray(),[7,8]);assert.equal(p.calls.length,1);assert.equal(p.decoded(),1);assert.ok(p.calls[0].includes('heritage-v7'));assert.deepEqual(p.counts,{start:2,end:2,error:0});assert.equal(l.load('other.webp').original,true);a.dispose();assert.equal(p.pool.audit().live,1);p.uninstall();p.pool.release();assert.equal(b.image.naturalWidth,2);assert.equal(l.load('other.webp').original,true);});
test('failed canonical hash retries exact alternative, does not upload wrong image',async()=>{const p=setup({bad:true}),l=new p.Loader();await new Promise((r,j)=>l.load(entries[0].path,r,null,j));assert.equal(p.calls.length,2);assert.ok(p.calls[1].includes('f03-textures'));assert.equal(p.pool.audit().failed,1);assert.equal(p.pool.audit().bytesVerified,3);p.uninstall();p.pool.release()});
test('reject inconsistent alias dimensions before network',()=>{assert.throws(()=>createPinnedWireTexturePool([entries[0],{...entries[1],width:3}],{base}),/Inconsistent/);});
test('already touched placeholder keeps its own Source',async()=>{const p=setup({renderer:{properties:{get:()=>({__webglInit:true})}}}),l=new p.Loader();let a;const q=new Promise((r,j)=>{a=l.load(entries[0].path,r,null,j)});const source=a.source;await q;assert.equal(a.source,source);assert.equal(p.pool.audit().sourceShared,0);p.uninstall();p.pool.release()});


test('real Three LoadingManager callbacks, one shared Source and distinct GPU keys, same UV-independent key',async()=>{
 const manager=new T.LoadingManager();let first=0,all=0,error=0;manager.onStart=()=>first++;manager.onLoad=()=>all++;manager.onError=()=>error++;
 const pool=createPinnedWireTexturePool(entries,{base,managerOnly:manager,hash:digest,fetcher:async()=>({ok:true,redirected:false,arrayBuffer:async()=>bytes.buffer}),decodeImage:async()=>({naturalWidth:2,naturalHeight:2})});const off=pool.install(T.TextureLoader);
 try{const l=new T.TextureLoader(manager);let a,b,c;const pa=new Promise((r,j)=>{a=l.load(entries[0].path,r,null,j)}),pb=new Promise((r,j)=>{b=l.load(entries[1].path,r,null,j)}),pc=new Promise((r,j)=>{c=l.load(entries[1].path,r,null,j)});
 a.colorSpace=T.SRGBColorSpace;b.colorSpace=T.NoColorSpace;c.colorSpace=T.SRGBColorSpace;
 a.wrapS=c.wrapS=T.RepeatWrapping;b.wrapS=T.ClampToEdgeWrapping;a.offset.set(.2,.3);c.offset.set(.6,.7);a.repeat.set(2,3);c.repeat.set(7,8);a.rotation=.13;c.rotation=.63;b.flipY=false;b.premultiplyAlpha=true;b.anisotropy=4;
 await Promise.all([pa,pb,pc]);await new Promise(r=>setImmediate(r));assert.equal(first,1);assert.equal(all,1);assert.equal(error,0);assert.equal(a.source,b.source);assert.equal(a.source,c.source);assert.notEqual(a,b);assert.equal(gpuTextureKey(a),gpuTextureKey(c));assert.notEqual(gpuTextureKey(a),gpuTextureKey(b));assert.equal(pool.audit().sourceAndGPUKeys,2);assert.equal(pool.audit().distinctSourceObjects,1);assert.deepEqual(a.repeat.toArray(),[2,3]);assert.deepEqual(c.repeat.toArray(),[7,8]);assert.equal(c.rotation,.63);a.dispose();assert.equal(pool.audit().live,2);assert.equal(c.image.naturalWidth,2);
 }finally{off();pool.release()}
});
test('all aliases verified against actual 48-file V43 source set; only 31 canonical reads, manager complete',async(t)=>{
 let manifest;try{manifest=JSON.parse(await readFile('./wire-source-manifest-v43.json'));await readFile(manifest[0].path)}catch{t.skip('Restore exact private source texture assets');return}
 let total=0;for(const e of manifest){const data=await readFile(e.path);assert.equal(data.byteLength,e.bytes);assert.equal(await digest(data),e.sha256);total+=e.bytes;}
 const calls=[],manager=new T.LoadingManager();let completed=0;manager.onLoad=()=>completed++;
 const pool=createPinnedWireTexturePool(manifest,{base,managerOnly:manager,hash:digest,fetcher:async url=>{calls.push(url);const p=new URL(url).pathname.slice(1),d=await readFile(p);return {ok:true,redirected:false,arrayBuffer:async()=>d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)}},decodeImage:async(_,e)=>({naturalWidth:e.width,naturalHeight:e.height})});const off=pool.install(T.TextureLoader);
 try{const l=new T.TextureLoader(manager),textures=await Promise.all(manifest.map(e=>l.loadAsync(e.path)));await new Promise(r=>setImmediate(r));assert.equal(calls.length,31);assert.equal(new Set(calls).size,31);assert.equal(completed,1);assert.equal(new Set(textures).size,48);assert.equal(new Set(textures.map(a=>a.source)).size,31);assert.equal(pool.audit().decoded,31);assert.equal(total-pool.audit().bytesVerified,2232744);console.log(JSON.stringify({actualWirePinsNative:{manifestEntries:manifest.length,exactCanonicalReads:calls.length,declaredAliasByteSum:total,canonicalVerifiedBytes:pool.audit().bytesVerified,duplicateBytes:total-pool.audit().bytesVerified}}));
 }finally{off();pool.release()}
});
test('failed all aliases invokes error exactly once, balances manager and retries fresh',async()=>{
 let fail=true,fetches=0,errors=0,complete=0;const manager=new T.LoadingManager();manager.onError=()=>errors++;manager.onLoad=()=>complete++;
 const pool=createPinnedWireTexturePool(entries,{base,managerOnly:manager,hash:digest,fetcher:async()=>{fetches++;return {ok:!fail,redirected:false,arrayBuffer:async()=>bytes.buffer}},decodeImage:async()=>({naturalWidth:2,naturalHeight:2})});const off=pool.install(T.TextureLoader);
 try{const l=new T.TextureLoader(manager);await assert.rejects(l.loadAsync(entries[0].path));await new Promise(r=>setImmediate(r));assert.equal(errors,1);assert.equal(complete,1);assert.equal(fetches,2);assert.equal(pool.audit().live,0);fail=false;const texture=await l.loadAsync(entries[0].path);await new Promise(r=>setImmediate(r));assert.equal(fetches,3);assert.equal(complete,2);assert.equal(texture.image.naturalWidth,2);
 }finally{off();pool.release()}
});
test('unknown paths retain original single resolution; custom manager bypasses hook entirely',()=>{
 let resolveCount=0,originalCount=0;const manager={resolveURL:x=>{resolveCount++;return x;}},other={resolveURL:x=>{resolveCount++;return x;}};
 class Loader{constructor(m){this.manager=m;this.path='';}load(url){originalCount++;return this.manager.resolveURL(url)}}
 const pool=createPinnedWireTexturePool(entries,{base,managerOnly:manager,hash:digest,fetcher:()=>{throw Error('unexpected network')},decodeImage:()=>{throw Error('unexpected decode')}});const off=pool.install(Loader);
 try{assert.equal(new Loader(manager).load('unknown.webp'),'unknown.webp');assert.equal(new Loader(other).load(entries[0].path),entries[0].path);assert.equal(originalCount,2);assert.equal(resolveCount,2);assert.equal(pool.audit().fetches,0)}finally{off();pool.release()}
});
