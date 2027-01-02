// Floating-point conservative homogeneous source bounds for exact plane shaders.
// This extra bound is deliberately larger than the mathematical source clip.
import * as T from 'three';
const eps=2**-20, finite=m=>m?.elements?.length===16&&m.elements.every(Number.isFinite);
function mul(m,v,prior=[0,0,0,0]){const e=m.elements,out=[],err=[];for(let i=0;i<4;i++){let x=0,a=0,b=0;for(let j=0;j<4;j++){const c=e[i+4*j];x+=c*v[j];a+=Math.abs(c*v[j]);b+=Math.abs(c)*prior[j];}out.push(x);err.push(b*(1+eps)+eps*a+1e-12);}return {out,err};}
function trim(poly,fn){if(!poly.length)return [];const out=[];let p=poly.at(-1),d=fn(p);for(const q of poly){const z=fn(q);if((d>=0)!==(z>=0)){const t=d/(d-z);if(!Number.isFinite(t)||t<0||t>1)return null;out.push(p.map((x,i)=>x+t*(q[i]-x)));}if(z>=0)out.push(q);p=q;d=z;}return out;}
export function boundedReceiverV89(receiver,camera,textureMatrix,{space,maxTriangles=30000,positionUncertainty=[0,0,0,0]}={}){
 const fail=reason=>({valid:false,reason});
 const g=receiver?.geometry,p=g?.attributes?.position,ix=g?.index;
 if(!receiver?.isMesh||receiver.isInstancedMesh||receiver.isSkinnedMesh||receiver.isBatchedMesh||!camera?.isPerspectiveCamera||camera.isArrayCamera||camera.coordinateSystem!==T.WebGLCoordinateSystem||camera.reversedDepth||!finite(textureMatrix)||!finite(camera.projectionMatrix)||!finite(camera.matrixWorldInverse)||!finite(receiver.matrixWorld)||!['world','local'].includes(space)||!p||p.normalized||p.itemSize!==3||!(p.array instanceof Float32Array)||Object.keys(g.morphAttributes??{}).length)return fail('unsupported receiver/camera source');
 const n=ix?.count??p.count;if(n%3!==0||n<3||n/3>maxTriangles)return fail('receiver triangle limit');
 if(!Array.isArray(positionUncertainty)||positionUncertainty.length!==4||!positionUncertainty.every(x=>Number.isFinite(x)&&x>=0)||positionUncertainty[3]!==0)return fail('invalid source enclosure uncertainty');
 const mv=camera.matrixWorldInverse.clone().multiply(receiver.matrixWorld),proj=camera.projectionMatrix,world=receiver.matrixWorld,vs=[];
 for(let i=0;i<p.count;i++){
  const xyz=[p.getX(i),p.getY(i),p.getZ(i),1],a=mul(mv,xyz,positionUncertainty),clip=mul(proj,a.out,a.err),w=mul(world,xyz,positionUncertainty),s=space==='world'?mul(textureMatrix,w.out,w.err):mul(textureMatrix,xyz,positionUncertainty);
  if(![...clip.out,...clip.err,...w.out,...w.err,...s.out,...s.err].every(Number.isFinite))return fail('nonfinite receiver vertex');vs.push({v:[...clip.out,...s.out,...w.out.slice(0,3)],ce:clip.err,se:s.err,we:w.err});
 }
 let clippedTriangles=0,clippedVertices=0,u0=Infinity,v0=Infinity,u1=-Infinity,v1=-Infinity,minDistance=Infinity,maxClipError=0,maxSampleError=0;
 const eye=new T.Vector3().setFromMatrixPosition(camera.matrixWorld),box=new T.Box3(),point=new T.Vector3();
 for(let i=0;i<n;i+=3){const tr=[];for(let j=0;j<3;j++){const id=ix?ix.getX(i+j):i+j;if(!Number.isInteger(id)||id<0||id>=p.count)return fail('bad receiver index');tr.push(vs[id]);}
  const err=(key,j)=>Math.max(...tr.map(v=>v[key][j]));let poly=tr.map(x=>x.v);
  for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){const tol=err('ce',3)+err('ce',axis)+1e-9;maxClipError=Math.max(maxClipError,tol);poly=trim(poly,x=>x[3]+sign*x[axis]+tol);if(poly===null)return fail('unstable clip intersection');}
  if(poly.length<3)continue;clippedTriangles++;box.makeEmpty();
  const we=Math.max(err('we',0),err('we',1),err('we',2)),ex=err('se',0),ey=err('se',1),ew=err('se',3);maxSampleError=Math.max(maxSampleError,ex,ey,ew);
  for(const a of poly){if(a[7]-ew<=1e-7)return fail('sample denominator not safely positive');let uu=[],vv=[];for(const sw of [a[7]-ew,a[7]+ew]){uu.push((a[4]-ex)/sw,(a[4]+ex)/sw);vv.push((a[5]-ey)/sw,(a[5]+ey)/sw);}const guard=1e-5*(1+Math.max(...uu.map(Math.abs),...vv.map(Math.abs)));
   u0=Math.min(u0,...uu.map(x=>x-guard));u1=Math.max(u1,...uu.map(x=>x+guard));v0=Math.min(v0,...vv.map(x=>x-guard));v1=Math.max(v1,...vv.map(x=>x+guard));box.expandByPoint(point.set(a[8],a[9],a[10]));clippedVertices++;
  }
  box.expandByScalar(we+eps*Math.max(1,Math.abs(eye.x),Math.abs(eye.y),Math.abs(eye.z))+.01);minDistance=Math.min(minDistance,box.distanceToPoint(eye));
 }
 return {valid:true,empty:!clippedTriangles,triangles:n/3,clippedTriangles,clippedVertices,minDistance:clippedTriangles?minDistance:null,uv:clippedTriangles?[u0,v0,u1,v1]:null,maxClipError,maxSampleError};
}
