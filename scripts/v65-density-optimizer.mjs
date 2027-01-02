import {makeNanjingDomainV40} from '../nanjing-approach-v40.js';
import {peopleV19Layout,auditPeopleV19Layout} from '../heritage-people-v19-layout.mjs';
import fs from 'node:fs';import {V65_NEAR_DENSITY,peopleV65NearLayout} from '../heritage-people-v65-near-density-layout.mjs';import assert from 'node:assert/strict';
const D=makeNanjingDomainV40(),base=peopleV19Layout(D),at=(arc,l)=>{const r=D.rows[Math.round(arc*2)];return{e:r.center[0]+r.normal[0]*l,s:r.center[1]+r.normal[1]*l};};
function configured(offsets,stops){const L={...base,actors:base.actors.map(x=>({...x})),loops:base.loops};
 for(const a of L.actors){if(a.loop>=0){const j=a.id%2,loop=L.loops[a.loop];a.masterOffset=loop.masterLength*offsets[a.group]+j*.16;a.offset=loop.remap(a.masterOffset);}else{let group=a.group-4,j=a.id%2,arc=stops[group]+j*1.3,l=group?(j?6.70:6.65):(j?-9.10:-9.15);Object.assign(a,at(arc,l));}}
 for(let i=8;i<12;i+=2){const a=L.actors[i],b=L.actors[i+1];a.yaw=Math.atan2(-(b.e-a.e),-(b.s-a.s));b.yaw=Math.atan2(-(a.e-b.e),-(a.s-b.s));}
 return L;
}
const ci=(arc,dir,t,weight=1)=>{const r=D.rows[Math.round(arc*2)],q=D.rows[Math.max(0,Math.min(160,Math.round(arc*2)+dir*2))],c=at(arc,D.lane(r)),de=q.center[0]-r.center[0],ds=q.center[1]-r.center[1],n=Math.hypot(de,ds);return {...c,de:de/n,ds:ds/n,t,arc,dir,weight};};
const scenes=[];
for(const arc of [8,20,32,40,52,64,72])for(const dir of [-1,1])for(const t of [0,20,50,90,140])scenes.push(ci(arc,dir,t,1));
for(const arc of [10,20,30,40,50,60,70])for(const dt of [-5,0,5])scenes.push(ci(arc,-1,Math.max(0,(80-arc)/1.2+dt),2));
for(const arc of [35,40,45])for(const t of [0,5,10,15])scenes.push(ci(arc,1,t,2.5));
const fov=Math.atan(Math.tan(51*Math.PI/360)*16/9),minDot=Math.cos(fov+.03);
function score(L,probes=scenes){let n=0,s=0,all=[],crowded=0,focus=0,focusN=0,zero=0,max=0;
 const cache=new Map();for(const c of probes){let ps=cache.get(c.t);if(!ps)cache.set(c.t,ps=L.actors.map(a=>L.pose(a,c.t)));
 const visible=[];for(let i=0;i<ps.length;i++){const a=ps[i],e=a.e-c.e,z=a.s-c.s,d=Math.hypot(e,z),f=(e*c.de+z*c.ds)/Math.max(1e-8,d);if(d>2&&d<38&&f>minDot)visible.push({i,d,ang:Math.atan2(e*c.ds-z*c.de,e*c.de+z*c.ds)});}
 // Approximate silhouette crowd occupancy; same heading/depth overlapping
 // bodies are not all counted as independently visible.
 visible.sort((a,b)=>a.d-b.d);const clear=[];
 for(const a of visible){if(clear.every(b=>Math.abs(a.ang-b.ang)>.18/b.d||Math.abs(a.ang-b.ang)>.18/a.d))clear.push(a);}
 const count=clear.length;n+=c.weight;s+=c.weight*count;all.push(count);if(count>=6)crowded+=c.weight;if(count<2)zero+=c.weight;max=Math.max(max,count);if(c.dir===1&&c.arc>=35&&c.arc<=45&&c.t<=15){focus+=count;focusN++;}
 }
 const mean=s/n,focusMean=focus/focusN,crowd=crowded/n,zeroF=zero/n;return {score:mean+1.5*crowd+.60*focusMean-.7*zeroF,mean,focusMean,crowd,zeroF,max,viewCount:all.length,counts:all};
}
const baseScore=score(base);console.log('base',JSON.stringify({...baseScore,counts:undefined}));
function validStop(group,arc){for(let j=0;j<2;j++){const l=group?(j?6.70:6.65):(j?-9.10:-9.15),p=at(arc+j*1.3,l);for(let k=0;k<8;k++){const a=k*Math.PI/4;if(!D.allowed(p.e+.34*Math.cos(a),p.s+.34*Math.sin(a)))return false;}if(Math.min(...D.path.map(q=>Math.hypot(q.e-p.e,q.s-p.s)))<1.6||Math.min(...D.poles.map(q=>Math.hypot(q[0]-p.e,q[1]-p.s)))<1.1)return false;}return true;}
const stopsA=Array.from({length:28},(_,i)=>10+i*2).filter(a=>validStop(0,a)),stopsB=[2.5,3.8,5.2,6.5,7.8,74,75,76].filter(a=>validStop(1,a));
console.log('stops',stopsA,stopsB);
let seed=18326539;function rng(){seed=(Math.imul(seed,1664525)+1013904223)|0;return (seed>>>0)/4294967296;}
const best=[];for(let i=0;i<1200;i++){
 const offs=[rng(),rng(),rng(),rng()];function gap(a,b){const d=Math.abs(a-b);return Math.min(d,1-d);}
 if(gap(offs[0],offs[1])<.17||gap(offs[2],offs[3])<.17)continue;
 const stops=[stopsA[Math.floor(rng()*stopsA.length)],stopsB[Math.floor(rng()*stopsB.length)]],L=configured(offs,stops),s=score(L);if(best.length<25||s.score>best.at(-1).summary.score){best.push({offs,stops,summary:s});best.sort((a,b)=>b.summary.score-a.summary.score);if(best.length>25)best.pop();}
}
const valid=[];for(const x of best){const L=configured(x.offs,x.stops),audit=auditPeopleV19Layout(D,L,{groundAt:null,mappedMargin:null});if(audit.valid){valid.push({...x,audit});if(valid.length>=4)break;}}
console.log('valid',JSON.stringify(valid.map(x=>({...x,summary:{...x.summary,counts:undefined}}))));

