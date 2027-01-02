import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js'
// Copy this test into the generated native scratch root.
import {createHeritage as baseline,worldEN} from './.slice-hn1/heritage-geometry-hn1.js'
import {createHeritage as candidate} from './.slice-hn1/heritage-p2.js'
import {createPeaceHotelV42 as original} from './peace-hotel-reflection-v42.js'
import {createPeaceHotelV42 as updated} from './reflection-p2.js'
import {preparePalaceV37} from './palace-surface-v39.js'
import {install} from './palace-p2/native.mjs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import * as T from 'three'
import assert from 'node:assert/strict'
const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1)
globalThis.location={search:'?palaceP2=1'}
GLTFLoader.prototype.loadAsync=function(name){
 const bytes=readFileSync(name)
 return this.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
}
function build(create,study){
 const scene=new T.Scene()
 const palaceControl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}})
 const factory=study({scene,useLocalProbe:false,palaceControl,upperHR3:true,palaceRetailV41:true,cornerPC1:true}).factory
 const wgroup=create(scene,{detail:true,block3:true,frontage10:true,bankRelief:true,groundElevation:()=>0,nanjingHotelStudy:factory})
 applyPalaceCornerPC1Core(wgroup,{worldEN,grade:0})
 scene.updateMatrixWorld(true)
 return {scene,wgroup,worldEN}
}
const old=build(baseline,original),next=build(candidate,updated)
function digest(group){
 const h=createHash('sha256')
 for(const m of group.children)for(const [k,v] of Object.entries(m.geometry.attributes))h.update(k).update(v.array)
 return h.digest('hex')
}
const sha=digest(old.wgroup)
assert.equal(digest(next.wgroup),sha)
const slot=await install(next)
let changed=0,total=0
const inv=new T.Matrix4().fromArray(slot.audit.anchor).invert()
for(let i=0;i<old.wgroup.children.length;i++){
 const a=old.wgroup.children[i].geometry.attributes.position,b=next.wgroup.children[i].geometry.attributes.position
 assert.equal(a.count,b.count);total+=a.count/3
 for(let j=0;j<a.count;j+=3){
  let diff=false
  for(let k=0;k<9;k++)if(a.array[3*j+k]!==b.array[3*j+k])diff=true
  if(!diff)continue
  changed++
  for(let k=0;k<3;k++){
   const v=new T.Vector3().fromBufferAttribute(a,j+k).applyMatrix4(inv)
   assert.ok(Math.abs(v.x)<1.81&&v.y>=.21&&v.y<=4.94&&v.z<.02&&v.z>-1.6)
  }
 }
}
assert.equal(changed,slot.audit.oldTriangles)
const group=next.scene.getObjectByName('P2 retail only')
const axis=new T.Matrix4().fromArray(slot.audit.anchor)
const ray=new T.Raycaster()
for(const x of [-1.04,0,1.04]){
 ray.set(new T.Vector3(x,1.7,2).applyMatrix4(axis),new T.Vector3(0,0,-1).transformDirection(axis))
 const h=ray.intersectObjects([next.wgroup,group],true)[0]
 assert.equal(h.object.parent,group)
 assert.ok(Math.abs(h.distance-2.304)<.005)
}
const low=new T.Box3().setFromObject(group).min.y
assert.ok(Math.abs(low-.3)<.001)
const occlusion=[]
for(const x of [-1.55,-1.13,-.5,0,.54,1.08,1.55]){
 ray.set(new T.Vector3(x,2.1,2).applyMatrix4(axis),new T.Vector3(0,0,-1).transformDirection(axis))
 const hits=ray.intersectObjects([next.wgroup,group],true).slice(0,4)
 occlusion.push([x,...hits.map(h=>[+(2-h.distance).toFixed(3),h.object.material.userData.heritageMaterial||h.object.material.name])])
}
for(const k of [1,3,5]){
 const [,first,second]=occlusion[k]
 assert.equal(first[1],'palaceGlassV37')
 assert.ok(second[0]>-.84&&second[1]!=='shadow')
}
const glass=group.children.find(o=>o.material.userData.palaceGlassV37)
assert.ok(glass.material.transparent&&glass.material.depthWrite===false)
slot.set(false);assert.equal(digest(next.wgroup),sha)
console.log(JSON.stringify({occlusion,total,changed,unchanged:total-changed,restoredSHA:sha,audit:slot.audit},null,2))
