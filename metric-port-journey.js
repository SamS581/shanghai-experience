import {toWorld,fromWorld} from './bund-frame.js'
import {F04,canOccupy} from './ferry-f04-domain.js'
import source from './reference/metric-terminal-route.json' with {type:'json'}
export const terminalJourneySource=source,gateArcM=source.legacyRootHandoff.westArcM
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t)
const lerpYaw=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const a=source.berths.west,b=source.berths.east,add=(v,w,k=1)=>v.map((q,i)=>q+k*w[i]),wc=add(a.center,a.out,21),ec=add(b.center,b.out,21),delta=ec.map((v,i)=>v-wc[i]),midYaw=Math.atan2(delta[0],delta[1]);
// Exact earlier F05 modeled maneuver retained; observed map geometry, not
// vessel-control instructions or a surveyed real service trajectory.
export function dockedCrossing(progress){
 const u=clamp(progress,0,1);let en,yaw
 if(u<.045){en=a.center.map((v,i)=>mix(v,wc[i],smooth(u/.045)));yaw=a.yaw}
 else if(u>.955){en=ec.map((v,i)=>mix(v,b.center[i],smooth((u-.955)/.045)));yaw=b.yaw}
 else {const k=(u-.045)/.91;en=wc.map((v,i)=>mix(v,ec[i],smooth(k)));yaw=k<.095?lerpYaw(a.yaw,midYaw,smooth(k/.095)):k>.905?lerpYaw(midYaw,b.yaw,smooth((k-.905)/.095)):midYaw}
 return {progress:u,en,yaw,world:toWorld(...en,source.heightDatum.vesselUpperY??1.12),dock:u===0?'west':u===1?'east':null}
}
export function sampleTerminal(bank,arc,lateral=0){
 const rows=source.routes[bank],start=bank==='west'?source.legacyRootHandoff.terminalArcM:0,end=rows.at(-1).arc
 arc=clamp(arc,start,end);const i=Math.max(1,rows.findIndex(r=>r.arc>=arc)),A=rows[i-1],B=rows[i],f=clamp((arc-A.arc)/(B.arc-A.arc),0,1),len=B.arc-A.arc,d=B.en.map((v,j)=>(v-A.en[j])/len),half=mix(A.halfWidth,B.halfWidth,f),off=clamp(lateral,-half,half),en=[mix(A.en[0],B.en[0],f)-d[1]*off,mix(A.en[1],B.en[1],f)+d[0]*off],y=mix(A.y,B.y,f),tangent=d.map(v=>-v),right=[-tangent[1],tangent[0]]
 return {bank,arc,lateral:off,world:toWorld(...en,y+1.65),en,y,tangent,right,half,start,end}
}
const museum=[{x0:-.76,x1:.76,z0:-6.73,z1:-3.07},{x0:-.76,x1:.76,z0:2.65,z1:6.31}]
export function lowerLegal(x,z,side=0){return z>=-7.6&&z<=6.85&&canOccupy('lower',x,z,side)&&!museum.some(o=>x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1)}
export function lowerPose(x,z,elapsed=0){const ship=dockedCrossing(elapsed/82),c=Math.cos(ship.yaw),s=Math.sin(ship.yaw);return {ship,x,z,world:[ship.world[0]+c*x+s*z,ship.world[1]+F04.lowerY+1.65,ship.world[2]-s*x+c*z]}}
export function newPortJourney(bank='west',arc=bank==='west'?source.legacyRootHandoff.terminalArcM:0){return {stage:bank,arc,lateral:0,elapsed:bank==='east'?82:0,riding:false,x:0,z:0,aim:null,done:false}}
export function newLowerJourney(elapsed=0,x=1.6,z=0){if(!lowerLegal(x,z,elapsed===0?1:elapsed>=82?-1:0))throw Error('Unsafe native lower deck point');return {stage:'lower',arc:0,lateral:0,elapsed:clamp(elapsed,0,82),riding:elapsed>0&&elapsed<82,x,z,aim:null,done:false}}
export function portPose(s){if(s.stage==='lower')return lowerPose(s.x,s.z,s.elapsed);const terminal=sampleTerminal(s.stage,s.arc,s.lateral),ship=dockedCrossing(s.stage==='west'?0:1);return {...terminal,ship}}
function normMove(dx,dz,step){const n=Math.max(Math.hypot(dx,dz),1);return [dx/n*step,dz/n*step]}
function limited(x,z,step){const n=Math.hypot(x,z);return n>step?[x/n*step,z/n*step]:[x,z]}
export function departPort(s){if(s.stage==='lower'&&s.elapsed===0&&Math.abs(s.x)<=2.9&&Math.abs(s.z)<=6.85){s.riding=true;s.aim=null;return true}return false}
export function aimPort(s,x,z){
 if(s.stage==='lower'){const v=dockedCrossing(s.elapsed/82),dx=x-v.world[0],dz=z-v.world[2],c=Math.cos(v.yaw),q=Math.sin(v.yaw);s.aim={x:c*dx-q*dz,z:q*dx+c*dz};return}
 const p=sampleTerminal(s.stage,s.arc,s.lateral),dx=x-p.world[0],dz=z-p.world[2];s.aim={arc:clamp(s.arc+dx*p.tangent[0]+dz*p.tangent[1],p.start,p.end),lateral:clamp(s.lateral+dx*p.right[0]+dz*p.right[1],-p.half,p.half)}
}
export function advancePort(s,dx,dz,dt,guide=false){
 const step=1.35*clamp(dt,0,.1)
 if(s.stage==='west'||s.stage==='east'){
  const p=sampleTerminal(s.stage,s.arc,s.lateral);let ds,dl
  if(guide){[ds,dl]=limited(step,-s.lateral,step)}
  else if(s.aim){[ds,dl]=limited(s.aim.arc-s.arc,s.aim.lateral-s.lateral,step);if(Math.hypot(ds,dl)<.02)s.aim=null}
  else{const [u,v]=normMove(dx,dz,step);ds=u*p.tangent[0]+v*p.tangent[1];dl=u*p.right[0]+v*p.right[1]}
  s.arc=clamp(s.arc+ds,p.start,p.end);s.lateral=sampleTerminal(s.stage,s.arc,s.lateral+dl).lateral
  if(s.stage==='west'&&s.arc>=p.end-1e-8&&ds>0&&Math.abs(s.lateral)<.04){const pos=portPose(s),v=pos.ship,c=Math.cos(v.yaw),q=Math.sin(v.yaw),x=pos.world[0]-v.world[0],z=pos.world[2]-v.world[2],lx=c*x-q*z,lz=q*x+c*z;if(lowerLegal(lx,lz,1)){Object.assign(s,newLowerJourney(0,lx,lz));s.aim=null}}
  else if(s.stage==='east'&&s.arc>=p.end-1e-8){s.done=true}
  return portPose(s)
 }
 if(s.riding){s.elapsed=Math.min(82,s.elapsed+clamp(dt,0,.1));if(s.elapsed>=82)s.riding=false}
 const ship=dockedCrossing(s.elapsed/82),side=ship.dock==='west'?1:ship.dock==='east'?-1:0;let mx,mz
 if(guide){let tx,tz=0;if(Math.abs(s.z)>.035){tx=s.x}else if(s.elapsed>=82)tx=-4.89;else tx=1.6;[mx,mz]=limited(tx-s.x,tz-s.z,step);if(!s.riding&&s.elapsed===0&&Math.abs(s.x-1.6)<.08&&Math.abs(s.z)<.08)departPort(s)}
 else if(s.aim){[mx,mz]=limited(s.aim.x-s.x,s.aim.z-s.z,step);if(Math.hypot(mx,mz)<.02)s.aim=null}
 else{const [u,v]=normMove(dx,dz,step),c=Math.cos(ship.yaw),q=Math.sin(ship.yaw);mx=c*u-q*v;mz=q*u+c*v}
 const n=Math.max(1,Math.ceil(Math.hypot(mx,mz)/.03));for(let i=0;i<n;i++){
  const x=s.x+mx/n,z=s.z+mz/n
  if(side===-1&&x<=-4.88&&Math.abs(z)<.04&&mx<0){Object.assign(s,newPortJourney('east',0));return portPose(s)}
  if(lowerLegal(x,z,side)){s.x=x;s.z=z}else if(lowerLegal(x,s.z,side))s.x=x;else if(lowerLegal(s.x,z,side))s.z=z
 }
 return portPose(s)
}
