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
import {knee} from './cyclists.js'
import {Vector3} from 'three'
test('pedalling maintains two 445 mm leg segments through a full revolution',()=>{
 for(let i=0;i<360;i++){
 const a=i*Math.PI/180
 const hip=new Vector3(.104,1.01,.14),ankle=new Vector3(.113,.412+.164*Math.cos(a),.056+.164*Math.sin(a))
 const point=knee(hip,ankle)
 for(const end of [hip,ankle])assert.ok(Math.abs(end.distanceTo(point)-.445)<.0002)
 }
})
