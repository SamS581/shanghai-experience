import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {addHeritageTrafficV9} from './heritage-traffic-v9.js';import r from './reference/bund-heritage-road-v3.json' with {type:'json'};
test('V9 anonymous traffic remains opt-in, instanced and constrained to mapped road outside user crossing',()=>{
 const p={grade:()=>-2};const no=addHeritageTrafficV9(new T.Scene(),r.rows,p);assert.equal(no.count,0);
 const a=addHeritageTrafficV9(new T.Scene(),r.rows,p,{enabled:true}),stats=a.audit();assert.equal(stats.vehicles,20);assert.equal(stats.buses,2);assert.ok(stats.minOutsideLaneMarginM>.55);assert.ok(stats.minInterVehicleLaneGapM>1.0);assert.ok(stats.sourceCrossingGapM>20);assert.ok(stats.minimumSameLaneSpacingM>30);assert.ok(stats.vehicleTriangles<65000);assert.ok(stats.instancedDrawBatches<20);
 const mesh=a.group.children[0];assert.ok(mesh.isInstancedMesh);const before=new T.Matrix4(),after=new T.Matrix4();mesh.getMatrixAt(0,before);a.update(3,'dusk');mesh.getMatrixAt(0,after);assert.ok(!before.equals(after));assert.ok(after.elements.every(Number.isFinite));
});
