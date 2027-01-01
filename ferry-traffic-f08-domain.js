// Source-informed representative inland traffic; not historical AIS or navigation guidance.
import {bundFrame,toWorld} from './bund-frame.js';
import {F05,crossingF05} from './ferry-side-berth-f05-domain.js';
export const F08={duration:F05.duration,clearanceM:15,bankBufferM:12,traffic:[
 {id:'dry500-north',classT:500,length:47,beam:8.8,draft:2.1,freeboard:1.04,startSouth:680,southRate:-2.7,slope:.9165817,intercept:57.933,variant:'open'},
 {id:'dry1000-south',classT:1000,length:64,beam:10.8,draft:2.7,freeboard:1.28,startSouth:420,southRate:2.7,slope:.83272245,intercept:-12.76731609,variant:'covered'}
]};
export function shoreBounds(s){
 const a=bundFrame.shoreline,i=a.findIndex(q=>q[0]>=s); if(i===0&&s===a[0][0])return a[0].slice(1);if(i<=0)return null;
 const l=a[i-1],r=a[i],f=(s-l[0])/(r[0]-l[0]);return [l[1]+f*(r[1]-l[1]),l[2]+f*(r[2]-l[2])];
}
export function trafficPose(v,t){
 const s=v.startSouth+v.southRate*t,e=v.slope*s+v.intercept,yaw=Math.atan2(v.slope*v.southRate,v.southRate),w=toWorld(e,s,0);
 return {id:v.id,en:[e,s],x:w[0],z:w[2],yaw,speed:Math.hypot(v.slope*v.southRate,v.southRate),seconds:t};
}
export function footprint(p,v){
 const along=[Math.sin(p.yaw),Math.cos(p.yaw)],side=[-along[1],along[0]],out=[];
 for(let a of [-v.length/2,0,v.length/2])for(let b of [-v.beam/2,0,v.beam/2])out.push([p.en[0]+a*along[0]+b*side[0],p.en[1]+a*along[1]+b*side[1]]);
 return out;
}
export function trafficAudit(){
 const out={checks:0,minConservativeHullClearanceM:Infinity,minInterTrafficClearanceM:Infinity,minHorizontalBankBufferM:Infinity,minBankClearanceM:Infinity,bad:[],ships:{}};
 for(const v of F08.traffic)out.ships[v.id]={minUserCenterM:Infinity,closestSeconds:null,speedMps:trafficPose(v,0).speed};
 for(let i=0;i<=Math.ceil(F08.duration*10);i++){
  const t=i/10,player=crossingF05(t/F05.duration),poses=F08.traffic.map(v=>trafficPose(v,t));
  for(let k=0;k<F08.traffic.length;k++){
   const v=F08.traffic[k],p=poses[k],center=Math.hypot(p.en[0]-player.en[0],p.en[1]-player.en[1]),c=center-Math.hypot(v.length,v.beam)/2-Math.hypot(F05.halfHullLength,F05.halfHullBeam);
   if(center<out.ships[v.id].minUserCenterM){out.ships[v.id].minUserCenterM=center;out.ships[v.id].closestSeconds=t;}
   out.minConservativeHullClearanceM=Math.min(out.minConservativeHullClearanceM,c);
   if(c<F08.clearanceM)out.bad.push({v:v.id,t,c});
   for(const [e,s] of footprint(p,v)){
    const b=shoreBounds(s);out.checks++;if(!b){out.bad.push({v:v.id,t,s,reason:'outside mapped south range'});continue;}
    const c=Math.min(e-b[0],b[1]-e);out.minHorizontalBankBufferM=Math.min(out.minHorizontalBankBufferM,c);
    // Mapped shore polylines, actual point-to-segment Euclidean distance.
    let d=Infinity;
    for(let i=1;i<bundFrame.shoreline.length;i++)for(let k of [1,2]){
      let a=bundFrame.shoreline[i-1],b=bundFrame.shoreline[i],dx=b[k]-a[k],dz=b[0]-a[0],u=Math.max(0,Math.min(1,((e-a[k])*dx+(s-a[0])*dz)/(dx*dx+dz*dz)));
      d=Math.min(d,Math.hypot(e-a[k]-dx*u,s-a[0]-dz*u));
    }
    out.minBankClearanceM=Math.min(out.minBankClearanceM,d);
    if(c<=0||d<F08.bankBufferM)out.bad.push({v:v.id,t,c,d});
   }
  }
  const [a,b]=poses,[v,w]=F08.traffic,d=Math.hypot(a.en[0]-b.en[0],a.en[1]-b.en[1])-Math.hypot(v.length,v.beam)/2-Math.hypot(w.length,w.beam)/2;
  out.minInterTrafficClearanceM=Math.min(out.minInterTrafficClearanceM,d);if(d<F08.clearanceM)out.bad.push({t,d});
 }
 return out;
}
