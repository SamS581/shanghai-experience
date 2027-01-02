import {toWorld} from './bund-frame.js'
import route from './reference/metric-west-route.json' with {type:'json'}
export const metricWestRoute=route
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const mix=(a,b,t)=>a+(b-a)*t
function interval(a,d,key=x=>x){let lo=0,hi=a.length-1;while(lo+1<hi){const m=(lo+hi)>>1;if(key(a[m])<=d)lo=m;else hi=m}return lo}
export function routeEN(distance){
 const d=clamp(distance,0,route.lengthM),i=interval(route.cumulativeM,d),a=route.pointsEN[i],b=route.pointsEN[i+1],t=(d-route.cumulativeM[i])/(route.cumulativeM[i+1]-route.cumulativeM[i]);return [mix(a[0],b[0],t),mix(a[1],b[1],t)]
}
export function routeTangent(distance){
 const a=routeEN(distance-.5),b=routeEN(distance+.5),n=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[0]-a[0])/n,-(b[1]-a[1])/n]
}
export function walkBand(distance){
 const i=interval(route.lateralM,clamp(distance,0,route.lengthM),v=>v[0]),a=route.lateralM[i],b=route.lateralM[i+1];return [Math.min(a[1],b[1]),Math.min(a[2],b[2])]
}
export function walkerPose(walker){
 const d=clamp(walker.distance,0,route.lengthM),en=routeEN(d),tangent=routeTangent(d),v=walker.offset,right=[-tangent[1],tangent[0]],base=toWorld(...en,0)
 return {distance:d,offset:v,world:[base[0]+right[0]*v,0,base[2]+right[1]*v],tangent,right,end:d>=route.lengthM-1e-6}
}
export function newWalker(distance=0){return {distance:clamp(distance,0,route.lengthM),offset:0,aim:null}}
export function aimWalker(walker,x,z){
 // Nearest local point on source centerline. Limit click reach; never jump
 // to another route branch at an intersection or across the river.
 const d0=walker.distance;let best=null
 for(let d=Math.max(0,d0-13);d<=Math.min(route.lengthM,d0+13)+.01;d+=.20){
  const p=walkerPose({distance:d,offset:0}),dx=x-p.world[0],dz=z-p.world[2],bounds=walkBand(d),o=clamp(dx*p.right[0]+dz*p.right[1],-bounds[0],bounds[1]);const error=Math.hypot(dx-p.right[0]*o,dz-p.right[1]*o)
  if(!best||error<best.error)best={distance:d,offset:o,error}
 }
 walker.aim=best?{distance:best.distance,offset:best.offset}:null
}
export function advanceWalker(walker,dx,dz,dt,guide=false){
 const old=walkerPose(walker),step=1.35*clamp(dt,0,.1);let ds=0,dl=0
 if(guide){ds=step;dl=clamp(-walker.offset,-step*.5,step*.5)}
 else if(walker.aim){
  ds=walker.aim.distance-walker.distance;dl=walker.aim.offset-walker.offset;const n=Math.hypot(ds,dl);if(n<.025){walker.aim=null;ds=dl=0}else if(n>step){ds*=step/n;dl*=step/n}
 }else{
  const norm=Math.max(1,Math.hypot(dx,dz));dx*=step/norm;dz*=step/norm
  ds=dx*old.tangent[0]+dz*old.tangent[1];dl=dx*old.right[0]+dz*old.right[1]
 }
 walker.distance=clamp(walker.distance+ds,0,route.lengthM);const [l,r]=walkBand(walker.distance);walker.offset=clamp(walker.offset+dl,-l,r)
 return walkerPose(walker)
}
