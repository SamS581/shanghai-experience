import {test} from 'node:test'
import {Vector3} from 'three'
import {strict as assert} from 'node:assert'
import {palaceAnchor} from './anchor.mjs'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const root=process.env.V52_ROOT
test('Pinned Palace bay shares V52 HN1 centre and 3.35m clear width',{skip:!root},async()=>{
 const {toWorld}=await import(pathToFileURL(resolve(root,'bund-frame.js')))
 const {hotelFacadePlan}=await import(pathToFileURL(resolve(root,'nanjing-hotel-approach-v42.js')))
 const {palace}=JSON.parse(readFileSync(resolve(root,'reference/nanjing-hotel-approach-hn1.json')))
 const grade=-.13
 const f=(e,s,y)=>new Vector3(...toWorld(e,s,y))
 const a=f(...palace.fromEN,grade),b=f(...palace.toEN,grade)
 const o=hotelFacadePlan('palace',a.distanceTo(b)).retail.find(o=>o.index===1)
 assert.equal(o.w,3.35);assert.equal(o.hi-o.lo,4.55);assert.ok(o.omega)
 const basis=palaceAnchor(f,grade)
 assert.ok(Math.abs(basis.determinant()-1)<1e-10)
 assert.ok(new Vector3().applyMatrix4(basis).distanceTo(a.clone().lerp(b,o.x/a.distanceTo(b)))<1e-6)
 const walk=new Vector3(0,1.65,4.15).applyMatrix4(basis)
 assert.ok(Math.abs(walk.y-grade-1.65)<1e-6)
})
