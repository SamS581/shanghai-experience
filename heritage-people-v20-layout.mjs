import {approachLoop,auditPeopleV17Layout} from './heritage-people-v17-layout.mjs';
import {peopleV19Layout} from './heritage-people-v19-layout.mjs';
import {sourceModels} from './heritage-people-v20-palette.mjs';
export const farEnterM=26,nearReturnM=22;
export function farTier(wasFar,distance){return wasFar?distance>=nearReturnM:distance>=farEnterM;}
export function peopleV20FarLayout(D){const loop=approachLoop(D,32,77,-9.4,.8),actors=[];const offsets=[0,.13,.245,.37,.49,.63,.745,.87],scales=[1.015,.98,1.035,.97,.965,1.02,.985,1.03],order=[0,1,3,2,1,0,2,3];
 for(let i=0;i<8;i++)actors.push({id:12+i,kind:'walk',model:sourceModels[order[i]],clip:'Walk',loop:0,offset:loop.length*offsets[i],phase:[.13,.77,.39,1.07,.58,.02,.94,.25][i],scale:scales[i],speed:.89});
 function travel(a,t){return a.speed*t+.14*(Math.sin(.19*t+.82)-Math.sin(.82));}
 return {actors,loops:[loop],travel,pose(a,t){return loop.pose(a.offset+travel(a,t));}};
}
export function auditV20FarLayout(D,L,{groundAt=null,mappedMargin=null}={}){const base=auditPeopleV17Layout(D,L,{groundAt,mappedMargin}),N=peopleV19Layout(D);let minFarNear=Infinity,minFarFar=Infinity,minForward=1;
 const old=[];for(let t=0;t<=1200;t+=.25){const pp=L.actors.map(a=>L.pose(a,t)),qq=N.actors.map(a=>N.pose(a,t));for(let i=0;i<pp.length;i++){const p=pp[i];for(const q of qq)minFarNear=Math.min(minFarNear,Math.hypot(p.e-q.e,p.s-q.s));for(let j=i+1;j<pp.length;j++)minFarFar=Math.min(minFarFar,Math.hypot(p.e-pp[j].e,p.s-pp[j].s));if(old[i]){const e=p.e-old[i].e,s=p.s-old[i].s;minForward=Math.min(minForward,(-e*Math.sin(p.yaw)-s*Math.cos(p.yaw))/Math.hypot(e,s));}}
 old.splice(0,old.length,...pp);}
 return {...base,valid:base.valid&&minFarNear>1&&minFarFar>1.4&&minForward>.90,minFarNearM:minFarNear,minFarFarM:minFarFar,minForward,reviewDurationS:1200,sourceModels:sourceModels.length,farEnterM,nearReturnM,limits:'Authored repeated west-edge route and short source gait with measured geometry support; not actual density or trajectory. No crowd hidden at tier threshold.'};
}
