import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createHeritage,worldEN} from './heritage-geometry.js'
import {customs13,axisEN,clockY,customsAxes,unionAxes} from './customs13.js'
import {customsLight} from './customs13-light.js'
test('No.13 and No.14 retain real openings, four illuminated faces and shared clock axis',()=>{
 const group=createHeritage(new T.Scene(),{block3:true,frontage10:true,bankRelief:true,customsStudy:customs13})
 group.updateMatrixWorld(true)
 const start=worldEN(-52.41,137.32),end=worldEN(-56.56,101.15)
 const u=end.clone().sub(start).normalize(),n=u.clone().cross(new T.Vector3(0,1,0))
 const center=worldEN(...axisEN,clockY)
 const dial=group.children.find(o=>o.material.emissiveIntensity===.89*.83)
 assert.ok(dial)
 for(const [dir,d] of [[n,8.186],[u,7.259]])for(const side of [-1,1]){
  const p=center.clone().addScaledVector(dir,side*12)
  const ray=new T.Raycaster(p,dir.clone().multiplyScalar(-side))
  const hit=ray.intersectObject(dial)[0];assert.ok(hit)
  assert.ok(Math.abs(12-hit.distance-d/2-.195)<.002)
  p.y+=2.72;ray.set(p,ray.ray.direction)
  assert.equal(ray.intersectObject(dial).length,0)
 }
 const mode=customsLight(group)
 mode('day');assert.equal(dial.material.emissiveIntensity,0)
 mode('dusk');assert.ok(dial.material.emissiveIntensity>.6)
 function depth(a,b,t,y){
  const dir=b.clone().sub(a).normalize().cross(new T.Vector3(0,1,0))
  const p=a.clone().lerp(b,t).addScaledVector(dir,4);p.y=y
  const hit=new T.Raycaster(p,dir.negate(),0,9).intersectObject(group,true)[0]
  return 4-hit.distance
 }
 for(const x of customsAxes)assert.ok(depth(start,end,x,20.83)<-.40)
 for(let i=1;i<=4;i++)assert.ok(depth(start,end,.16+.68*i/5,4)>.84)
 for(let i=0;i<5;i++)assert.ok(depth(start,end,.16+.68*(i+.5)/5,4)<-.8)
 for(const x of unionAxes)assert.ok(depth(worldEN(-53.61,79.82),worldEN(-56.8,56.91),x,8.3)<-.29)
 assert.ok(group.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)))
 assert.ok(Math.abs(new T.Box3().setFromObject(group).max.y-79.14826)<.01)
})
