// Geometry-only preparation for optional single existing planar reflector.
// Never project sloping/noncoplanar continuation pavers or road crossings.
// No source floor, UV, navigation or render-target mutation.
import * as T from 'three';
export function buildCoplanarPaverContinuation(nativeFloor,visualContinuation,{toleranceM=.0005}={}){
 if(!nativeFloor?.isBufferGeometry||!visualContinuation?.isBufferGeometry||!Number.isFinite(toleranceM)||toleranceM<=0||toleranceM>.001)throw Error('Exact finite planar paver geometry required');
 const p=nativeFloor.attributes.position,q=visualContinuation.attributes.position;
 if(!p||!q||!nativeFloor.attributes.uv||!visualContinuation.attributes.uv)throw Error('Paver position and world-metric UV required');
 let lo=Infinity,hi=-Infinity;for(let i=0;i<p.count;i++){lo=Math.min(lo,p.getY(i));hi=Math.max(hi,p.getY(i));}
 if(!Number.isFinite(lo)||hi-lo>.001)throw Error('Native reflector floor does not lie on one verified plane');
 const planeY=hi,near=nativeFloor.index?nativeFloor.toNonIndexed():nativeFloor.clone(),far=visualContinuation.index?visualContinuation.toNonIndexed():visualContinuation.clone();
 if(near.attributes.position.count%3||far.attributes.position.count%3)throw Error('Non-triangle paver geometry');
 const accepted=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();let acceptedAreaM2=0,excludedAreaM2=0,maxAcceptedDeltaM=0;
 const fp=far.attributes.position;
 for(let i=0;i<fp.count;i+=3){a.fromBufferAttribute(fp,i);b.fromBufferAttribute(fp,i+1);c.fromBufferAttribute(fp,i+2);
  if(![...a,...b,...c].every(Number.isFinite))throw Error('Nonfinite continuation position');const cross=b.clone().sub(a).cross(c.clone().sub(a)),area=cross.length()*.5,d=Math.max(Math.abs(a.y-planeY),Math.abs(b.y-planeY),Math.abs(c.y-planeY));
  if(d<=toleranceM&&cross.y>1e-8){accepted.push(i);acceptedAreaM2+=area;maxAcceptedDeltaM=Math.max(maxAcceptedDeltaM,d);}else excludedAreaM2+=area;
 }
 // Exact native reflector convention in addNanjingReflectionV35.
 function project(g){const at=g.attributes.position;for(let i=0;i<at.count;i++)at.setY(i,0);g.rotateX(Math.PI/2);return g;}
 project(near);project(far);
 const combined=new T.BufferGeometry();
 for(const [name,na] of Object.entries(near.attributes)){const fa=far.attributes[name];
  if(!fa||fa.itemSize!==na.itemSize||fa.normalized!==na.normalized||fa.array.constructor!==na.array.constructor)throw Error('Incompatible continuation paver attribute '+name);
  const a=na.array,s=na.itemSize,out=new a.constructor(a.length+accepted.length*3*s);out.set(a);
  for(let i=0;i<accepted.length;i++)out.set(fa.array.subarray(accepted[i]*s,(accepted[i]+3)*s),a.length+i*3*s);
  combined.setAttribute(name,new T.BufferAttribute(out,s,na.normalized));
 }
 combined.computeBoundingSphere();near.computeBoundingSphere();far.dispose();
 return {nativeProjection:near,combined,planeY,mirrorY:planeY+.003,audit:{nativeTriangles:near.attributes.position.count/3,acceptedTriangles:accepted.length,excludedTriangles:q.count===0?0:(visualContinuation.index?.count??q.count)/3-accepted.length,acceptedAreaM2,excludedAreaM2,maxAcceptedDeltaM,toleranceM,sourceUnchanged:true,sameReflectionPlane:true,newRenderTargets:0},dispose(){near.dispose();combined.dispose();}};
}
