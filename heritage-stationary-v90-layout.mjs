import {peopleV70HumanLookLayout} from './heritage-people-v70-human-look.mjs';
import {peopleV61Layout} from './heritage-people-v70-layout.mjs';
import {peopleV74Layout} from './heritage-people-v74-layout.mjs';
import {peopleV79Layout} from './heritage-people-v79-layout.mjs';
import {continuationLampPlanV71} from './nanjing-continuation-lightrow-v71.js';
export const V90_SCAN_SPECS=Object.freeze([
 Object.freeze({alias:'stationary_a',arc:35,lateral:-9.5,turnDegrees:18,expectedEN:[-111.29885822412251,-117.79421525764954],expectedYaw:-2.6721271195958853,expectedFloorY:-.1119999960064888,sourceHeight:1.6856389045715332,bodyRadius:.52,triangles:10012,vertices:10693,soleProbes:113,supportProbes:59,sourceSha256:'ad42ac5e0c13a85560e4d9cde3897ce53375f81c05f0c4b711671004ec9d6672',bytes:21583652,path:'v87-hsrd-static-assets/stationary_a.glb'}),
 Object.freeze({alias:'stationary_b',arc:8,lateral:4.5,turnDegrees:-24,expectedEN:[-86.78938239828754,-135.8021466975127],expectedYaw:-.26357275184371043,expectedFloorY:-.1119999960064888,sourceHeight:1.6697132587432861,bodyRadius:.52,triangles:9996,vertices:10236,soleProbes:184,supportProbes:66,sourceSha256:'69c81f38858cbd045057579a9114145879ca8dd5ed8a1d796b0051d17bacdcd6',bytes:26589320,path:'v87-hsrd-static-assets/stationary_b.glb'})
]);
const dist=(a,b)=>Math.hypot(a.e-b.e,a.s-b.s);
const nearest=(p,arr)=>arr.reduce((m,q)=>Math.min(m,dist(p,q)),Infinity);
const segmentDistance=(p,a,b)=>{const de=b.e-a.e,ds=b.s-a.s,z=de*de+ds*ds,t=z?Math.max(0,Math.min(1,((p.e-a.e)*de+(p.s-a.s)*ds)/z)):0;return Math.hypot(p.e-a.e-t*de,p.s-a.s-t*ds);};
export function stationaryV90Layout(D,requested=['stationary_a','stationary_b']){
 if(!D?.rows?.length||!requested.length||requested.length>2||requested.some(a=>!V90_SCAN_SPECS.some(s=>s.alias===a))||new Set(requested).size!==requested.length)throw Error('Invalid stationary source selection');
 const actors=V90_SCAN_SPECS.filter(s=>requested.includes(s.alias)).map(spec=>{
  const r=D.rows[Math.round(spec.arc*2)];if(!r||Math.abs(r.arc-spec.arc)>1e-8)throw Error('Source arc mismatch');
  const e=r.center[0]+r.normal[0]*spec.lateral,s=r.center[1]+r.normal[1]*spec.lateral;
  // Source scans face local -Z; positive world yaw maps that to EN [sin,cos].
  // Face toward open street with a small authored orientation offset, preserving original captured pose.
  const yaw=Math.atan2(r.normal[0]*-Math.sign(spec.lateral),r.normal[1]*-Math.sign(spec.lateral))+spec.turnDegrees*Math.PI/180;
  if(Math.hypot(e-spec.expectedEN[0],s-spec.expectedEN[1])>1e-5||Math.abs(yaw-spec.expectedYaw)>1e-6)throw Error('V90 mapped pin mismatch');
  return {...spec,e,s,yaw,sha256:spec.sourceSha256};
 });
 return {actors,collisionMargin(e,s){return nearest({e,s},actors.map(a=>({e:a.e,s:a.s})))===Infinity?Infinity:Math.min(...actors.map(a=>dist({e,s},a)-a.bodyRadius));}};
}
// Conservative geometry clearance to the entire authored route, not a phase-dependent sample.
// Sample each closed moving path every ≤.10 m; subtract half spacing plus 1 mm.
export function auditStationaryV90Layout(D,L,{mappedMargin,groundAt}={}){
 if(!mappedMargin||!groundAt)throw Error('V90 requires actual native floor and mapped footprints');
 const oldNear=peopleV70HumanLookLayout(D),oldFar=peopleV61Layout(D,{midDensityV70:true}),v74=peopleV74Layout(D),v79=peopleV79Layout(D,undefined,{expandedFar:true}),layouts=[oldNear,oldFar,v74,v79];
 const moving=[];for(const old of layouts)for(const l of old.loops){const n=Math.ceil(l.length/.10);for(let i=0;i<n;i++)moving.push(l.pose(i*l.length/n));}
 const stat=layouts.flatMap(x=>x.actors.filter(a=>a.loop<0)),poles=[...D.poles,...continuationLampPlanV71().placements.map(p=>p.center)];
 const rows=[];
 for(const a of L.actors){
  const guide=Math.min(...D.path.slice(0,-1).map((p,i)=>segmentDistance(a,p,D.path[i+1]))),pole=Math.min(...poles.map(q=>Math.hypot(a.e-q[0],a.s-q[1]))),staticM=nearest(a,stat),movingSampleM=nearest(a,moving),movingM=movingSampleM-.051,ring=[];
  for(let i=0;i<16;i++){const t=i*Math.PI/8,e=a.e+.60*Math.cos(t),s=a.s+.60*Math.sin(t);ring.push({allowed:D.allowed(e,s),mapped:mappedMargin(e,s),floor:groundAt(e,s)});}
  const ground=groundAt(a.e,a.s),ringMin=Math.min(...ring.map(r=>r.mapped)),floorSpan=Math.max(...ring.map(r=>r.floor))-Math.min(...ring.map(r=>r.floor)),other=Math.min(Infinity,...L.actors.filter(b=>b!==a).map(b=>dist(a,b)));
  const valid=D.allowed(a.e,a.s)&&ring.every(r=>r.allowed&&Number.isFinite(r.floor))&&ringMin>.65&&Number.isFinite(ground)&&Math.abs(ground-a.expectedFloorY)<.025&&floorSpan<.025&&guide>2.65&&pole>1.55&&staticM>2.05&&movingM>1.75&&other>10;
  rows.push({alias:a.alias,e:a.e,s:a.s,yaw:a.yaw,guideM:guide,poleM:pole,existingStationaryM:staticM,movingLoopSampleM:movingSampleM,movingLoopConservativeM:movingM,minimumMappedRingM:ringMin,groundY:ground,floorRingSpanM:floorSpan,otherSourceM:Number.isFinite(other)?other:null,valid});
 }
 return {valid:rows.every(r=>r.valid),rows,loopSamples:moving.length,existingStaticCenters:stat.length,movingEnvelopeRadiusM:.85,sourceRadiusM:.52,guideMinimumUserExclusionRadiusM:1.17,phaseIndependentClearance:true,limits:'Representative authored stationary placement in mapped paver domain; source N13/N14 support incidental visitors, not surveyed person locations. V70/V74/V79 layouts and route not modified.'};
}
// Diagnostic camera only: same source-aligned eye height, no forced camera in tour.
export function stationaryV90ReviewPose(D,L,{alias,distance=3,angle=0,groundAt,mappedMargin}){
 const a=L.actors.find(x=>x.alias===alias);if(!a||![3,8].includes(distance)||!Number.isFinite(angle)||Math.abs(angle)>50)throw Error('Unknown V90 review pose');
 const t=a.yaw+angle*Math.PI/180,e=a.e+distance*Math.sin(t),s=a.s+distance*Math.cos(t),floor=groundAt(e,s);
 if(!D.allowed(e,s)||mappedMargin(e,s)<.65||L.collisionMargin(e,s)<.65||!Number.isFinite(floor))throw Error('Review camera outside safe paver route');
 return {e,s,y:floor+1.65,bearing:(Math.atan2(a.e-e,-(a.s-s))*180/Math.PI+360)%360,pitch:Math.atan2(a.expectedFloorY+1.12-(floor+1.65),distance)*180/Math.PI,eyeHeight:1.65,alias,distance,angle};
}
