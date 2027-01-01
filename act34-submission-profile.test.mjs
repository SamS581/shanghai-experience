import test from 'node:test';import assert from 'node:assert/strict';import {installSubmissionProfile} from './tools/act34-submission-profile.js';
test('tracks nested reflection and primary counters exactly and restores renderer',()=>{
 const scene={},eye={},refEye={},primary={name:'heritage',parent:scene},secondary={name:'skyline',parent:scene},target={};let active=null;
 const renderer={info:{autoReset:false,render:{calls:0,triangles:0}},getRenderTarget:()=>active,
  renderBufferDirect(camera,s,g,m,o){this.info.render.calls+=1;this.info.render.triangles+=o===primary?12:24},
  render(s,c){if(c===eye){active=target;this.render(s,refEye);active=null;this.renderBufferDirect(c,s,null,null,primary)}else this.renderBufferDirect(c,s,null,null,secondary)}};
 const original=renderer.render;const p=installSubmissionProfile(renderer,scene,eye);renderer.render(scene,eye);const r=p.report();assert.deepEqual(r.sum,{calls:2,triangles:36});assert.deepEqual(r.sum,r.renderer);assert.equal(r.passes.length,2);assert.match(r.clusters[0].label,/skyline/);assert.equal(r.anomalies,0);p.restore();assert.equal(renderer.render,original)
});
test('reject auto reset rather than report misleading sums',()=>{assert.throws(()=>installSubmissionProfile({info:{autoReset:true}}),/autoReset/)});
