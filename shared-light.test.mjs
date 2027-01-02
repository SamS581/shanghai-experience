import test from 'node:test'
import assert from 'node:assert/strict'
import {practical} from './shared-light.js'
import sources from './assets/skies.json' with {type:'json'}
import {CSM} from 'three/addons/csm/CSM.js'
import * as T from 'three'

test('all HDR probes have fixed byte and source identities',()=>{
 assert.equal(new Set(sources.map(s=>s.sha256)).size,4)
 for(const s of sources){
  assert.equal(s.license,'CC0-1.0')
  assert.match(s.sha256,/^[a-f0-9]{64}$/)
  assert.ok(s.bytes>0&&s.url.endsWith(s.name+'_1k.hdr'))
 }
})
test('three practical splits have 180 m far coverage and snap subtexel translations',()=>{
 const camera=new T.PerspectiveCamera(64,16/9,.05,3500)
 const c=new CSM({camera,parent:new T.Scene(),mode:'custom',customSplitsCallback:practical,
   maxFar:180,cascades:3,shadowMapSize:1536})
 const meters=c.breaks.map(b=>b*180)
 assert.equal(meters.length,3)
 assert.ok(Math.abs(meters[0]-17.361)<.001&&Math.abs(meters[1]-42.061)<.001)
 assert.equal(meters[2],180)
 camera.position.set(2,1.65,-20);camera.updateMatrixWorld();c.update()
 const normal=c.lightDirection.clone().normalize()
 const origins=c.lights.map(l=>l.position.clone().projectOnPlane(normal))
 camera.position.x+=.000001;camera.updateMatrixWorld();c.update()
 c.lights.forEach((l,i)=>assert.ok(l.position.clone().projectOnPlane(normal).distanceTo(origins[i])<1e-6))
 c.remove();c.dispose()
})
