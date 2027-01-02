/** Pure conservative clip-space test for a source-pinned, unchanged Water vertex
 * transform. A visible/unknown result always retains the original renderer.
 * Does not infer occlusion, sample footprints, water distance, or camera gaze.
 */
import * as T from 'three';
const finiteMatrix=m=>m?.elements?.length===16&&m.elements.every(Number.isFinite);
const MAX=1e14;
const P=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]; // d = w +/- x,y,z
export const WATER_CLIP_PLANES=P.map(p=>Object.freeze(p));
function mulBound(matrix,v,e,rel){const out=new Array(4),err=new Array(4);for(let i=0;i<4;i++){let s=0,a=0,prop=0;for(let j=0;j<4;j++){const m=matrix[j*4+i];s+=m*v[j];a+=Math.abs(m)*(Math.abs(v[j])+e[j]);prop+=Math.abs(m)*e[j];}out[i]=s;err[i]=prop+rel*a+1e-8;if(!Number.isFinite(s+err[i])||Math.abs(s)+err[i]>MAX)return null;}return {out,err};}
/** Compute actual uniform float32 centers and conservative highp arithmetic
 * intervals (two separate matrix multiplies, not combined double approximation).
 * precisionBits from GL VERTEX_SHADER/HIGH_FLOAT, >=23 for supported pipeline.
 */
export function waterClipVertexIntervals(modelView,projection,position,{precisionBits=23}={}){
 if(!Number.isInteger(precisionBits)||precisionBits<23||!finiteMatrix(modelView)||!finiteMatrix(projection)||!position?.isBufferAttribute||position.isInterleavedBufferAttribute||position.itemSize!==3||!Number.isInteger(position.count)||position.count<3||position.normalized||!(position.array instanceof Float32Array))return null;
 const rel=16*2**(-Math.min(precisionBits,23)),M=modelView.elements.map(Math.fround),Q=projection.elements.map(Math.fround);if(!M.concat(Q).every(x=>Number.isFinite(x)&&Math.abs(x)<=MAX))return null;
 const vertices=new Array(position.count);for(let i=0;i<position.count;i++){const j=i*3,v=[position.array[j],position.array[j+1],position.array[j+2],1];if(!v.every(x=>Number.isFinite(x)&&Math.abs(x)<=MAX))return null;const a=mulBound(M,v,[0,0,0,0],rel),b=a&&mulBound(Q,a.out,a.err,rel);if(!b)return null;vertices[i]={clip:b.out,error:b.err};}return vertices;
}
function clipPoly(poly,axis,sign,pad){if(!poly.length)return [];const out=[];let p=poly[poly.length-1],dp=p[3]+sign*p[axis]+pad;if(!Number.isFinite(dp))return null;for(const q of poly){const dq=q[3]+sign*q[axis]+pad;if(!Number.isFinite(dq))return null;const insideP=dp>=0,insideQ=dq>=0;if(insideP!==insideQ){const den=dp-dq;if(!Number.isFinite(den)||Math.abs(den)<1e-300)return null;const t=dp/den;if(!Number.isFinite(t)||t<0||t>1)return null;const x=p.map((v,i)=>v+(q[i]-v)*t);if(!x.every(Number.isFinite))return null;out.push(x);}if(insideQ)out.push(q);p=q;dp=dq;}return out;}
/** Prove emptiness of a triangle against six expanded homogeneous GL planes.
 * Any nonempty polygon, even an edge/point, is potentially visible. A normal
 * camera near-plane crossing and vertices at/behind w=0 need no perspective divide.
 */
