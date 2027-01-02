import {test} from 'node:test'
import assert from 'node:assert/strict'
import {metricWestRoute,walkerPose,routeEN,routeTangent,newWalker,advanceWalker,aimWalker,walkBand} from './metric-walk.js'
import {bundFrame,toWorld} from './bund-frame.js'
test('mapped route uses actual distance, exact reveal, and landward end, not 240m warp',()=>{
 const r=metricWestRoute;assert.equal(r.pointsEN.length,r.cumulativeM.length);assert.ok(r.lengthM>900&&r.lengthM<910);assert.ok(Math.abs(r.revealM-90.74039585)<1e-6)
 assert.deepEqual(routeEN(0),bundFrame.nanjingPedestrianEndEN);assert.deepEqual(routeEN(r.revealM),bundFrame.stations.reveal)
 assert.ok(Math.abs(Math.hypot(...routeEN(r.lengthM).map((v,i)=>v-bundFrame.stations.jinling_terminal[i]))-1.25)<1e-6)
 for(let i=1;i<r.pointsEN.length;i++)assert.ok(Math.abs(r.cumulativeM[i]-r.cumulativeM[i-1]-Math.hypot(...r.pointsEN[i].map((v,j)=>v-r.pointsEN[i-1][j])))<1e-6)
 assert.equal(r.lateralM.length,2259);assert.ok(r.lateralM.every(v=>v[1]>=.4&&v[2]>=.4&&v[1]<=1.15&&v[2]<=1.15));
})
test('guided real-distance walk walks both bank curve and terminals at physical speed, never teleports',()=>{
 const w=newWalker();let last=walkerPose(w),maxStep=0,frames=0
 while(!last.end&&frames++<8000){const next=advanceWalker(w,0,0,.1,true);maxStep=Math.max(maxStep,Math.hypot(next.world[0]-last.world[0],next.world[2]-last.world[2]));assert.ok(next.distance>=last.distance);last=next}
 assert.ok(last.end);assert.equal(w.distance,metricWestRoute.lengthM);assert.ok(maxStep<=.13501);assert.ok(frames>6600&&frames<6800)
})
test('manual free look movement, lateral clamp, reverse and tap target',()=>{
 const w=newWalker(metricWestRoute.revealM+12),p=walkerPose(w),direction=p.tangent
 for(let i=0;i<30;i++)advanceWalker(w,...p.right,.1,false)
 assert.ok(w.offset<=walkBand(w.distance)[1]&&w.offset>=-walkBand(w.distance)[0]);const a=w.distance
 for(let i=0;i<30;i++)advanceWalker(w,-direction[0],-direction[1],.1,false)
 assert.ok(w.distance<a-3);let target=walkerPose({distance:w.distance+4,offset:0});aimWalker(w,target.world[0],target.world[2]);for(let i=0;i<70;i++)advanceWalker(w,0,0,.1,false);assert.ok(Math.abs(w.distance-target.distance)<.25)
})
