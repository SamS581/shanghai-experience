import test from 'node:test'
import assert from 'node:assert/strict'
import {frame,left,right,R} from './wukang.js'
const end=R*(right-left)
test('Wukang street directions meet at 30 degrees',()=>{
 const [, ,a]=frame(-2),[,,b]=frame(end+2)
 assert.ok(Math.abs(Math.PI-b+a-Math.PI/6)<1e-8)
})
test('trim and wall positions join continuously at both wing tangents',()=>{
 for(let t of [0,end])for(let r of [-2.4,0,1.3]){
 const [x,z]=frame(t-1e-6,r),[xx,zz]=frame(t+1e-6,r)
 assert.ok(Math.hypot(x-xx,z-zz)<3e-6)
 }
})
