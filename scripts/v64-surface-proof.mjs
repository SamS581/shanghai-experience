import * as T from 'three';
function percentile(xs,f){if(!xs.length)return 0;xs.sort((a,b)=>a-b);return xs[Math.min(xs.length-1,Math.floor(xs.length*f))];}
function tree(xyz,ix){
 const A=new Float64Array(ix.length*2),N=ix.length/3,ids=Array.from({length:N},(_,i)=>i);
 // six numbers / triangle bounds; centroid uses min/max to split.
 for(let i=0;i<N;i++)for(let d=0;d<3;d++){const a=xyz[ix[3*i]*3+d],b=xyz[ix[3*i+1]*3+d],c=xyz[ix[3*i+2]*3+d];A[6*i+d]=Math.min(a,b,c);A[6*i+d+3]=Math.max(a,b,c);}
 function node(list){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const k of list)for(let d=0;d<3;d++){lo[d]=Math.min(lo[d],A[k*6+d]);hi[d]=Math.max(hi[d],A[k*6+3+d]);}const n={lo,hi};if(list.length<=8){n.ids=list;return n;}let d=0;for(let i=1;i<3;i++)if(hi[i]-lo[i]>hi[d]-lo[d])d=i;list.sort((a,b)=>A[6*a+d]+A[6*a+3+d]-A[6*b+d]-A[6*b+3+d]);const k=list.length>>1;n.a=node(list.slice(0,k));n.b=node(list.slice(k));return n;}
 const root=node(ids),tri=new T.Triangle(),v=new T.Vector3(),out=new T.Vector3(),nearest=new T.Vector3(),bary=new T.Vector3();
 function boxDist(q,n){let sum=0;for(let i=0;i<3;i++){const d=Math.max(0,n.lo[i]-q[i],q[i]-n.hi[i]);sum+=d*d;}return sum;}
 return {nearest(q,penalty=null){let best=Infinity,face=-1,distance=Infinity;v.fromArray(q);function search(n){if(boxDist(q,n)>best)return;
  if(n.ids){for(const i of n.ids){tri.a.fromArray(xyz,ix[3*i]*3);tri.b.fromArray(xyz,ix[3*i+1]*3);tri.c.fromArray(xyz,ix[3*i+2]*3);tri.closestPointToPoint(v,out);const d=v.distanceToSquared(out);let score=d;if(penalty){tri.getBarycoord(out,bary);score+=penalty(i,[bary.x,bary.y,bary.z]);}if(score<best){best=score;distance=d;face=i;nearest.copy(out);}}}
  else{const a=boxDist(q,n.a),b=boxDist(q,n.b);if(a<b){if(a<=best)search(n.a);if(b<=best)search(n.b);}else{if(b<=best)search(n.b);if(a<=best)search(n.a);}}
 }search(root);
 if(face<0)return null;tri.a.fromArray(xyz,ix[3*face]*3);tri.b.fromArray(xyz,ix[3*face+1]*3);tri.c.fromArray(xyz,ix[3*face+2]*3);tri.getBarycoord(nearest,bary);return {distance:Math.sqrt(distance),face,bary:[bary.x,bary.y,bary.z]};}};
}
function weightMap(mesh,i,amount=1){const g=mesh.geometry,w=g.attributes.skinWeight,j=g.attributes.skinIndex,result=new Map();for(let k=0;k<4;k++){const a=w.getComponent(i,k)*amount,id=j.getComponent(i,k);if(a)result.set(id,(result.get(id)??0)+a);}return result;}
function weightDiff(mesh,v,index,face,bary){if(!bary.every(Number.isFinite)||bary.some(x=>x<-1e-4||x>1.0001))return null;const a=weightMap(mesh,v),b=new Map();for(let k=0;k<3;k++)for(const [id,w] of weightMap(mesh,index[face*3+k],bary[k]))b.set(id,(b.get(id)??0)+w);let sum=0;for(const id of new Set([...a.keys(),...b.keys()]))sum+=Math.abs((a.get(id)??0)-(b.get(id)??0));return sum;}
export function checkPoseSurface(poses){
 const distForward=[],distBackward=[],weights=[],q=[0,0,0];let exactVertices=0,removedVertices=0,forwardCentroids=0,backwardCentroids=0;
 for(const r of poses.src){
  if(r.base===r.lod||r.base.length===r.lod.length&&r.base.every((x,i)=>x===r.lod[i]))continue;
  const N=r.xyz.length/3,used=new Set(r.lod),baseUsed=new Set(r.base);const lodTree=tree(r.xyz,r.lod),srcTree=tree(r.xyz,r.base);
  for(const i of baseUsed){if(used.has(i)){exactVertices++;continue;}for(let k=0;k<3;k++)q[k]=r.xyz[i*3+k];const hit=lodTree.nearest(q);distForward.push(hit.distance);const diff=weightDiff(r.mesh,i,r.lod,hit.face,hit.bary);if(diff!==null)weights.push(diff);removedVertices++;}
  // Every original and every simplified triangle centroid is a distinct
  // surface sample, including interior triangles; reverse check prevents
  // long bridge triangles where endpoints alone look exact.
  for(let i=0;i<r.base.length;i+=3){for(let k=0;k<3;k++)q[k]=(r.xyz[r.base[i]*3+k]+r.xyz[r.base[i+1]*3+k]+r.xyz[r.base[i+2]*3+k])/3;distForward.push(lodTree.nearest(q).distance);forwardCentroids++;}
  for(let i=0;i<r.lod.length;i+=3){for(let k=0;k<3;k++)q[k]=(r.xyz[r.lod[i]*3+k]+r.xyz[r.lod[i+1]*3+k]+r.xyz[r.lod[i+2]*3+k])/3;distBackward.push(srcTree.nearest(q).distance);backwardCentroids++;}
 }
 return {exactVertices,removedVertices,forwardCentroids,backwardCentroids,forwardMax:percentile(distForward,1),forwardP95:percentile(distForward,.95),forwardP99:percentile(distForward,.99),reverseMax:percentile(distBackward,1),reverseP95:percentile(distBackward,.95),reverseP99:percentile(distBackward,.99),weightSamples:weights.length,weightP95:percentile(weights,.95),weightP99:percentile(weights,.99)};
}
export function createMotionCorrespondence(poses){
 return poses.src.map(r=>{const used=new Set(r.lod),baseUsed=new Set(r.base);if(r.lod.length===r.base.length&&r.lod.every((x,i)=>x===r.base[i]))return [];
  // Rest-space rather than a potentially self-occluding animated phase.
  // Match source identity using actual joint and UV attributes in addition
  // to surface proximity. The same chosen triangle+barycentrics is then
  // frozen and checked through every distinct gait pose.
  const xyz=r.positions,restTree=tree(xyz,r.lod),q=[0,0,0],out=[],uv=r.coords;
  for(const i of baseUsed){if(used.has(i))continue;for(let k=0;k<3;k++)q[k]=xyz[i*3+k];const h=restTree.nearest(q,(face,b)=>{
   const wd=weightDiff(r.mesh,i,r.lod,face,b);if(wd===null)return Infinity;
   const ids=[r.lod[face*3],r.lod[face*3+1],r.lod[face*3+2]],u=ids.reduce((s,j,k)=>s+uv[j*2]*b[k],0),v=ids.reduce((s,j,k)=>s+uv[j*2+1]*b[k],0),du=Math.abs(u-uv[i*2]),dv=Math.abs(v-uv[i*2+1]),uvd=Math.hypot(Math.min(du,Math.abs(1-du)),Math.min(dv,Math.abs(1-dv)));
   return (.018*wd)**2+(.020*uvd)**2;
  });
  if(!h||!h.bary.every(Number.isFinite)||h.bary.some(x=>x<-1e-4||x>1.0001))throw Error('Missing native rest joint/UV correspondence');
   const ids=[r.lod[h.face*3],r.lod[h.face*3+1],r.lod[h.face*3+2]],delta=new Array(3);
   for(let k=0;k<3;k++)delta[k]=ids.reduce((s,j,n)=>s+r.xyz[j*3+k]*h.bary[n],0)-r.xyz[i*3+k];
   out.push({i,ids,b:h.bary,delta,weightError:weightDiff(r.mesh,i,r.lod,h.face,h.bary),restDistance:h.distance});
  }return out;
 });
}
export function checkMotionCorrespondence(poses,correspondence){
 const motion=[],absolute=[],weights=[],restDistances=[];
 for(let m=0;m<poses.src.length;m++){const r=poses.src[m];for(const q of correspondence[m]){const e=[],d=[];for(let k=0;k<3;k++){e[k]=q.ids.reduce((s,j,n)=>s+r.xyz[j*3+k]*q.b[n],0)-r.xyz[q.i*3+k];d[k]=e[k]-q.delta[k];}absolute.push(Math.hypot(...e));motion.push(Math.hypot(...d));weights.push(q.weightError);restDistances.push(q.restDistance);}}
 return {samples:motion.length,restWeightP95:percentile(weights,.95),restWeightP99:percentile(weights,.99),restMatchP95:percentile(restDistances,.95),absoluteMax:percentile(absolute,1),absoluteP95:percentile(absolute,.95),absoluteP99:percentile(absolute,.99),motionMax:percentile(motion,1),motionP95:percentile(motion,.95),motionP99:percentile(motion,.99)};
}
