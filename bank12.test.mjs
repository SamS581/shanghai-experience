import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {shafts} from './bank12.js'
import {createHeritage,worldEN} from './heritage-geometry.js'
test('No.12 paired portico, grade and local recess depths survive the V10 geometry path',()=>{
 const group=createHeritage(new T.Scene(),{frontage10:true,block3:true,bankRelief:true,groundElevation:()=>-3.8})
 group.updateMatrixWorld()
 const origin=worldEN(-37.83,232.2,-3.8),end=worldEN(-48.17,149.61,-3.8)
 const u=end.clone().sub(origin).normalize(),n=u.clone().cross(new T.Vector3(0,1,0))
 const length=origin.distanceTo(end),left=worldEN(-55.243534518387385,184.2447498278006).sub(origin).dot(u)-10.1
 function depth(x,y){
  const p=origin.clone().addScaledVector(u,x).addScaledVector(n,6);p.y+=y
  return 6-new T.Raycaster(p,n.clone().negate(),0,12).intersectObject(group,true)[0].distance
 }
 assert.equal(shafts.length,6)
 for(const u of shafts)assert.ok(depth(left+20.2*u,16)>.58)
 for(const u of [.18,.5,.82])assert.ok(depth(left+20.2*u,16)<-2.2)
 assert.ok(depth(.085*left,16)<-.28)
 assert.ok(depth(.085*left+1.5,16)>-.15)
 assert.ok(group.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)))
 assert.ok(Math.abs(new T.Box3().setFromObject(group).max.y-(79.1483-3.8))<.04)
})
