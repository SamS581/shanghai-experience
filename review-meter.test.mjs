import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bytesAt,sights,support} from './review-meter.js'
import {bundFrame,toWorld} from './bund-frame.js'
import {center,width,act} from './route.js'
import views from './tools/review-poses.json' with {type:'json'}

test('mip accounting includes compressed block tails and array depth',()=>{
 assert.equal(bytesAt(1,1,1,4,16),16)
 assert.equal(bytesAt(5,9,2,4,8),96)
 assert.equal(bytesAt(2048,2048,1,1,4),16777216)
})
test('screen ray matches independent reveal bearings, rejects a displaced native instance',()=>{
 const camera=new T.PerspectiveCamera(64,16/9,.05,3500)
 camera.position.set(...toWorld(...bundFrame.stations.reveal,1.65))
 camera.lookAt(-1200,400,-630);camera.updateMatrixWorld()
 const tags=new Map(),mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4)
 bundFrame.heroes.forEach(({id,sceneXZ:[x,z],publishedOrMappedHeight:h},i)=>{
  mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,h-.5,z))
  tags.set(id,{mesh,i})
 })
 const read=()=>sights(camera,{width:1280,height:720},tags)
 for(const row of read()){
  const source=bundFrame.stationViews.reveal.find(v=>v.id===row.id)
  assert.ok(row.onScreen&&Math.abs(source.bearingDeg-row.measured[0])<.001)
  assert.ok(row.error.every(v=>v<.001))
 }
 mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(-100,600,-800))
 assert.ok(read()[0].error.every(v=>v>.5))
 tags.clear()
 assert.ok(read().every(v=>v.missing))
})
test('actual visible support, including missing geometry',()=>{
 const camera=new T.PerspectiveCamera(),scene=new T.Scene(),floor=new T.Mesh(new T.BoxGeometry())
 camera.position.y=2.15;scene.add(floor)
 assert.equal(support(scene,camera),1.65)
 floor.visible=false
 assert.equal(support(scene,camera),null)
})
test('all sweep poses fall inside their native route corridor',()=>{
 const acts=new Set()
 for(const [i,rows] of Object.values(views)){
  assert.equal(new Set(rows.map(([s])=>s)).size,4)
  for(const [s,dx] of rows){
   assert.equal(act(s),Math.min(i,4))
   assert.ok(Math.abs(dx)<=width(s)&&Number.isFinite(center(s)))
   acts.add(act(s))
  }
 }
 assert.equal(acts.size,5)
})
