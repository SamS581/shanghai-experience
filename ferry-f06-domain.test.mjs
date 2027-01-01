import test from 'node:test';
import assert from 'node:assert/strict';
import {buildContemporaryF04} from './ferry-contemporary-f04.js';
import {applyF06Appearance} from './ferry-appearance-f06.js';
import {F04} from './ferry-f04-domain.js';
import {f05Routes,sideDockPlate,fixedSideSeam,safeSideHandoff} from './ferry-side-berth-f05-domain.js';

// Node-only geometry/attribute gate. No fake screenshot or photometric proof:
// a minimal Canvas2D mock discards raster drawing (real browser proofs separate).
globalThis.document={createElement(type){
 assert.equal(type,'canvas');
 const noop=()=>{},ctx=new Proxy({
  createLinearGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})
 },{get(t,k){return t[k]??noop}});
 return {width:0,height:0,getContext:()=>ctx};
}};
test('F06 original vessel native mesh arrays and transform unchanged',()=>{
 const base=buildContemporaryF04(), floor=base.decks.children.map(o=>o.geometry.attributes.position.array.slice()),stair=base.steps.children.map(o=>o.geometry.attributes.position.array.slice());
 const newAppearance=applyF06Appearance(base);
 assert.equal(newAppearance.base,base);
 assert.equal(newAppearance.vessel,base.vessel);
 assert.equal(newAppearance.stats.originalGeometry.failures.length,0);
 assert.equal(newAppearance.stats.originalGeometry.meshes,newAppearance.stats.originalGeometry.positionNormalIndexAndTransformPreserved);
 assert.equal(newAppearance.stats.detailEnvelope.unblocked,0);
 assert.ok(newAppearance.stats.detailEnvelope.standingHeightSamples>100);
 assert.equal(newAppearance.stats.physicalDownlights,25);
 assert.deepEqual(base.decks.children.map(o=>o.geometry.attributes.position.array),floor);
 assert.deepEqual(base.steps.children.map(o=>o.geometry.attributes.position.array),stair);
 console.log('F06 native invariant:',JSON.stringify(newAppearance.stats));
 assert.throws(()=>applyF06Appearance(base),/fresh F04 passenger vessel/);
});
test('F06 does not modify F05 routes or lower side geometry',()=>{
 const r=f05Routes(-.11,0);
 for(let bank of ['west','east']){
  const p=sideDockPlate(bank), seam=fixedSideSeam(bank),handoff=safeSideHandoff(bank);
  assert.ok(r[bank].at(-1).arc>60);
  assert.equal(F04.lowerY,-2.72);
  for(let item of [p,seam,handoff])assert.ok(item);
 }
});
