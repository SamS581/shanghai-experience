import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeNanjingDomainV40} from './nanjing-approach-v40.js';
import {peopleV61Layout,auditV61Layout} from './heritage-people-v70-layout.mjs';
import {peopleV70HumanLookLayout} from './heritage-people-v70-human-look.mjs';
import {continuationLampPlanV71} from './nanjing-continuation-lightrow-v71.js';
test('combined V73 independent near source activities and four mid/far loops remain clear of V71 candidate poles',()=>{
 const d=makeNanjingDomainV40(),n=peopleV70HumanLookLayout(d),f=peopleV61Layout(d,{midDensityV70:true}),p=continuationLampPlanV71(),audit=auditV61Layout(d,f,{nearHumanLookV70:true,midDensityV70:true});
 assert(audit.valid);assert.equal(n.actors.length,12);assert.equal(f.actors.length,12);assert.equal(new Set(n.actors.map(x=>x.model)).size,12);assert.equal(new Set(f.actors.map(x=>x.model)).size,12);
 assert.equal(n.actors.filter(a=>a.prop==='sourceNativePhoneV70').length,1);assert.equal(n.actors.filter(a=>a.prop==='sourceNativeToteV70').length,2);
 let min=Infinity,checks=0;for(let t=0;t<=1200;t+=.25)for(const a of f.actors){let v=f.pose(a,t);for(const q of p.placements){checks++;min=Math.min(min,Math.hypot(v.e-q.center[0],v.s-q.center[1]));}}
 assert(min>.85+.35);console.log(JSON.stringify({checks,minActorCenterToContinuationPoleM:min,midActors:audit.midActors,farActors:6,nearActors:n.actors.length,guideMarginM:audit.minGuideM,bodyEnvelopeRadiusM:.85,poleClearanceRadiusM:.35}));
});
