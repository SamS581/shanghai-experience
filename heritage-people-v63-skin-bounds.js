import * as T from 'three';
// Conservative live skin envelope. For nonnegative weights summing to one,
// each blended point is in the convex hull of its individual bone-space
// positions, hence the union AABB bounds all vertices in the current pose.
// Store a per-bone AABB once, transformed by the exact source bind matrices.
export function makeSkinBounds(mesh){
 if(!mesh.isSkinnedMesh||mesh.geometry.morphAttributes.position?.length)throw Error('Native rigid-skin geometry required');
 const g=mesh.geometry,p=g.attributes.position,idx=g.attributes.skinIndex,w=g.attributes.skinWeight;
 if(!p||!idx||!w||idx.itemSize!==4||w.itemSize!==4)throw Error('Missing native skin attributes');
 const bounds=mesh.skeleton.bones.map(()=>new T.Box3()),v=new T.Vector3(),q=new T.Vector3();let minSum=Infinity,maxSum=-Infinity;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(mesh.bindMatrix);let sum=0;
  for(let k=0;k<4;k++){const a=w.getComponent(i,k),j=idx.getComponent(i,k);if(a<0||!Number.isFinite(a))throw Error('Invalid skin weight');sum+=a;if(!a)continue;if(!bounds[j])throw Error('Invalid bone influence');q.copy(v).applyMatrix4(mesh.skeleton.boneInverses[j]);bounds[j].expandByPoint(q);}
  minSum=Math.min(minSum,sum);maxSum=Math.max(maxSum,sum);
 }
 if(minSum<.99999||maxSum>1.00001)throw Error('Non-unit native skin weights; retain original no-cull fallback');
 const active=bounds.map((b,i)=>({b,i})).filter(x=>!x.b.isEmpty()),world=new T.Box3(),tmp=new T.Box3(),local=new T.Box3(),sphere=new T.Sphere();
 return {active:active.length,minSum,maxSum,update(){
  world.makeEmpty();for(const {b,i} of active)world.union(tmp.copy(b).applyMatrix4(mesh.skeleton.bones[i].matrixWorld));
  // Conservatively allow floating skin-weight summation discrepancy before
  // inverse bind. Include both world-origin scalings of current union.
  const a=world.min.clone(),z=world.max.clone();for(const s of [minSum,maxSum,1]){world.expandByPoint(a.clone().multiplyScalar(s));world.expandByPoint(z.clone().multiplyScalar(s));}
  const inv=mesh.bindMatrixInverse.elements,weightError=Math.max(Math.abs(minSum-1),Math.abs(maxSum-1));
  const gpuTranslationPad=weightError*Math.max(Math.abs(inv[12]),Math.abs(inv[13]),Math.abs(inv[14]));
  local.copy(world).applyMatrix4(mesh.bindMatrixInverse).expandByScalar(.002+gpuTranslationPad);
  local.getBoundingSphere(sphere);if(!mesh.boundingSphere)mesh.boundingSphere=new T.Sphere();mesh.boundingSphere.copy(sphere);return sphere;
 }};
}
