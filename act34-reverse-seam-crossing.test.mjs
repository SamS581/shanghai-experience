import test from 'node:test';import assert from 'node:assert/strict';import {reverseSeamCrossing,reverseTurnIntent,reverseTurnGate} from './tools/reverse-seam-crossing.js';
import {connectorSample,CONNECTOR_LENGTH,connectorToTerminalJoin} from './.slice-components-f03b/connector-route.js';
import {sampleF05} from './.slice-components-f05/ferry-side-berth-f05-domain.js';
const base={origin:[0,0],previous:[0,-1],lateralOne:[1,0],along:-.1};
test('exact reverse crossing works from either signed side, no off-seam acceptance',()=>{
 for(const [from,to] of [[[.2,1],[.2,-1]],[[.2,-1],[.2,1]],[[.2,-1],[.2,0]]]){
  const r=reverseSeamCrossing({...base,from,to});assert.ok(r);assert.ok(Math.abs(r.world[1])<1e-8);assert.equal(r.lateral,.2);
 }
 assert.equal(reverseSeamCrossing({...base,from:[0,-2],to:[0,-1]}),null);assert.equal(reverseSeamCrossing({...base,along:.1,from:[0,1],to:[0,-1]}),null);
});
test('actual sharp F05 source centerline reverse is valid from negative signed side',()=>{
 const A=connectorSample(CONNECTOR_LENGTH,0),B=connectorSample(CONNECTOR_LENGTH-1,0),N=connectorSample(CONNECTOR_LENGTH,1);
 const p=sampleF05('west',.03,0,-.13,0),q=sampleF05('west',0,0,-.13,0);
 const r=reverseSeamCrossing({origin:A.en,previous:B.en,lateralOne:N.en,from:p.en,to:q.en,along:-.03});
 assert.ok(r);assert.ok(r.t0<0);assert.ok(Math.abs(r.lateral)<1e-8);const mapped=connectorToTerminalJoin(r.lateral);assert.ok(mapped.canTransition);assert.ok(Math.hypot(...r.world.map((x,i)=>x-mapped.connector.en[i]))<1e-8);
 const off=connectorToTerminalJoin(-.35);assert.ok(off.canTransition);
 const world=off.connector.en,p2=sampleF05('west',off.projectedArc+.015,off.projectedLateral,-.13,0),q2=sampleF05('west',Math.max(0,off.projectedArc-.015),off.projectedLateral,-.13,0);
 const r2=reverseSeamCrossing({origin:A.en,previous:B.en,lateralOne:N.en,from:p2.en,to:q2.en,along:-.03});assert.ok(r2);assert.ok(Math.abs(r2.lateral+.35)<1e-8);assert.ok(Math.hypot(...r2.world.map((x,i)=>x-world[i]))<1e-8);
});
test('same held intent cannot bounce at sharp turn; steer inward or guide releases',()=>{
 const intent=reverseTurnIntent([1,0]),p={direction:[1,0],guide:false,along:.03,arc:611.6186,length:611.6186};
 assert.deepEqual(reverseTurnGate(intent,p),{hold:true,intent});
 assert.equal(reverseTurnGate(intent,{...p,guide:true}).intent,null);
 assert.equal(reverseTurnGate(intent,{...p,direction:[0,1]}).intent,null);
 assert.equal(reverseTurnGate(intent,{...p,along:-.03}).intent,null);
 assert.equal(reverseTurnGate(intent,{...p,direction:[0,0]}).intent,intent);
});
