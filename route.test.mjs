import test from 'node:test'
import assert from 'node:assert/strict'
import {advance,drift,act,width,center,height} from './route.js'
test('complete guided crossing without skipping a district',()=>{
 for(const fps of [15,60]){
 const p={s:0,x:0,boat:0,lift:0},seen=new Set()
 let t=0
 while(p.s<657&&t<1300){
 advance(p,...drift(p,1/fps),1/fps);seen.add(act(p.s))
 assert.ok(Math.abs(p.x-center(p.s))<=width(p.s)+1e-6)
 if(p.boat>0&&p.boat<82)assert.ok(p.s>=480&&p.s<505)
 if(p.lift>0&&p.lift<15)assert.ok(p.s>=645&&p.s<652)
 t+=1/fps
 }
 console.log(fps,t)
 assert.equal(seen.size,5);assert.equal(height(p.s,p.lift),546)
 assert.ok(t>=900&&t<=1200)
 }
})
test('reverse movement remains aboard',()=>{
 let p={s:490,boat:18,lift:0,x:0}
 for(let step=0;step<110;step++)advance(p,0,-.1,.1)
 advance(p,8,0,.1);assert.equal(p.s,480.4);assert.equal(p.x,1.4)
})
