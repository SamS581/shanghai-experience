import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {buildContemporaryF04} from './ferry-contemporary-f04.js';
import {applyF06Appearance} from './ferry-appearance-f06.js';
import {F07_MODELS,attachF07Passengers,buildF07Passengers} from './ferry-passengers-f07.js';
import {cpuLoad} from './f07-character-probe.mjs';
globalThis.document={createElement(type){
 assert.equal(type,'canvas');const noop=()=>{},ctx=new Proxy({
  createLinearGradient:()=>({addColorStop:noop}),
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h})
 },{get(t,k){return t[k]??noop}});
 return {width:0,height:0,getContext:()=>ctx};
}};
test('F07 verify exact assets, preserve F06 and certify native standing positions',async()=>{
 const base=buildContemporaryF04(),f06=applyF06Appearance(base),originalFloor=base.decks.children.map(m=>m.geometry.attributes.position.array.slice()),originalSteps=base.steps.children.map(m=>m.geometry.attributes.position.array.slice());
 const assets=[];for(let m of F07_MODELS){const bytes=await fs.readFile('heritage-v11-assets/'+m.name+'.glb');assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),m.sha256);assets.push(await cpuLoad(m.name));}
 let f07=attachF07Passengers(base,assets,{testMode:true}),a=f07.initialAudit;
 assert.equal(a.standingActors,12);assert.equal(a.upperActors,4);assert.equal(a.lowerActors,8);assert.equal(a.seatedActors,0);
 assert.equal(a.originalWalkDomainIntrusions,0);assert.equal(a.actorOrFurnitureOverlaps,0);assert.equal(a.nativeFloorSamples,120);assert.equal(a.nativeBodyRaySamples,108);assert.equal(a.nativeBodyRayObstructions,0);assert.ok(a.actualSkinnedFootSamples>=144);assert.ok(a.maxFootErrorM<.018);
 assert.deepEqual(base.decks.children.map(m=>m.geometry.attributes.position.array),originalFloor);assert.deepEqual(base.steps.children.map(m=>m.geometry.attributes.position.array),originalSteps);
 assert.equal(base.vessel.userData.f06.stats.originalGeometry.positionNormalIndexAndTransformPreserved,41);assert.equal(f06.detail.parent,base.vessel);
 const a0=f07.snapshot();f07.update(2.5);const a1=f07.snapshot();assert.ok(a0.some((s,i)=>s.headQuaternion?.some((q,j)=>Math.abs(q-a1[i].headQuaternion[j])>.0001)));
 console.log(JSON.stringify(a));await fs.writeFile('f07-native-audit.json',JSON.stringify({audit:a,snapshot0:a0,snapshot2p5:a1},null,2));
});
test('F07 disabled by default, no vessel modification',async()=>{const r=await buildF07Passengers(null);assert.equal(r.group,null);assert.equal(r.audit().enabled,false);});
