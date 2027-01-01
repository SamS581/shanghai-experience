import test from 'node:test';
import assert from 'node:assert/strict';
import {streetCircuit} from './nanjing-walkers-path.js';
import {makeNanjingDomainV40} from './nanjing-approach-v40.js';
test('Two metric pedestrian circuits stay on native paving and clear the guide and lights',()=>{
 const domain=makeNanjingDomainV40();
 for(const side of [-1,1]){
  const loop=streetCircuit(side,domain);
  const a=loop.pose(0,0),b=loop.pose(loop.length,0);
  assert.deepEqual(a,b);
  for(let d=0;d<loop.length;d+=.1){
   const {en,yaw,position}=loop.pose(d,-.112);
   assert.ok(domain.allowed(...en)&&Number.isFinite(yaw));
   assert.equal(position[1],-.112);
   assert.ok(domain.path.every(p=>Math.hypot(p.e-en[0],p.s-en[1])>2.2));
   const next=loop.pose(d+.05,0).en;
   assert.ok(Math.abs(Math.hypot(next[0]-en[0],next[1]-en[1])-.05)<.001);
  }
 }
});
