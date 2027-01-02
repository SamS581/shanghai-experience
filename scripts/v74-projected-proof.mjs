import fs from 'node:fs';import * as T from 'three';
import {peopleV74Layout} from '../heritage-people-v74-layout.mjs';import {makeNanjingDomainV40} from '../nanjing-approach-v40.js';import {toWorld} from '../bund-frame.js';import {v74ProjectedHeightPx,v74RecommendedTextureTier} from '../heritage-people-v74-texture-tier.js';
const D=makeNanjingDomainV40(),L=peopleV74Layout(D),views=[308,720,1080,1440,2160],reports=[];let tests=0;
for(const a of L.actors){
 const points=a.loop<0?[{e:a.e,s:a.s}]:Array.from({length:Math.ceil(L.loops[a.loop].length/.25)},(_,i)=>L.loops[a.loop].pose(i*.25));
 const stats={};for(const h of views)stats[h]={max:0,min:Infinity,source:0,t512:0,t256:0};
 let minDist=Infinity;
 for(const p of points){const root=new T.Vector3(...toWorld(p.e,p.s,-.112));
  // Every half-meter guide station, camera looks toward actor midpoint with
  // optional 10deg pitch and yaw offsets; arbitrary user lateral exploration
  // can be closer than this guide route. Near cohort always source by default.
  for(const s of D.path){const pos=new T.Vector3(...toWorld(s.e,s.s,1.538)),q=root.clone().add(new T.Vector3(0,1.05,0)).sub(pos),bearing=Math.atan2(-q.x,q.z)*180/Math.PI,elevation=Math.atan2(q.y,Math.hypot(q.x,q.z))*180/Math.PI;
   minDist=Math.min(minDist,Math.hypot(q.x,q.z));const n=v74ProjectedHeightPx(root,{position:pos,bearing,elevation,verticalFOV:42,viewportHeight:720});
   // The pixel extent scales linearly with viewport height. Report also the
   // slightly off-center look case so tiers aren't based on center gaze only.
   const off=v74ProjectedHeightPx(root,{position:pos,bearing:bearing+10,elevation:elevation+10,verticalFOV:42,viewportHeight:720}),px=Math.max(n,off);tests+=2;
   for(const h of views){const z=px*h/720,k=stats[h];k.max=Math.max(k.max,z);k.min=Math.min(k.min,z);const tier=v74RecommendedTextureTier(z);k[tier==='source'?'source':tier==='512'?'t512':'t256']++;}
  }
 }
 reports.push({id:a.source,kind:a.kind,minGuideHorizontalDistanceM:minDist,viewportHeight:stats});
}
fs.writeFileSync((process.argv[2]??'/tmp/v74-projected-proof.json'),JSON.stringify({tests,verticalFOV:42,bodyHeightM:2.1,bodyRadiusM:.85,actors:reports,limits:'Direct eye-height native guide samples and representative gaze offset. Arbitrary free lateral camera and reflection may be closer; runtime projection audit before selecting any tier; not an image quality guarantee.'},null,2));
console.log('projection tests',tests);for(const h of views){for(const kind of ['stand','walk']){const a=reports.filter(r=>r.kind===kind);console.log(h,kind,'max',Math.max(...a.map(r=>r.viewportHeight[h].max)),'min',Math.min(...a.map(r=>r.viewportHeight[h].min)), 'safe512-all-actor',a.filter(r=>r.viewportHeight[h].max<=128).length,'safe256-all-actor',a.filter(r=>r.viewportHeight[h].max<=64).length);}}
