import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bundFrame as b,toWorld,fromWorld,ferryTerminalPose} from './bund-frame.js'
test('Bund and ferry use one rigid metre-scale geographic frame',()=>{
  const x=b.stations.reveal, y=b.stations.south_walk
  assert.deepEqual(toWorld(...x),[0,0,-320])
  const a=toWorld(...x),c=toWorld(...y)
  assert.ok(Math.abs(Math.hypot(a[0]-c[0],a[2]-c[2])-Math.hypot(x[0]-y[0],x[1]-y[1]))<1e-8)
  for(const p of Object.values(b.stations)){const w=toWorld(...p,1.65);const r=fromWorld(...w);assert.ok(Math.hypot(r[0]-p[0],r[1]-p[1])<1e-8);assert.equal(r[2],1.65)}
})
test('continuous terminal trajectory reaches both real map anchors without skyline scaling',()=>{
  assert.deepEqual(ferryTerminalPose(0).world,toWorld(...b.piers.jinling.en))
  const end=ferryTerminalPose(1).world, expected=toWorld(...b.piers.dongchang.en)
  assert.ok(Math.hypot(end[0]-expected[0],end[2]-expected[2])<1e-8)
  assert.ok(b.crossing.straightTerminalDistanceM>900&&b.crossing.straightTerminalDistanceM<1050)
  let prev=ferryTerminalPose(0).world
  for(let i=1;i<=2000;i++){const w=ferryTerminalPose(i/2000).world; assert.ok(Math.hypot(w[0]-prev[0],w[2]-prev[2])<1);prev=w}
})
test('four distinct source landmark axes and named geographic building records',()=>{
  assert.equal(b.heroes.length,4);assert.ok(b.context.length>250)
  for(const h of b.heroes)assert.ok(h.publishedOrMappedHeight>400&&b.context.some(x=>x.id===h.id))
  assert.equal(new Set(b.heroes.map(x=>x.sceneXZ.join(','))).size,4)
})
