import {test} from 'node:test';
import assert from 'node:assert/strict';
import src from './reference/heritage-v12-stripes.json' with {type:'json'};
import {stripeTable,patternAt} from './heritage-wetstone-v12.js';
test('observed lines are spaced, bounded and alternate-lateral verified',()=>{
 const s=src.stripes;assert.equal(s.length,61);let prev=-Infinity;
 for(const r of s){assert.ok(r.s-prev>=2.8-1e-8);prev=r.s;assert.ok(r.reserved>=.018&&r.supportTrain>=5&&r.supportReserved>=5);assert.ok(r.width>=.25&&r.width<=1.95);assert.ok(Math.abs(r.slope)<=.5);assert.ok(patternAt(r.e,r.s)>=r.contrast-1e-3);}
 assert.equal(patternAt(700,0),0);assert.equal(patternAt(0,-250),0);
});
test('bounded nearest-3 LUT stores real float line parameters',()=>{
 const t=stripeTable();assert.equal(t.length,2048*6*4);assert.ok(t.every(Number.isFinite));
 for(let k=0;k<2048;k+=17){let s=-246+516*(k+.5)/2048;let nearest=[...src.stripes].sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0];assert.ok(Math.abs(t[4*k+1]-nearest.s)<.001);}
});
