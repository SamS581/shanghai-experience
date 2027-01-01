import {legacyDeckZ} from './ferry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {narrator,beats} from './narration.js'
import {advance,drift,act,height} from './route.js'

for(const track of [false,true]){
 test('all captions play during drift with '+(track?'landmark tracking':'the initial heading'),()=>{
  const p={s:0,x:0,boat:0,lift:0}
  const tick=narrator(),seen=beats.map(()=>[]),duration=beats.map(()=>0)
  const dt=.05
  for(let t=0;t<1200&&p.s<657;t+=dt){
   advance(p,...drift(p,dt),dt)
   const i=act(p.s),[x,y,z]=beats[i].target
   const worldS=p.s-legacyDeckZ(p.boat/82)
   const cameraY=height(p.s,p.lift)+1.65
   const yaw=track?Math.atan2(p.x-x,z-worldS):.51
   const pitch=track?Math.atan2(y-cameraY,Math.hypot(p.x-x,z-worldS)):.342
   const cue=tick(dt,{act:i,x:p.x,y:cameraY,worldS,s:p.s,yaw,pitch})
   if(cue.action==='speak'){
    seen[i].push(cue.caption)
    if(i===3)assert.ok(worldS-p.s>=120&&p.boat<82)
   }
   if(cue.caption)duration[i]+=dt
  }
  assert.ok(p.s>=657)
  for(let i=0;i<beats.length;i++){
   assert.deepEqual(seen[i],beats[i].lines)
   assert.ok(duration[i]>=15&&duration[i]<=25)
  }
 })
}
