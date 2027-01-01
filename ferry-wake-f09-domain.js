// Source-informed visual morphology only. This is not a fluid/nav simulation.
import {F05,crossingF05} from './ferry-side-berth-f05-domain.js';
import {F08,trafficPose} from './ferry-traffic-f08-domain.js';
export const F09={steps:13,range:72,stepM:6,actors:[
 {id:'dongjin-player',length:27,beam:10.6,range:72,foam:1.0,side:.92,spread:.25,power:1},
 ...F08.traffic.map(v=>({id:v.id,length:v.length,beam:v.beam,range:72,foam:v.variant==='open'?.79:.72,side:.60,spread:.21,power:1,traffic:v}))
]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export function actorPose(v,t){return v.traffic?trafficPose(v.traffic,t):crossingF05(clamp(t/F05.duration,0,1));}
export function sternAt(v,t){let p=actorPose(v,t);return [p.x+Math.sin(p.yaw)*(v.length/2-.16),p.z+Math.cos(p.yaw)*(v.length/2-.16)];}
export function strength(v,t,traffic=true){if(v.traffic)return traffic?1:0;return smooth(2.7,8.5,t)*(1-smooth(73,80,t));}
export function historicalWake(v,t,{traffic=true}={}){
 const p=actorPose(v,t),active=strength(v,t,traffic),stern=sternAt(v,t);
 // Resample the actual authored stern trajectory in distance, not time.
 // A repeated berth location has exactly zero valid wake length; no backwards
 // invented track beyond departure. Cargo may have prehistory already in river.
 const points=[{xz:stern,d:0,age:0,power:active}];let prev=stern,srcT=t,dist=0;
 const stop=v.traffic?t-30:Math.max(0,t-24),delta=.115;
 for(let s=t-delta;s>=stop-1e-8&&points.length<F09.steps;s-=delta){
  let q=sternAt(v,s),seg=Math.hypot(q[0]-prev[0],q[1]-prev[1]);
  if(seg>1e-8){
   while(points.length<F09.steps&&points.length*F09.stepM<=dist+seg){
    let d=points.length*F09.stepM,f=(d-dist)/seg,st=srcT+(s-srcT)*f;
    if(v.traffic||st>=0)points.push({xz:[prev[0]+(q[0]-prev[0])*f,prev[1]+(q[1]-prev[1])*f],d,age:t-st,power:strength(v,st,traffic)});
   }
   dist+=seg;
  }prev=q;srcT=s;
 }
 let count=points.length;
 // Uniform array fixed size. Invalid tail samples repeat endpoint with negative sentinel.
 while(points.length<F09.steps){let k=points.at(-1);points.push({...k,d:-1,power:0});}
 let half=v.beam/2,ring=[]
 for(let q of points.slice(0,count)){let ext=half+q.d*v.spread+6;ring.push([q.xz[0]-ext,q.xz[1]-ext],[q.xz[0]+ext,q.xz[1]+ext]);}
 ring.push([p.x-v.length/2-half-10,p.z-v.length/2-half-10],[p.x+v.length/2+half+10,p.z+v.length/2+half+10]);
 let bounds=[Math.min(...ring.map(a=>a[0])),Math.min(...ring.map(a=>a[1])),Math.max(...ring.map(a=>a[0])),Math.max(...ring.map(a=>a[1]))];
 return {v,t,p,active,count,points,bounds};
}
export function wakeState(seconds,traffic=true){if(!Number.isFinite(seconds)||seconds<0||seconds>82)throw Error('F09 requires authored crossing seconds 0..82');return F09.actors.map(v=>historicalWake(v,seconds,{traffic}));}
export function closestWake(p,s){
 let best={d:-1,r:Infinity,side:0,power:0,along:null,across:null};
 for(let i=1;i<s.count;i++){let a=s.points[i-1],b=s.points[i],dx=b.xz[0]-a.xz[0],dz=b.xz[1]-a.xz[1],l=Math.hypot(dx,dz),u=clamp(((p[0]-a.xz[0])*dx+(p[1]-a.xz[1])*dz)/(l*l),0,1),x=p[0]-a.xz[0]-u*dx,z=p[1]-a.xz[1]-u*dz,r=Math.hypot(x,z);
  if(r<best.r)best={d:a.d+(b.d-a.d)*u,r,side:(x*-dz+z*dx)/l,power:a.power+(b.power-a.power)*u,along:[dx/l,dz/l],across:[-dz/l,dx/l]};
 }return best;
}
export function domainAudit(){
 let count=0,maxLengthError=0,minSeg=Infinity,maxSeg=0,maxPastAge=0,invalid=0,range=0;
 for(let i=0;i<=820;i++){let t=i/10;for(let s of wakeState(t,true)){
  count++;for(let j=0;j<s.count;j++){
   let q=s.points[j],p=sternAt(s.v,t-q.age);maxLengthError=Math.max(maxLengthError,Math.hypot(q.xz[0]-p[0],q.xz[1]-p[1]));maxPastAge=Math.max(maxPastAge,q.age);range=Math.max(range,q.d);
   if(q.age<0||q.d!==j*F09.stepM||!q.xz.every(Number.isFinite)||q.xz[0]<s.bounds[0]||q.xz[1]<s.bounds[1]||q.xz[0]>s.bounds[2]||q.xz[1]>s.bounds[3])invalid++;
   if(j){let l=Math.hypot(q.xz[0]-s.points[j-1].xz[0],q.xz[1]-s.points[j-1].xz[1]);minSeg=Math.min(minSeg,l);maxSeg=Math.max(maxSeg,l);if(!(l>1e-4&&l<=F09.stepM+.001))invalid++;}
   }
   if(s.points.slice(s.count).some(q=>q.d!==-1))invalid++;
 }}
 return {actorFrames:count,maxLengthErrorM:maxLengthError,minChordM:minSeg,maxChordM:maxSeg,maxPastAgeSeconds:maxPastAge,maxHistoryLengthM:range,invalid,scope:'resampled authored stern mesh positions, not exact fluid movement or actual ferry track speed'};
}
