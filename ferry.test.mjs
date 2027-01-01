import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,legacyDeckZ} from './ferry.js'
import {ferryTerminalPose} from './bund-frame.js'
import {height,width} from './route.js'
test('reference chord, provisional hull centre and folded route remain distinct',()=>{
 for(const t of [0,1]){
  const a=crossing(t),[x,,z]=ferryTerminalPose(t).world
  assert.ok(Math.abs(Math.hypot(a.x-x,a.z-z)-12.5)<1e-6)
  assert.ok(Math.abs(legacyDeckZ(t)+600*t)<1e-6)
 }
 assert.ok(Math.abs(legacyDeckZ(.5)+300)<1e-6)
})
test('walk surfaces meet at both gates and doorways clear the passenger',()=>{
 for(const s of [480,484.5,500.5,505]){
  assert.equal(height(s,0),1.8)
  assert.ok(width(s)<=1.4)
 }
 assert.equal(height(517,0),4.8)
 assert.equal(height(525,0),8)
})