assert(valid.length>0&&valid[0].offs.every((x,i)=>x===V65_NEAR_DENSITY.offsets[i])&&valid[0].stops.every((x,i)=>x===V65_NEAR_DENSITY.stationaryArcs[i]),'Pinned configuration not reproduced');
const heldout=[];for(const arc of [14,24,34,44,54,64,74])for(const dir of [-1,1])for(const t of [11,39,76,116,166])heldout.push(ci(arc,dir,t,1));
for(const arc of [15,25,35,45,55,65,75])for(const dt of [-7,3,7])heldout.push(ci(arc,-1,Math.max(0,(80-arc)/1.2+dt),2));
for(const arc of [37.5,42.5])for(const t of [3,8,13])heldout.push(ci(arc,1,t,2.5));
const heldoutBaseline=score(base,heldout),heldoutSelected=score(peopleV65NearLayout(D),heldout);
assert(heldoutSelected.mean>heldoutBaseline.mean&&heldoutSelected.focusMean>heldoutBaseline.focusMean,'Candidate does not improve independent center-visibility probes');
const out=process.argv[2]??'/tmp/v65-density-opt-plan.json';
fs.writeFileSync(out,JSON.stringify({baseline:baseScore,best:valid,heldoutBaseline,heldoutSelected,scope:'Frustum/approximate direct source center density only, not visual/BVH or source people count. Native route audit candidate. Heldout schedule not used for selection.'},null,2));console.log('HELDOUT',JSON.stringify({baseline:{...heldoutBaseline,counts:undefined},selected:{...heldoutSelected,counts:undefined}}));
