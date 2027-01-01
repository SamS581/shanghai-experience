import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateHeritageCanopyV13} from './heritage-canopy-v13.js';
test('exact source crown bound, finite physical leaf mesh and deterministic trunk roots',()=>{
 const t={group:'central',center:[-17,-3,7],h:8.5,radius:2.99},c={trees:[t],shrubs:[],coverCells:[]};
 const profile={strength:()=>1,grade:()=>-1.6,refined:true,highQuality:true},r=generateHeritageCanopyV13(c,profile);
 assert.equal(r.audit.records.length,1);assert.equal(r.audit.records[0].e,-17);assert.equal(r.audit.records[0].s,7);assert.ok(Math.abs(r.audit.records[0].root[1]+1.64)<1e-10);
 const p=r.foliage.attributes.position,root=r.audit.records[0].root;assert.ok(r.audit.leafCount>1000);
 for(let i=0;i<p.count;i++){
  assert.ok(Math.hypot(p.getX(i)-root[0],p.getZ(i)-root[2])<=t.radius+.026);
  assert.ok(p.getY(i)<=root[1]+t.h+.026);
 }
 for(const g of [r.wood,r.foliage])assert.ok(g.attributes.position.array.every(Number.isFinite));
 assert.ok(r.foliage.index.count>10000);
});
