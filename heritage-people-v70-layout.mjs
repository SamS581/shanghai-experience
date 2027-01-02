import {peopleV70HumanLookLayout} from './heritage-people-v70-human-look.mjs';
import {peopleV65NearLayout} from './heritage-people-v65-near-density-layout.mjs';
import {approachLoop,auditPeopleV17Layout} from './heritage-people-v17-layout.mjs';
import {peopleV19Layout} from './heritage-people-v19-layout.mjs';
import source from './reference/nanjing-east-approach-v1.json' with {type:'json'};
// The same mapped OSM pedestrian way, extended only within actual V60 native
// ground. This is visual context, not an extension of the traversable route.
export const models=['andre_casual','mei_casual','carlos_casual','hannah_casual_shirt','kenji_formal','olivia_smart','priya_casual','noah_smart','emma_casual','ryan_smart_formal','mia_smart','ethan_casual'];
const nodes=source.wayNodes.map(n=>n.slice(1)),cum=[0];
for(let i=1;i<nodes.length;i++)cum.push(cum.at(-1)+Math.hypot(nodes[i][0]-nodes[i-1][0],nodes[i][1]-nodes[i-1][1]));
function at(a){let i=1;while(cum[i]<a&&i<cum.length-1)i++;const p=nodes[i-1],q=nodes[i],L=cum[i]-cum[i-1],f=(a-cum[i-1])/L,dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L;return {center:[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f],normal:[-dz,dx]};}
export function continuationDomain(D,midDensityV70=false){return {...D,rows:Array.from({length:Math.floor(cum.at(-1)*2)+1},(_,i)=>at(i/2)),allowed(e,s){let best=Infinity,arc=0;for(let i=1;i<nodes.length;i++){const p=nodes[i-1],q=nodes[i],L=cum[i]-cum[i-1],dx=(q[0]-p[0])/L,dz=(q[1]-p[1])/L,t=Math.max(0,Math.min(L,(e-p[0])*dx+(s-p[1])*dz)),d=Math.hypot(e-p[0]-dx*t,s-p[1]-dz*t);if(d<best){best=d;arc=cum[i-1]+t;}}return arc>(midDensityV70?84:108)&&arc<171&&best<6;}};}
export function peopleV61Layout(D,{midDensityV70=false}={}){
 const C=continuationDomain(D,midDensityV70),loops=midDensityV70?[approachLoop(C,89,108,-3.3,1.15),approachLoop(C,88,106,3.8,1.20),approachLoop(C,116,169,-3.3,1.15),approachLoop(C,115,166,3.8,1.20)]:[approachLoop(C,112,169,-3.3,1.15),approachLoop(C,116,166,3.8,1.20)];
 const actors=[];for(let k=0;k<12;k++){const stride=midDensityV70?3:6,l=Math.floor(k/stride),i=k%stride;actors.push({id:k+12,model:models[k],kind:'walk',clip:'Walk',loop:l,offset:loops[l].length*((midDensityV70?[.09,.39,.73]:[.055,.186,.334,.478,.695,.868])[i]+l*(midDensityV70?.015:.035)),phase:[.12,.39,.87,.25,1.06,.58,.77,.13,.91,.46,.02,.68][k],scale:[1.025,.97,1.04,.98,1.01,.96,1.015,.975,1.03,.96,1.02,.985][k],speed:l%2?.83:.91});}
 function travel(a,t){const p=a.loop*2.7;return a.speed*t+.21*(Math.sin(.19*t+p)-Math.sin(p));}
 return {domain:C,actors,loops,travel,pose(a,t){return loops[a.loop].pose(a.offset+travel(a,t));}};
}
export function auditV61Layout(D,L,{groundAt=null,mappedMargin=null,nearDensityV65=false,nearHumanLookV70=false,midDensityV70=false}={}){
 const base=auditPeopleV17Layout(L.domain,L,{groundAt,mappedMargin}),N=nearHumanLookV70?peopleV70HumanLookLayout(D):nearDensityV65?peopleV65NearLayout(D):peopleV19Layout(D);let pair=Infinity,near=Infinity,nearSame=Infinity,guide=Infinity,minForward=1;
 const old=[];for(let t=0;t<=1200;t+=.25){const pp=L.actors.map(a=>L.pose(a,t)),qq=N.actors.map(a=>N.pose(a,t));for(let i=0;i<pp.length;i++){const p=pp[i];for(let j=0;j<qq.length;j++){const q=qq[j],d=Math.hypot(p.e-q.e,p.s-q.s);near=Math.min(near,d);if(L.actors[i].model===N.actors[j].model)nearSame=Math.min(nearSame,d);}for(let j=i+1;j<pp.length;j++)pair=Math.min(pair,Math.hypot(p.e-pp[j].e,p.s-pp[j].s));if(old[i]){const e=p.e-old[i].e,s=p.s-old[i].s;minForward=Math.min(minForward,(-e*Math.sin(p.yaw)-s*Math.cos(p.yaw))/Math.hypot(e,s));}}
 old.splice(0,old.length,...pp);}
 guide=base.minGuideM;
 return {...base,valid:base.valid&&pair>2.0&&near>(midDensityV70?9:25)&&guide>(midDensityV70?6:25)&&minForward>.90&&new Set(L.actors.map(a=>a.model)).size===12,minFarNearM:near,minSameSourceSeparationM:nearSame,minFarFarM:pair,minForward,reviewDurationS:1200,sourceModels:models.length,midDensityV70,midActors:midDensityV70?6:0,limits:'Twelve distinct borrowed, animated source models in source-mapped visual-context circulation lanes. Exact mapped way centerline, authored representative motion/density, no tracked visitors. The repeated source wardrobe is never within the user route/near cohort; recognizable simultaneous repetitions additionally suppressed by native per-camera silhouette-angle test in runtime. No user-route extension.'};
}
