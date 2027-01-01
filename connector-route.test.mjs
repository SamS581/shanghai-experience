import test from 'node:test'
import assert from 'node:assert/strict'
import {connectorSource,rootConnectorStart,CONNECTOR_ROWS,CONNECTOR_LENGTH,MAP_GATE_LENGTH,SPUR_LENGTH,ROOT_TIE_LENGTH,mappedGatePath,connectorSample,connectorAudit,makeConnectorTraversal} from './connector-route.js'
import {sampleTerminal} from './terminal-route.js'
test('literal OSM node connection preserved separately from authored F02 forecourt spur',()=>{
 const x=connectorSource.ways['909213000'],y=connectorSource.ways['909084827'],z=connectorSource.ways['914661627'];assert.equal(x.nodes.at(-1),'8440881676');assert.ok(y.nodes.includes(x.nodes.at(-1)));assert.ok(z.nodes.includes(y.nodes[y.nodes.indexOf('10050169347')]));assert.equal(mappedGatePath.at(-1).node,'10050169347');assert.equal(mappedGatePath.at(-1).source,'909084827');assert.ok(MAP_GATE_LENGTH>590&&MAP_GATE_LENGTH<605);assert.ok(CONNECTOR_LENGTH>610&&CONNECTOR_LENGTH<613);assert.ok(ROOT_TIE_LENGTH>10&&ROOT_TIE_LENGTH<11);assert.ok(SPUR_LENGTH>25&&SPUR_LENGTH<26)
})
test('root and terminal joins retain exact metric endpoints with no folded geography',()=>{
 let a=connectorSample(0),b=connectorSample(CONNECTOR_LENGTH),c=sampleTerminal('west',0);assert.deepEqual(a.en,rootConnectorStart);assert.deepEqual(b.en,c.en);assert.equal(b.floor,c.floor);assert.equal(b.eyeY,c.eyeY);assert.equal(Math.hypot(...b.world.map((v,i)=>v-c.world[i])),0);assert.equal(a.eyeY,1.65);assert.ok(CONNECTOR_ROWS.every((r,i)=>!i||r.arc>CONNECTOR_ROWS[i-1].arc&&r.en[1]>CONNECTOR_ROWS[i-1].en[1]))
})
test('whole route stays on mapped land with conservative road and footprint separations',()=>{
 let a=connectorAudit();assert.equal(a.fail.length,0);assert.ok(a.minShore>1.17);assert.ok(a.minRoad>7.14);assert.ok(a.minFootprint>22)
})
test('portable connector movement preserves lateral input, no teleport and reaches F02 west endpoint',()=>{
 const c=makeConnectorTraversal();for(let i=0;i<CONNECTOR_LENGTH/.5;i++){let p=c.advance(.5,i===8?.35:0);assert.equal(p.blocked,false)}assert.equal(c.state.stage,'west-terminal');assert.equal(c.state.arc,CONNECTOR_LENGTH);assert.ok(Math.abs(c.state.lateral-.35)<1e-8);let p=c.advance(-1,0);assert.equal(p.stage,'connector');assert.equal(p.arc,CONNECTOR_LENGTH-1)
})
test('seam projection cannot silently reinterpret lateral coordinates across different path headings',async()=>{
 const {connectorToTerminalJoin}=await import('./connector-route.js');
 let a=connectorToTerminalJoin(0);assert.equal(a.canTransition,true);assert.ok(a.horizontalError<1e-8);assert.ok(a.heightDifference<1e-8);
 let b=connectorToTerminalJoin(.35);assert.equal(b.canTransition,false);assert.ok(b.projectedArc<0);
 let c=connectorToTerminalJoin(-.35);assert.equal(c.canTransition,true);assert.ok(c.horizontalError<1e-8);assert.ok(c.heightDifference<.08);assert.ok(c.projectedArc>0);assert.notEqual(c.projectedLateral,-.35)
})
