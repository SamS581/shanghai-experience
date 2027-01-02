import {toWorld} from './bund-frame.js'
import source from './reference/metric-ferry-preview.json' with {type:'json'}
export const metricFerrySource=source
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function ferryPreviewPose(progress){
 const t=clamp(progress,0,1),[a,b]=source.terminalEN,d=source.terminalChordM,
 q=(source.startInsetM+source.previewLengthM*t)/d,en=[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],world=toWorld(...en,source.deckWorldY),p0=toWorld(...a),p1=toWorld(...b),yaw=-Math.atan2(p1[0]-p0[0],p0[2]-p1[2]);return {t,en,world,yaw}
}
export function isUpperRing(x,z){return Number.isFinite(x)&&Number.isFinite(z)&&source.reportedVesselLocal.safeUpperRingX.some(([a,b])=>x>=a&&x<=b)&&z>=-8&&z<=8}
export function upperEye(progress,x,z){
 if(!isUpperRing(x,z))throw Error('Not in native verified upper ring')
 const p=ferryPreviewPose(progress),c=Math.cos(p.yaw),s=Math.sin(p.yaw);return {pose:p,world:[p.world[0]+c*x+s*z,p.world[1]+1.65,p.world[2]-s*x+c*z]}
}
// Explicit off-berth development walk: time advances independent of the
// passenger and the passenger walks in vessel-local metric coordinates.
// Only the two measured-model ring corridors are navigable until source
// verifies the complete stairs, cross-deck connections and berth geometry.
export function newFerryWalker(progress=0,side=1){return {elapsed:clamp(progress,0,1)*source.previewDurationS,x:side*4.5,z:0,side:side<0?-1:1,aim:null}}
export function ferryWalkPose(w){return {...upperEye(w.elapsed/source.previewDurationS,w.x,w.z),local:[w.x,w.z],finished:w.elapsed>=source.previewDurationS}}
export function aimFerryWalker(w,wx,wz){const p=ferryPreviewPose(w.elapsed/source.previewDurationS),dx=wx-p.world[0],dz=wz-p.world[2],c=Math.cos(p.yaw),s=Math.sin(p.yaw),a=w.side<0?-4.9:4.12,b=w.side<0?-4.12:4.9;w.aim={x:clamp(c*dx-s*dz,a,b),z:clamp(s*dx+c*dz,-8,8)}}
export function advanceFerryWalker(w,dx,dz,dt,guide=false){
 dt=clamp(dt,0,.1);const p=ferryPreviewPose(w.elapsed/source.previewDurationS),c=Math.cos(p.yaw),s=Math.sin(p.yaw),speed=1.35*dt;let x,z
 if(guide){x=w.side*4.5-w.x;z=0-w.z}else if(w.aim){x=w.aim.x-w.x;z=w.aim.z-w.z;if(Math.hypot(x,z)<.025){w.aim=null;x=z=0}}else{x=c*dx-s*dz;z=s*dx+c*dz;const n=Math.max(Math.hypot(x,z),1);x=x/n*speed;z=z/n*speed}
 if(guide||w.aim){const n=Math.hypot(x,z);if(n>speed){x*=speed/n;z*=speed/n}}
 const a=w.side<0?-4.9:4.12,b=w.side<0?-4.12:4.9;w.x=clamp(w.x+x,a,b);w.z=clamp(w.z+z,-8,8);w.elapsed=Math.min(source.previewDurationS,w.elapsed+dt);return ferryWalkPose(w)
}
