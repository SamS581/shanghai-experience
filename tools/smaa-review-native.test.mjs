import test from 'node:test';import assert from 'node:assert/strict';import {createSmaaReview} from './smaa-review-v1.js';
function fixture(){
 const sun={},bloom={},output={},pass={_areaTexture:{},_searchTexture:{},_edgesRT:{width:640,height:410},dispose(){this.disposed=(this.disposed??0)+1}};
 const composer={passes:[sun,bloom,output],insertPass(o,i){this.passes.splice(i,0,o)},removePass(o){this.passes.splice(this.passes.indexOf(o),1)}};
 return {sun,bloom,output,pass,composer,options:{composer,outputPass:output,renderer:{},createPass:()=>pass,loadLookup:async()=>({width:160,height:560})}};
}
test('native SMAA source pass stays after existing bloom/before output, starts off, reversible, cleanup',async()=>{
 const x=fixture();let p=await createSmaaReview(x.options);
 assert.deepEqual(x.composer.passes,[x.sun,x.bloom,x.pass,x.output]);assert.equal(p.audit().enabled,false);assert.equal(p.audit().extraFullScreenDraws,0);
 assert.equal(p.setEnabled(true).extraFullScreenDraws,3);assert.equal(p.audit().scenePassesAdded,0);assert(p.audit().beforeOutput);assert(p.audit().outputLast);
 assert.equal(p.setEnabled(false).extraFullScreenDraws,0);
 p.dispose();p.dispose();assert.equal(x.pass.disposed,1);assert.deepEqual(x.composer.passes,[x.sun,x.bloom,x.output]);
});
test('failed official lookup rejects without modifying native pass order',async()=>{const x=fixture();await assert.rejects(createSmaaReview({...x.options,loadLookup:async()=>{throw Error('decode failed')}}),/decode failed/);assert.deepEqual(x.composer.passes,[x.sun,x.bloom,x.output]);assert.equal(x.pass.disposed,1);});
