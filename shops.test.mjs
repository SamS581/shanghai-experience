import test from 'node:test'
import assert from 'node:assert/strict'
import {shops,businesses} from './shops.js'
test('shop fronts leave the cycle lane open and contain independent display areas',()=>{
 const signs=businesses.map(([cn])=>cn)
 const geometry=[]
 const record=(...args)=>geometry.push(args)
 const face=(material,x,y,s,w,h)=>record(material,x,y,s,.001,h,w)
 shops({box:record,pole:record,oval:record,leaf:record,beam:(m,a,b,w)=>{
  for(let [x,y,z] of [a,b])record(m,x,y,-z,w,w,w)
 },face,signs,lime:'lime',apricot:'apricot',glaze:'glass',glow:'glow',backlit:'rear',shades:[1,2,3,4]})
 const count=name=>geometry.filter(([m])=>m===name).length
 assert.equal(count('glass'),19)
 assert.equal(count('rear'),19)
 assert.equal(count('glow'),24)
 for(const [m,x,y,s,w,h,d,...angles] of geometry){
  assert.ok(m!==undefined)
  assert.ok([x,y,s,w,h,d,...angles].every(Number.isFinite))
  assert.ok(w>0&&h>0&&d>0)
  assert.ok(x-w/2>=6.9)
 }
 for(const [m,x,y,s] of geometry.filter(([m])=>m==='glass')){
  const rear=geometry.find(([mat,,,t])=>mat==='rear'&&t===s)
  assert.ok(rear[1]-x>3.8)
  assert.ok(geometry.some(([mat,,,t])=>signs.includes(mat)&&t===s))
 }
})
