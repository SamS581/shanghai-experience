import {makeNanjingDomainV40} from './nanjing-approach-v40.js';
import {toWorld} from './bund-frame.js';

// The promenade population is independent. Two protected pedestrian lanes
// follow the actual imported extension. Distances are measured along the
// offset curves, including both returns, to keep cycle speed uniform.
export function streetCircuit(side,domain=makeNanjingDomainV40()){
 if(![1,-1].includes(side))throw Error('Unknown pavement side');
 const mid=side*5.38,radius=1.18,west=73,east=6,pts=[];
 function add(arc,lateral){
  const i=Math.floor(2*arc),t=arc*2-i,a=domain.rows[i],b=domain.rows[i+1];
  const point=a.center.map((v,k)=>(v+lateral*a.normal[k])*(1-t)+(b.center[k]+lateral*b.normal[k])*t);
  if(!domain.allowed(...point))throw Error('Outside pavement');
  pts.push(point);
 }
 for(let a=east;a<west;a+=.25)add(a,mid-radius);
 for(let i=0;i<32;i++){const t=i*Math.PI/32;add(west+radius*Math.sin(t),mid-radius*Math.cos(t))}
 for(let a=west;a>east;a-=.25)add(a,mid+radius);
 for(let i=0;i<32;i++){const t=i*Math.PI/32;add(east-radius*Math.sin(t),mid+radius*Math.cos(t))}
 pts.push(pts[0].slice());
 const meters=[0];
 for(let i=1;i<pts.length;i++)meters.push(meters[i-1]+Math.hypot(...pts[i].map((x,k)=>x-pts[i-1][k])));
 const length=meters.at(-1);
 function at(s){
  const d=((s%length)+length)%length;
  let lo=0,hi=meters.length-1;
  while(hi-lo>1){const m=(lo+hi)>>1;if(meters[m]<=d)lo=m;else hi=m}
  const t=(d-meters[lo])/(meters[hi]-meters[lo]);
  return pts[lo].map((v,k)=>v*(1-t)+pts[hi][k]*t);
 }
 function pose(s,height){
  const en=at(s),a=at(s-.24),b=at(s+.24);
  return {en,position:toWorld(...en,height),yaw:Math.atan2(a[0]-b[0],a[1]-b[1])};
 }
 return {length,pose};
}
