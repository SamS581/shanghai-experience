import {approachLoop} from './heritage-people-v17-layout.mjs';
import {peopleV70HumanLookLayout} from './heritage-people-v70-human-look.mjs';
import {peopleV61Layout,continuationDomain} from './heritage-people-v70-layout.mjs';
import pins from './v74-source-pins.json' with {type:'json'};
// Distinct licensed source-native civilian identities, not photographed
// Shanghai visitors. Explicitly exclude every V70 underlying body rig.
export const V74_STATIONARY_IDS=['Female_Adult_02','Male_Adult_04','Male_Adult_03','Female_Adult_07','Female_Adult_11','Male_Adult_05','Female_Adult_04','Male_Adult_09','Female_Adult_14','Male_Adult_07'];
export const V74_MOVING_IDS=['Female_Adult_09','Male_Adult_10','Female_Adult_12','Male_Adult_13','Female_Adult_13','Male_Adult_11','Male_Adult_14','Female_Adult_10','Male_Adult_16','Business_Female_02','Male_Adult_17','Male_Adult_20','Business_Male_04','Male_Adult_18'];
const at=(D,a,l)=>{const k=Math.floor(a*2),r=D.rows[k],s=D.rows[k+1],f=a*2-k;return {e:r.center[0]*(1-f)+s.center[0]*f+(r.normal[0]*(1-f)+s.normal[0]*f)*l,s:r.center[1]*(1-f)+s.center[1]*f+(r.normal[1]*(1-f)+s.normal[1]*f)*l};};
const dist=(a,b)=>Math.hypot(a.e-b.e,a.s-b.s);
const yaw=(a,b)=>Math.atan2(-(b.e-a.e),-(b.s-a.s));
export function peopleV74Layout(D){
 const C=continuationDomain(D,true),loops=[approachLoop(C,86,111,-8.8,1.15),approachLoop(C,86.5,111.5,8.05,1.0),approachLoop(C,114,164,-8.85,1.15),approachLoop(C,114,164,8.10,1.0)],actors=[];
 const anchors=[[14,-9.4],[16.25,-9.4],[29,-9.55],[31.25,-9.55],[43,-9.5],[45.25,-9.5],[51,-9.5],[53.25,-9.5],[64.5,-9.45],[66.75,-9.45]];
 for(let i=0;i<anchors.length;i++){const [arc,l]=anchors[i],p=at(D,arc,l),q=at(D,...anchors[i^1]),name=V74_STATIONARY_IDS[i];actors.push({id:i+24,source:name,gender:pins.models[name].gender,kind:'stand',clip:i%2?'listen':'talk',...p,yaw:yaw(p,q),loop:-1,offset:0,phase:1.215+i*.731,speed:0,scale:[1,.985,1.015,.97,1.005,.99,.985,1.01,.975,1.005][i]});}
 let k=0;
 for(let l=0;l<loops.length;l++){const n=l<2?3:4;for(let i=0;i<n;i++,k++){const name=V74_MOVING_IDS[k];actors.push({id:k+34,source:name,gender:pins.models[name].gender,kind:'walk',clip:(k%3===0?'stroll':'walk'),loop:l,offset:loops[l].length*((i+.18+(l%2)*.21)/n),phase:(k*.397+l*.193)%1.3,speed:[.84,.91,.97,.88][l],scale:[1,.99,1.015,.98,1.01,.99,.97,1.03,1.02,.985,.99,1,1.01,.98][k]});}}
 function travel(a,t){const p=a.loop*2.7+.3;return a.loop<0?0:a.speed*t+.18*(Math.sin(.19*t+p)-Math.sin(p));}
 return {actors,loops,travel,pose(a,t){return a.loop<0?a:loops[a.loop].pose(a.offset+travel(a,t));}};
}
// Continuous path clearance uses dense path sampling; native support and
// mapped boundary callbacks test each 0.85m radius body ring.
export function auditV74Layout(D,L,{groundAt,mappedMargin,contextGroundAt,dt=.25,duration=1200,ringStep=.1,ringSides=16}={}){
 const N=peopleV70HumanLookLayout(D),F=peopleV61Layout(D,{midDensityV70:true}),old=[...N.actors.map(a=>[N,a]),...F.actors.map(a=>[F,a])],guide=D.path,poles=D.poles.map(([e,s])=>({e,s}));
 const oldPaths=[...N.loops.flatMap(l=>l.pts),...N.actors.filter(a=>a.loop<0).map(a=>[a.e,a.s]),...F.loops.flatMap(l=>l.pts)].map(([e,s])=>({e,s}));
 const fail=[];let minGuide=Infinity,minPole=Infinity,minMap=Infinity,minOldPath=Infinity,minPair=Infinity,minPairOld=Infinity,bodySamples=0,floorSamples=0,maxRingStep=0,maxRouteStep=0,temporalChecks=0,minForward=1;
 const ring=.85,distMin=(p,P)=>Math.min(...P.map(a=>dist(p,a)));
 function test(p,standing){minGuide=Math.min(minGuide,distMin(p,guide));minPole=Math.min(minPole,distMin(p,poles));minOldPath=Math.min(minOldPath,distMin(p,oldPaths));
  const f=standing?groundAt:contextGroundAt,centerY=f?.(p.e,p.s);if(f&&!Number.isFinite(centerY))fail.push(['center-floor',p.e,p.s]);
  for(let i=0;i<ringSides;i++){const a=i*2*Math.PI/ringSides,e=p.e+ring*Math.cos(a),s=p.s+ring*Math.sin(a),q={e,s};bodySamples++;
   if(standing&&!D.allowed(e,s))fail.push(['near-body-domain',e,s]);if(mappedMargin){const m=mappedMargin(e,s);minMap=Math.min(minMap,m);if(m<.25)fail.push(['map-margin',e,s,m]);}
   if(f){const y=f(e,s);floorSamples++;if(!Number.isFinite(y))fail.push(['ring-floor',e,s]);else{maxRingStep=Math.max(maxRingStep,Math.abs(y-centerY));if(Math.abs(y-centerY)>.09)fail.push(['ring-step',e,s,y-centerY]);}}
  }return centerY;
 }
 for(const a of L.actors.filter(a=>a.loop<0))test(a,true);
 for(const l of L.loops){const n=Math.ceil(l.length/ringStep);let prev=null;for(let i=0;i<=n;i++){const p=l.pose(l.length*i/n),y=test(p,false);if(Number.isFinite(y)&&prev!==null){maxRouteStep=Math.max(maxRouteStep,Math.abs(y-prev));if(Math.abs(y-prev)>.04)fail.push(['route-step',p.e,p.s,y-prev]);}prev=Number.isFinite(y)?y:null;}}
 let previous=null;
 for(let t=0;t<=duration;t+=dt){const P=L.actors.map(a=>L.pose(a,t)),Q=old.map(([l,a])=>l.pose(a,t));for(let i=0;i<P.length;i++){const p=P[i];for(let j=i+1;j<P.length;j++){minPair=Math.min(minPair,dist(p,P[j]));temporalChecks++;}for(const q of Q){minPairOld=Math.min(minPairOld,dist(p,q));temporalChecks++;}if(previous&&L.actors[i].loop>=0){const e=p.e-previous[i].e,s=p.s-previous[i].s;minForward=Math.min(minForward,(-e*Math.sin(p.yaw)-s*Math.cos(p.yaw))/Math.hypot(e,s));}}
  previous=P;}
 // Paths never intersect radius 0.85 rings of earlier near/far actors. Dense
 // temporal minimum has conservative 0.26m margin for 0.25 sec time steps.
 if(minPair<1.96||minPairOld<1.96||minOldPath<1.75||minGuide<6||minPole<1.85||minForward<.93)fail.push(['spacing',minPair,minPairOld,minOldPath,minGuide,minPole,minForward]);
 if(new Set(L.actors.map(a=>a.source)).size!==L.actors.length)fail.push(['source-repeat']);
 return {valid:fail.length===0,failureCount:fail.length,failures:fail.slice(0,20),population:L.actors.length,stationary:L.actors.filter(a=>a.loop<0).length,walkers:L.actors.filter(a=>a.loop>=0).length,bodySamples,floorSamples,temporalChecks,minGuideM:minGuide,minPoleM:minPole,minMappedRingM:minMap,minOldPathM:minOldPath,minNewPairM:minPair,minOldPairM:minPairOld,minForward,maxRingStepM:maxRingStep,maxRouteStepM:maxRouteStep,reviewDurationS:duration,limits:'Representative authored animation/density. No track/identity correspondence to N13/N14; user path unchanged. Near group anchors remain outside guide corridor.'};
}
