import * as T from 'three';
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';

// Index-only: no vertex relocation, no changes to source weights/joints,
// source texture attributes, alpha, normals, geometry position or material.
// Opaque source primitives only; retain cutout/blended hair fully native.
export const V64_LOD_POLICY=Object.freeze({
 targetFraction:.30,absoluteErrorM:.018,enterPx:40,returnPx:48,reviewMaxPx:52,
 poseFractions:Object.freeze([.04,.26,.51,.76]),
 flags:Object.freeze(['LockBorder','ErrorAbsolute','RegularizeLight'])
});
function attributeFloat(attribute){const out=new Float32Array(attribute.count*attribute.itemSize);for(let i=0;i<attribute.count;i++)for(let k=0;k<attribute.itemSize;k++)out[i*attribute.itemSize+k]=attribute.getComponent(i,k);return out;}
function hash01(i){let x=(i^0x9e3779b9)>>>0;x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967295;}
function jointProjection(id,k){return 2*hash01(id*131+k*1273+47)-1;}
// Pose samples are native full-skin world matrices transformed back local by
// applyBoneTransform (no simplification). Bone-weight features avoid a
// collapse across joints, and pose displacement features penalize animated
// surface distortion. Gate all downstream geometry, silhouette and UV
// independently; attribute weights are not themselves a proof.
export function sampleNativePoseDeltas(asset,clip,phaseFractions=V64_LOD_POLICY.poseFractions){
 if(!asset?.scene||!clip)throw Error('Missing native source clip');
 const meshes=[];asset.scene.traverse(m=>{if(m.isSkinnedMesh)meshes.push(m);});
 const records=meshes.map(m=>({mesh:m,deltas:[],positions:attributeFloat(m.geometry.attributes.position)}));
 const mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
 const v=new T.Vector3(),p=new T.Vector3();
 try{for(const t of phaseFractions){mixer.setTime(t*clip.duration);asset.scene.updateMatrixWorld(true);for(const r of records){const m=r.mesh,src=m.geometry.attributes.position,a=new Float32Array(src.count*3);for(let i=0;i<src.count;i++){p.fromBufferAttribute(src,i);v.copy(p);m.applyBoneTransform(i,v);v.sub(p);a.set(v.toArray(),i*3);}r.deltas.push(a);}}}
 finally{mixer.stopAllAction();mixer.uncacheRoot(asset.scene);}
 return records;
}
function seamLocks(mesh,positions){
 const g=mesh.geometry,uv=g.attributes.uv,n=g.attributes.normal,w=g.attributes.skinWeight,j=g.attributes.skinIndex,remap=MeshoptSimplifier.generatePositionRemap(positions,3),lock=new Uint8Array(positions.length/3),first=new Map();
 function different(a,b){if(Math.abs(uv.getX(a)-uv.getX(b))>1e-5||Math.abs(uv.getY(a)-uv.getY(b))>1e-5)return true;
  if(Math.abs(n.getX(a)-n.getX(b))+Math.abs(n.getY(a)-n.getY(b))+Math.abs(n.getZ(a)-n.getZ(b))>1e-4)return true;
  const aa=new Map(),bb=new Map();for(let k=0;k<4;k++){const x=w.getComponent(a,k),y=w.getComponent(b,k),u=j.getComponent(a,k),v=j.getComponent(b,k);if(x)aa.set(u,(aa.get(u)??0)+x);if(y)bb.set(v,(bb.get(v)??0)+y);}for(const id of new Set([...aa.keys(),...bb.keys()]))if(Math.abs((aa.get(id)??0)-(bb.get(id)??0))>1e-5)return true;return false;}
 for(let i=0;i<remap.length;i++){const a=first.get(remap[i]);if(a===undefined)first.set(remap[i],i);else if(different(i,a)){lock[i]=1;lock[a]=1;}}
 // Propagate protection to every exact-position member of a seam group.
 const groups=new Set();for(let i=0;i<remap.length;i++)if(lock[i])groups.add(remap[i]);for(let i=0;i<remap.length;i++)if(groups.has(remap[i]))lock[i]=1;
 // Protect strong authored joint influence transitions. Collapse within
 // smoothly varying weights is allowed only after independent posed-motion
 // verification. Edges with a large L1 mixture difference are protected.
 const index=g.index.array,wm=Array.from({length:lock.length},(_,i)=>{const a=new Map();for(let k=0;k<4;k++){const w0=w.getComponent(i,k),id=j.getComponent(i,k);if(w0)a.set(id,(a.get(id)??0)+w0);}return a;});
 function mixDifference(a,b){const x=wm[a],y=wm[b];let d=0;for(const k of new Set([...x.keys(),...y.keys()]))d+=Math.abs((x.get(k)??0)-(y.get(k)??0));return d;}
 for(let i=0;i<index.length;i+=3)for(let k=0;k<3;k++){const a=index[i+k],b=index[i+(k+1)%3];if(mixDifference(a,b)>.80){lock[a]=1;lock[b]=1;}}
 return lock;
}
export async function makeNativeIndexLOD(record,{targetFraction=V64_LOD_POLICY.targetFraction,absoluteErrorM=V64_LOD_POLICY.absoluteErrorM,uvWeight=.28,normalWeight=.035,poseWeight=.65,skinWeight=.035}={}){
 await MeshoptSimplifier.ready;
 const m=record.mesh,g=m.geometry,uv=g.attributes.uv,n=g.attributes.normal,w=g.attributes.skinWeight,j=g.attributes.skinIndex,idx=g.index?.array;
 if(!idx||!uv||!n||!w||!j||g.morphAttributes.position?.length||Array.isArray(m.material)||g.groups.length>1)throw Error('Unsupported original mesh; retain native');
 const hair=m.name==='Hair'||m.material.transparent||m.material.alphaTest>0||/opacity/i.test(m.material.name);
 if(hair)return {index:idx,originalTriangles:idx.length/3,lodTriangles:idx.length/3,error:0,locks:0,unchanged:'native alpha geometry'};
 const pos=record.positions,locks=seamLocks(m,pos),color=g.attributes.color,cc=color?Math.min(color.itemSize,4):0,skinDim=8,dim=2+3+record.deltas.length*3+skinDim+cc,attr=new Float32Array(g.attributes.position.count*dim),weights=[uvWeight,uvWeight,normalWeight,normalWeight,normalWeight,...Array(record.deltas.length*3).fill(poseWeight),...Array(skinDim).fill(skinWeight),...Array(cc).fill(.04)];
 if(dim>32)throw Error('Meshopt native attribute dimensional limit');const count=g.attributes.position.count;
 for(let i=0;i<count;i++){let o=i*dim;attr[o++]=uv.getX(i);attr[o++]=uv.getY(i);attr[o++]=n.getX(i);attr[o++]=n.getY(i);attr[o++]=n.getZ(i);for(const d of record.deltas){attr[o++]=d[i*3];attr[o++]=d[i*3+1];attr[o++]=d[i*3+2];}
  for(let k=0;k<skinDim;k++){let s=0;for(let q=0;q<4;q++)s+=w.getComponent(i,q)*jointProjection(j.getComponent(i,q),k);attr[o++]=s;}
  for(let k=0;k<cc;k++)attr[o++]=color.getComponent(i,k);
 }
 const target=Math.max(3,Math.floor(idx.length/3*targetFraction)*3);
 // Unit source coordinates are metric, confirmed by original posed height.
 const [result,error]=MeshoptSimplifier.simplifyWithAttributes(idx,pos,3,attr,dim,weights,locks,target,absoluteErrorM,V64_LOD_POLICY.flags);
 if(result.length%3||result.some(x=>x>=count))throw Error('Simplifier returned invalid source vertex index');
 const used=new Set(result),remap=MeshoptSimplifier.generatePositionRemap(pos,3),at=new Map();for(const i of used){let a=at.get(remap[i]);if(!a)at.set(remap[i],a=[]);a.push(i);}let equivalentSeams=0,lostSubpixelSeams=0,maxLostArea=0,maxUVDifference=0;
 function identical(a,b){for(const attr of Object.values(g.attributes)){for(let k=0;k<attr.itemSize;k++)if(attr.getComponent(a,k)!==attr.getComponent(b,k))return false;}return true;}
 for(let i=0;i<locks.length;i++)if(locks[i]&&!used.has(i)&&idx.includes(i)){if((at.get(remap[i])??[]).some(j=>identical(i,j)))equivalentSeams++;else {const q=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();let maxArea=0,incident=0;for(let t=0;t<idx.length;t+=3){if(idx[t]!==i&&idx[t+1]!==i&&idx[t+2]!==i)continue;incident++;q.fromArray(pos,idx[t]*3);a.fromArray(pos,idx[t+1]*3).sub(q);b.fromArray(pos,idx[t+2]*3).sub(q);maxArea=Math.max(maxArea,a.cross(b).length()*.5);}if(maxArea<1e-10)equivalentSeams++;else{const co=at.get(remap[i])??[];if(!co.length)throw Error('Protected source seam position lost '+i);const d=Math.min(...co.map(j=>Math.hypot(uv.getX(i)-uv.getX(j),uv.getY(i)-uv.getY(j))));maxUVDifference=Math.max(maxUVDifference,d);maxLostArea=Math.max(maxLostArea,maxArea);lostSubpixelSeams++;}}}

 if(maxLostArea>.001)throw Error('Protected seam wedge is too large for native far tier');
 return {index:result,originalTriangles:idx.length/3,lodTriangles:result.length/3,error,locks:locks.reduce((a,b)=>a+b,0),equivalentSeams,lostSubpixelSeams,maxLostArea,maxUVDifference,unchanged:result.length===idx.length?'source topology preserved; reduction not useful':null};
}
