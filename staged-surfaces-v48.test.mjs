import test from 'node:test';
import assert from 'node:assert/strict';
import {stageSurfaces} from './staged-surfaces-v48.js';
const levels=['a','b'].map(path=>({exact:{path,sha256:path},low:{path:path+'-low',sha256:path+'-low'}}));
function setup(load){
 class Loader{
  manager={resolveURL:x=>x,itemStart(){},itemEnd(){},itemError(){}};
  load(){return 'native'}
 }
 const loader=new Loader();
 const api=stageSurfaces(levels,{base:'https://test.invalid/',Loader,load});
 return {api,loader,get:path=>new Promise((ok,fail)=>loader.load(path,ok,null,fail))};
}
test('aliases share a fetch, bypass unrelated paths, preserve texture state and coalesce upgrade',async()=>{
 const log=[];
 const {api,get,loader}=setup(async r=>{log.push(r.path);return r.path});
 assert.equal(loader.load('c'),'native');
 const [a,b]=await Promise.all([get('a'),get('./a')]);
 assert.equal(a.image,'a-low');
 assert.notEqual(a,b);a.repeat.set(2,3);
 let releases=0;a.addEventListener('dispose',()=>releases++);
 const p=api.upgrade();assert.equal(api.upgrade(),p);assert.ok(await p);
 assert.equal(releases,1);assert.equal(api.audit().live,2);
 assert.deepEqual(log,['a-low','a']);assert.equal(a.image,'a');assert.equal(b.image,'a');
 assert.deepEqual(a.repeat.toArray(),[2,3]);assert.equal(loader.load('a'),'native');
 api.dispose();
});
test('failed exact request never commits a partial family and retries',async()=>{
 let fail=true;
 const {api,get}=setup(async r=>{if(fail&&r.path==='b')throw Error('offline');return r.path});
 const a=await get('a'),b=await get('b');
 assert.equal(await api.upgrade(),false);
 assert.deepEqual([a.image,b.image],['a-low','b-low']);
 fail=false;assert.ok(await api.upgrade());assert.deepEqual([a.image,b.image],['a','b']);
 api.dispose();
});
test('fallback on missing preview and no late assignment after disposal',async()=>{
 let resolve;
 const {api,get}=setup(async r=>{
  if(r.path==='a-low')throw Error('missing');
  if(r.path==='b')return new Promise(ok=>resolve=ok);
  return r.path;
 });
 const a=await get('a'),b=await get('b');
 assert.equal(a.image,'a');assert.equal(api.audit().fallbacks,1);
 const p=api.upgrade();await Promise.resolve();api.dispose();resolve('b');
 assert.equal(await p,false);assert.equal(b.image,'b-low');
});
