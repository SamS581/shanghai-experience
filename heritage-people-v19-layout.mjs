// Source-grounded, opt-in anonymous groups for existing V40 Nanjing district.
// Companion lanes are authored, not measured visitor trajectories or density.
import {auditPeopleV17Layout} from './heritage-people-v17-layout.mjs';
const names=['hannah_casual_shirt','mei_casual','mia_smart','kenji_formal','carlos_casual','andre_casual','olivia_smart','noah_smart'];
const lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const wrap=(d,n)=>((d%n)+n)%n;
function locate(cum,d){let lo=0,hi=cum.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(cum[m]<=d)lo=m;else hi=m;}return lo;}
function cumulative(pts){const L=[0];for(let i=1;i<pts.length;i++)L.push(L.at(-1)+dist(pts[i],pts[i-1]));return L;}
function route(pts,master){
 const cum=cumulative(pts),length=cum.at(-1),masterLength=master.at(-1);
 function point(d){d=wrap(d,length);const i=locate(cum,d),f=(d-cum[i])/(cum[i+1]-cum[i]);return [lerp(pts[i][0],pts[i+1][0],f),lerp(pts[i][1],pts[i+1][1],f)];}
 function remap(d){const k=Math.floor(d/masterLength),u=d-k*masterLength,i=locate(master,u),f=(u-master[i])/(master[i+1]-master[i]);return k*length+lerp(cum[i],cum[i+1],f);}
 return {pts,length,masterLength,remap,pose(d){const p=point(d),a=point(d-.045),b=point(d+.045);return {e:p[0],s:p[1],yaw:Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))}}};
}
function at(domain,a,l){const rows=domain.rows,k=Math.min(rows.length-2,Math.max(0,Math.floor(a*2))),r=rows[k],r1=rows[k+1],f=a*2-k;return [lerp(r.center[0],r1.center[0],f)+lerp(r.normal[0],r1.normal[0],f)*l,lerp(r.center[1],r1.center[1],f)+lerp(r.normal[1],r1.normal[1],f)*l];}
function companionTracks(domain,start,end,center,R,halfGap=.47){
 const A=start+R,B=end-R,N=Math.ceil((B-A)/.15),K=64;
 // Free-space macro lanes and turns use the exact V40 source chart.
 // Angular endpoint easing preserves tangent velocity at straight/turn seam.
 // The outside walker travels farther through turns (individual gait).
 function points(off){
  const phi=t=>{const r=R/(R+off),w=.35;return t+(r-1)*(t*Math.exp(-t/w)+(t-Math.PI)*Math.exp((t-Math.PI)/w));};
  const pts=[];
  for(let i=0;i<=N;i++)pts.push(at(domain,lerp(A,B,i/N),center+R+off));
  for(let i=1;i<=K;i++){const t=phi(i*Math.PI/K),s=Math.sin(t);pts.push(at(domain,B+(R+off)*s,center+(R+off)*Math.cos(t)));}
  for(let i=1;i<=N;i++)pts.push(at(domain,lerp(B,A,i/N),center-R-off));
  for(let i=1;i<=K;i++){const t=Math.PI+phi(i*Math.PI/K),s=Math.sin(t);pts.push(at(domain,A+(R+off)*s,center+(R+off)*Math.cos(t)));}
  pts[pts.length-1]=[...pts[0]];return pts;
 }
 const master=cumulative(points(0));return [-halfGap,halfGap].map(off=>route(points(off),master));
}
export function peopleV19Layout(D){
 // Distribute companions across the entire route rather than clumping both
 // groups on the same longitudinal strip at the authored start phase.
 const loops=[...companionTracks(D,7,74,-5.15,1.65),...companionTracks(D,11,73,5.5,1.55)],actors=[];
 for(let l=0;l<2;l++)for(let g=0;g<2;g++)for(let j=0;j<2;j++){
  const k=l*4+g*2+j,loop=l*2+j,masterOffset=loops[loop].masterLength*([[.10,.43],[.38,.80]][l][g])+j*.16;
  actors.push({id:k,kind:'walk',model:names[k],clip:'Walk',loop,group:l*2+g,masterOffset,offset:loops[loop].remap(masterOffset),phase:(k*.387+j*.273)%1.2,scale:[.97,1.015,.99,1.025,.98,1,1.03,.96][k],speed:[1.035,1.065][l],paceAmp:[.30,.30][l],paceOmega:[.20,.17][l],pacePhase:l*1.713});
 }
 // Encounter pair on the broader western slot and another in the open
 // forecourt ahead of the northern walking circuit. No new street furniture.
 const stops=[[25,-9.15,'emma_casual','Talk'],[26.30,-9.10,'ethan_casual','Idle'],[5.2,6.65,'ryan_smart_formal','Think'],[6.50,6.70,'priya_casual','Talk']];
 for(let i=0;i<stops.length;i++){const [arc,l,model,clip]=stops[i],p=at(D,arc,l);actors.push({id:8+i,kind:'stand',model,clip,loop:-1,e:p[0],s:p[1],yaw:0,group:4+Math.floor(i/2),phase:i*.731,scale:i%2?1.015:.98,speed:0});}
 for(let i=8;i<12;i+=2){const a=actors[i],b=actors[i+1];a.yaw=Math.atan2(-(b.e-a.e),-(b.s-a.s));b.yaw=Math.atan2(-(a.e-b.e),-(a.s-b.s));}
 function masterTravel(a,t){return a.speed*t+a.paceAmp*(Math.sin(t*a.paceOmega+a.pacePhase)-Math.sin(a.pacePhase));}
 function travel(a,t){return a.loop<0?0:loops[a.loop].remap(a.masterOffset+masterTravel(a,t))-a.offset;}
 return {loops,actors,sourceGroups:true,sideBySide:true,travel,pose(a,t){return a.loop>=0?loops[a.loop].pose(a.offset+travel(a,t)):a;},instantSpeed(a,t){return a.loop>=0?(travel(a,t+.04)-travel(a,t-.04))/.08:0}};
}
export function auditPeopleV19Layout(D,L,{groundAt=null,mappedMargin=null}={}){
 const base=auditPeopleV17Layout(D,L,{groundAt,mappedMargin});const errors=[...base.failures];
 let minPair=Infinity,maxPair=0,minNonGroup=Infinity,minSpeed=Infinity,maxSpeed=0,minForward=1,maxAcceleration=0,minSidePair=Infinity,sideChecks=0,turnChecks=0;
 const prior=[],vel=[];
 for(let t=0;t<=1200;t+=.25){
  const p=L.actors.map(x=>L.pose(x,t));
  for(let i=0;i<p.length;i++){
   const a=L.actors[i];if(a.loop>=0){const v=L.instantSpeed(a,t);minSpeed=Math.min(minSpeed,v);maxSpeed=Math.max(maxSpeed,v);if(vel[i]!=null)maxAcceleration=Math.max(maxAcceleration,Math.abs(v-vel[i])/.25);vel[i]=v;
    if(prior[i]){const e=p[i].e-prior[i].e,s=p[i].s-prior[i].s;minForward=Math.min(minForward,(-e*Math.sin(p[i].yaw)-s*Math.cos(p[i].yaw))/Math.hypot(e,s));}
   }
   for(let j=i+1;j<p.length;j++){
    const d=Math.hypot(p[i].e-p[j].e,p[i].s-p[j].s),b=L.actors[j];
    if(a.group!==b.group)minNonGroup=Math.min(minNonGroup,d);
    else if(a.loop>=0){minPair=Math.min(minPair,d);maxPair=Math.max(maxPair,d);const yawGap=Math.abs(Math.atan2(Math.sin(p[j].yaw-p[i].yaw),Math.cos(p[j].yaw-p[i].yaw)));if(yawGap<.15){minSidePair=Math.min(minSidePair,d);sideChecks++;}else turnChecks++;}
   }
  }
  prior.splice(0,prior.length,...p);
 }
 if(minPair<.88||maxPair>1.55||minNonGroup<.85||minSpeed<.65||maxSpeed>1.56||minForward<.90||maxAcceleration>1.3)errors.push({kind:'companion-path',minPair,maxPair,minNonGroup,minSpeed,maxSpeed,minForward,maxAcceleration});
 if(new Set(L.actors.map(x=>x.model)).size!==12)errors.push({kind:'repeated-identity'});
 return {...base,valid:base.valid&&errors.length===0,failures:errors,failureCount:errors.length,sourceModelCount:12,sourceGroups:true,sideBySide:true,minimumCompanionDistanceM:minPair,maximumCompanionDistanceM:maxPair,minimumNonGroupDistanceM:minNonGroup,minimumInstantSpeedMps:minSpeed,maximumInstantSpeedMps:maxSpeed,minimumActualMotionForwardDot:minForward,maxAccelerationMps2:maxAcceleration,minSidePair,sideChecks,turnChecks,reviewDurationS:1200,limits:'Twelve distinct source rigs, authored social placements and four smooth companion tracks; 0.25s temporal clearance. No observed visitor identity, actual measured gait track, crowd count, or dynamic user-body collision.'};
}
