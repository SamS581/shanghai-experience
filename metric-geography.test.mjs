import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {metricSource,buildMappedPlane,positionMappedPlane,triangleArea,metricCameraPose,METRIC_WATER_Y} from './metric-geography.js'
import {bundFrame,toWorld} from './bund-frame.js'

test('exact river and land polygon triangulations retain clipped source area and holes',()=>{
 for(const name of ['water','land']){
  const geom=buildMappedPlane(metricSource.river[name]);const area=triangleArea(geom)
  assert.ok(Math.abs(area-metricSource.river.areaM2[name])<.01,[name,area])
  const normal=geom.attributes.normal
  for(let i=0;i<normal.count;i++)assert.ok(normal.getZ(i)>.99)
 }
 assert.equal(metricSource.river.sourceRelease,'2026-12-16.0')
 assert.ok(Math.abs(metricSource.river.areaM2.water+metricSource.river.areaM2.land-3500*2480)<1e-5)
})
test('surface transform is metric and upward-facing; matches native GLB rigid registration',()=>{
 const geom=buildMappedPlane(metricSource.river.water),mesh=positionMappedPlane(new T.Mesh(geom),METRIC_WATER_Y)
 mesh.updateMatrixWorld();for(let i=0;i<geom.attributes.position.count;i++){
  const p=new T.Vector3().fromBufferAttribute(geom.attributes.position,i),actual=p.clone().applyMatrix4(mesh.matrixWorld),expected=new T.Vector3(...toWorld(p.x,-p.y,METRIC_WATER_Y))
  assert.ok(actual.distanceTo(expected)<1e-8)
 }
 const n=new T.Vector3(0,0,1).applyQuaternion(mesh.quaternion);assert.ok(n.distanceTo(new T.Vector3(0,1,0))<1e-10)
})
test('context footprint source IDs are distinct and never duplicate four registered hero models',()=>{
 const c=metricSource.context;assert.equal(new Set(c.context.map(b=>b.id)).size,c.context.length)
 assert.equal(c.context.length,509)
 for(const h of bundFrame.heroes)assert.ok(c.excludedHeroes.includes(h.id)&&!c.context.some(b=>b.id===h.id))
 for(const b of c.context)assert.ok(b.ring.length>=3&&b.height>=1&&b.heightSource)
 assert.deepEqual(metricCameraPose('reveal'),[0,1.65,-320]);assert.deepEqual(metricCameraPose('ferry_midpoint',3.45),toWorld(...bundFrame.stations.ferry_midpoint,3.45))
})

test('native east context replaces every east proxy exactly once, preserving West and heroes',async()=>{
 const {default:ex}=await import('./reference/metric-east-exclusions.json',{with:{type:'json'}});
 const ids=new Set(ex.rootProxySuppressIDs),e=metricSource.context.context.filter(b=>b.bank==='east');
 assert.equal(ids.size,129);assert.equal(ids.size,ex.rootProxySuppressIDs.length);
 assert.equal(e.length,ids.size);assert.deepEqual([...ids].sort(),e.map(b=>b.id).sort());
 assert.equal(ex.remainingRootEastProxyIDs.length,0);assert.equal(metricSource.context.context.filter(b=>!ids.has(b.id)).length,380);
 for(const h of bundFrame.heroes)assert.ok(!ids.has(h.id));
})

test('measured source native West detail replaces 15 exact proxy IDs, remaining context 365',async()=>{
 const {default:ex}=await import('./reference/metric-west-exclusions.json',{with:{type:'json'}})
 const ids=new Set(ex.rootProxySuppressIDs),remaining=new Set(ex.remainingRootWestProxyIDs),west=metricSource.context.context.filter(b=>b.bank==='west');
 assert.equal(ids.size,15);assert.equal(remaining.size,365);assert.ok(west.every(b=>ids.has(b.id)!==remaining.has(b.id)));assert.equal(west.length,380)
 const {default:lamps}=await import('./reference/metric-lanterns.json',{with:{type:'json'}});assert.equal(lamps.positionsEUpS.length,22);assert.ok(lamps.positionsEUpS.every(p=>p.every(Number.isFinite)&&Math.abs(p[1]-4.26)<.001));
 const {default:h}=await import('./reference/metric-hero-anchors.json',{with:{type:'json'}});assert.deepEqual(h.heroes.map(x=>x.id).sort(),bundFrame.heroes.map(x=>x.id).sort());assert.ok(h.heroes.every(x=>Number.isFinite(x.publishedHeight)))
})
