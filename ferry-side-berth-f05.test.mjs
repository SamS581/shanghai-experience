import {test} from 'node:test';
import assert from 'node:assert/strict';
import {F05,berthFrame,sideDockPlate,fixedSideSeam,safeSideHandoff,crossingF05,f05Routes,f05Length,sampleF05,boatLocalAtDock,f05MapAudit,makeF05Traversal} from './ferry-side-berth-f05-domain.js';
import {F04 as D} from './ferry-f04-domain.js';
import {bundFrame} from './bund-frame.js';
test('exact original OSM markers, distinct unmeasured side-contact displacement',()=>{
 assert.deepEqual(berthFrame('west').marker,bundFrame.piers.jinling.en);
 assert.deepEqual(berthFrame('east').marker,bundFrame.piers.dongchang.en);
 assert.ok(Math.abs(Math.hypot(...berthFrame('west').contact.map((v,i)=>v-berthFrame('west').marker[i]))-10)<1e-8);
 assert.equal(berthFrame('west').side,1);assert.equal(berthFrame('east').side,-1);
});
test('lower seam at actual F04 local edge, zero world-height mismatch and map scale',()=>{
 for(let bank of ['west','east'])for(let tide of [-F05.maxTide,0,F05.maxTide]){
  const f=berthFrame(bank),p=sideDockPlate(bank,-.11,tide),seam=fixedSideSeam(bank,-.11,tide),safe=safeSideHandoff(bank,-.11,tide);
  assert.deepEqual(p.end.en,seam.en);assert.equal(p.end.y,seam.height);assert.equal(seam.height,-.11+tide+D.lowerY);
  let loc=boatLocalAtDock(bank,seam.en);assert.ok(Math.abs(loc[0]-f.side*D.upperHalfX)<1e-9);assert.ok(Math.abs(loc[1])<1e-9);
  let r=f05Routes(-.11,tide);let arc=bank==='west'?r.west.at(-1).arc:0,q=sampleF05(bank,arc,0,-.11,tide,r);assert.ok(Math.hypot(...q.world.map((v,i)=>v-safe.world[i]))<1e-8);
  assert.ok(p.grade>.06&&p.grade<.08);
 }
});
test('mapped strip and rounded hull avoid mapped pier footprints at both docks and sampled crossing',()=>{
 let a=f05MapAudit();for(let bank of ['west','east']){let b=a.banks[bank];assert.equal(b.stripOutside,0);assert.equal(b.hull.intersections,0);for(let [tide,grade] of b.grade)assert.ok(grade<.20,[bank,tide,grade]);}
 assert.equal(a.passage.intersections,0);assert.ok(a.passage.samples>100000);
});
test('geographic side-berth crossing continuous; no scale folding',()=>{
 let a=crossingF05(0),b=crossingF05(1);assert.ok(Math.hypot(a.en[0]-b.en[0],a.en[1]-b.en[1])>930);
 for(let x of [.045,.955]){let l=crossingF05(x-1e-8),r=crossingF05(x+1e-8);assert.ok(Math.hypot(l.x-r.x,l.z-r.z)<.001);assert.ok(Math.abs(l.yaw-r.yaw)<1e-6)}
});
test('actual lower side transfer preserves lateral world position, supports boarding and disembarking',()=>{
 let c=makeF05Traversal(),r=c.routes,len=r.west.at(-1).arc;c.inspect({arc:len-.25,lateral:.25});
 let before=sampleF05('west',len,.25,-.11,0,r),s=c.routeAdvance(.25,0);
 assert.equal(s.stage,'deck');assert.equal(s.level,'lower');assert.ok(Math.abs(s.x-F05.transferX)<1e-8);assert.ok(Math.abs(Math.abs(s.z)-.25)<1e-8);
 let [x,z]=boatLocalAtDock('west',before.en);assert.ok(Math.hypot(x-s.x,z-s.z)<1e-8);
 assert.ok(!c.depart());s=c.deckAdvance(-1.9,0);assert.ok(s.x<4.4);assert.ok(c.depart());
 s=c.deckAdvance(0,0,41);assert.equal(s.stage,'deck');assert.ok(Math.abs(s.progress-.5)<1e-8);
 s=c.deckAdvance(-5.8,0,41.01);assert.equal(s.progress,1);assert.ok(s.x<-2.0);s=c.deckAdvance(-4.4,0);assert.equal(s.stage,'east');assert.ok(s.arc>0);assert.ok(s.arc<4);
});
test('closed gates prevent leaving bank; afloat side cannot transfer',()=>{
 let c=makeF05Traversal(),len=c.routes.west.at(-1).arc;c.inspect({stage:'west',arc:len-4,progress:.25});
 let s=c.routeAdvance(100);assert.equal(s.stage,'west');let hinge=c.routes.west.find(r=>r.role==='articulated plate hinge');assert.ok(s.arc<=hinge.arc);
 c.inspect({stage:'deck',level:'lower',x:3,z:0,progress:.5,riding:false});s=c.deckAdvance(4,0);assert.equal(s.stage,'deck');assert.ok(s.x<4.50);
});
test('reject unsupported tide scenario rather than invent a survey or grade',()=>assert.throws(()=>f05Routes(-.11,1.5)));
