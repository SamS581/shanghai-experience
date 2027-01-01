import test from 'node:test'
import assert from 'node:assert/strict'
import {narrator,beats,cueSeconds,gazeScore} from './narration.js'
const view={x:0,y:1.65,s:0,worldS:0,act:0,yaw:.51,pitch:.342}
test('each caption-only beat fits in 15–25 seconds',()=>{
 for(const b of beats){
 const length=b.lines.reduce((a,l)=>a+cueSeconds(l),0)
 assert.ok(length>=15&&length<=25)
 }
})
test('brief glances and backwards glances do not start a beat',()=>{
 const tick=narrator()
 assert.equal(tick(.31,view).action,'')
 assert.equal(tick(.31,{...view,yaw:3.14}).action,'')
 assert.equal(tick(.31,view).action,'')
 assert.equal(tick(.2,view).action,'speak')
})
test('lingering away pauses once, then resumes the same phrase',()=>{
 const tick=narrator(),back={...view,yaw:3.14}
 const line=tick(.5,view).caption
 assert.equal(tick(.65,back).caption,line)
 assert.equal(tick(.6,back).action,'pause')
 for(let j=0;j<20;j++)assert.equal(tick(.1,back).caption,'')
 const resumed=tick(.1,view)
 assert.equal(resumed.action,'resume');assert.equal(resumed.caption,line)
 assert.equal(tick(.1,{...view,s:110,act:1}).action,'cancel')
})
test('live speech can finish before the caption estimate or extend it',()=>{
 const tick=narrator()
 tick(.5,view)
 assert.equal(tick(.91,{...view,voiceDone:true}).index,1)
 assert.equal(tick(4,{...view,speaking:true}).index,1)
 assert.equal(tick(.1,{...view,voiceDone:true}).index,2)
})
test('ferry gaze uses world position and permits looking back',()=>{
 const tick=narrator(),ferry={...view,act:3,s:489,worldS:789}
 assert.ok(gazeScore(beats[3].target,ferry)>.9)
 assert.equal(tick(.6,{...ferry,worldS:489}).action,'')
 assert.equal(tick(.5,ferry).action,'speak')
 assert.ok(tick(1.5,{...ferry,yaw:Math.PI}).caption)
})
test('every act can play all lines once per visit with captions alone',()=>{
 for(let i=0;i<beats.length;i++){
 const b=beats[i],tick=narrator(),lines=[]
 const s=b.range[0],worldS=s+(i===4?600:i===3?300:0)
 const [x,y,z]=b.target
 const focus={...view,s,worldS,act:i,yaw:Math.atan2(-x,z-worldS),pitch:Math.atan2(y-1.65,Math.hypot(x,z-worldS))}
 for(let j=0;j<600;j++){
 const out=tick(.1,focus)
 if(out.action==='speak')lines.push(out.caption)
 }
 assert.deepEqual(lines,b.lines)
 }
})
