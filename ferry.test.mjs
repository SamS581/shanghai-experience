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
import {advance,drift} from './route.js'
test('the bow lookout leaves sightline and gate clearance until docking',()=>{
 const p={s:484,boat:.1,lift:0,x:0}
 for(let frame=0;frame<900;frame++){
 const before=p.s
 advance(p,...drift(p,.1),.1)
 assert.ok(p.s-before<=.074001)
 if(p.boat<82)assert.ok(p.s<=502.651)
 if(p.boat>40&&p.boat<80)assert.ok(Math.abs(p.s-502.65)<1e-6)
 }
 assert.ok(p.s>505)
})
test('door jambs block forward movement without a sideways camera jump',()=>{
 const p={s:498.99,x:2.45,boat:30,lift:0}
 advance(p,0,.06,.05)
 assert.equal(p.x,2.45)
 assert.equal(p.s,498.99)
 for(let i=0;i<30;i++)advance(p,-.04,.04,.05)
 assert.ok(p.s>=499&&p.x<=1.4)
})