export function clipConservativeTriangle(a,b,c){const vertices=[a,b,c];if(vertices.some(v=>!v||v.clip?.length!==4||v.error?.length!==4||!v.clip.every(Number.isFinite)||!v.error.every(e=>Number.isFinite(e)&&e>=0)))return {valid:false,empty:false,reason:'invalid intervals'};
 // Beyond quantified arithmetic error, retain a small 1e-4 relative
 // homogeneous guard for implementation boundary/clip interpolation slack.
 const m=Math.max(...vertices.flatMap(v=>v.clip.map(Math.abs))),guard=1e-5+m*1e-4;const pads=P.map(([axis])=>Math.max(...vertices.map(v=>v.error[3]+v.error[axis]))+guard);
 const clips=vertices.map(v=>v.clip);for(let i=0;i<P.length;i++){const [axis,sign]=P[i],pad=pads[i];if(clips.every(v=>v[3]+sign*v[axis]+pad<0))return {valid:true,empty:true,reason:'single expanded separating plane',plane:i,maxPad:Math.max(...pads)};}
 if(clips.some(v=>P.every(([axis,sign],i)=>v[3]+sign*v[axis]+pads[i]>=0)))return {valid:true,empty:false,reason:'vertex in expanded volume',maxPad:Math.max(...pads)};
 let poly=clips;for(let i=0;i<P.length;i++){const [axis,sign]=P[i];poly=clipPoly(poly,axis,sign,pads[i]);if(poly===null)return {valid:false,empty:false,reason:'unstable clip intersection'};if(!poly.length)return {valid:true,empty:true,reason:'expanded homogeneous polygon empty',plane:i,maxPad:Math.max(...pads)};}
 return {valid:true,empty:false,reason:'nonempty expanded homogeneous polygon',vertices:poly.length,maxPad:Math.max(...pads)};
}
export function conservativeWaterReceiverEmpty(receiver,mainCamera,{maxTriangles=30000,precisionBits=23,fullAudit=false}={}){
 const fail=reason=>({valid:false,empty:false,reason});
 if(!receiver?.isMesh||receiver.isSkinnedMesh||receiver.isInstancedMesh||receiver.isBatchedMesh||!mainCamera?.isPerspectiveCamera||mainCamera.isArrayCamera||mainCamera.coordinateSystem!==T.WebGLCoordinateSystem||mainCamera.reversedDepth||!finiteMatrix(mainCamera.matrixWorldInverse)||!finiteMatrix(mainCamera.projectionMatrix)||!finiteMatrix(receiver.matrixWorld))return fail('unsupported receiver/camera');
 const g=receiver.geometry,p=g?.attributes?.position,index=g?.index;if(!p||Object.keys(g.morphAttributes??{}).length||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||index&&(index.itemSize!==1||index.normalized||!(index.array instanceof Uint16Array||index.array instanceof Uint32Array||index.array instanceof Uint8Array)))return fail('unsupported receiver geometry/range');
 const count=index?.count??p.count;if(!Number.isInteger(count)||count<3||count%3!==0||count/3>maxTriangles||p.count>maxTriangles*3||!Number.isInteger(maxTriangles)||maxTriangles<1)return fail('receiver triangle limit');
 const mv=new T.Matrix4().multiplyMatrices(mainCamera.matrixWorldInverse,receiver.matrixWorld),vertices=waterClipVertexIntervals(mv,mainCamera.projectionMatrix,p,{precisionBits});if(!vertices)return fail('nonfinite/unsupported vertex transform');
 let checked=0,potential=0,maxPad=0,polyRejects=0,singleRejects=0,lowest=Infinity,highest=-Infinity;for(let i=0;i<count;i+=3){const j=[index?index.array[i]:i,index?index.array[i+1]:i+1,index?index.array[i+2]:i+2];if(j.some(x=>!Number.isInteger(x)||x<0||x>=vertices.length))return fail('invalid geometry index');for(const k of j){lowest=Math.min(lowest,vertices[k].clip[3]);highest=Math.max(highest,vertices[k].clip[3]);}const r=clipConservativeTriangle(...j.map(k=>vertices[k]));if(!r.valid)return fail(r.reason);checked++;maxPad=Math.max(maxPad,r.maxPad);if(r.empty){if(r.reason.startsWith('single'))singleRejects++;else polyRejects++;}else{potential++;if(!fullAudit)return {valid:true,empty:false,reason:r.reason,triangles:count/3,checked,potential,maxPad,precisionBits};}}
 return {valid:true,empty:potential===0,reason:potential?'receiver may intersect':'all actual triangles outside expanded clip volume',triangles:count/3,checked,potential,singleRejects,polyRejects,maxPad,clipWRange:[lowest,highest],precisionBits};
}
