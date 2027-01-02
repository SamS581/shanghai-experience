import * as T from 'three';
// Native convex-hull skin bounds. Neutral morph targets are present on these
// meshes but no morph channels play. Fail closed if any becomes nonzero.
// Source position attributes can be quantized/interleaved; getters decode
// normalised components, the exact GLTFLoader native bind matrix is used.
export function makeNeutralSkinBounds(mesh){
 if(!mesh.isSkinnedMesh||mesh.morphTargetInfluences?.some(v=>v!==0))throw Error('Nonneutral or non-skinned source');
 const g=mesh.geometry,p=g.attributes.position,idx=g.attributes.skinIndex,w=g.attributes.skinWeight;
 if(!p||!idx||!w||idx.itemSize!==4||w.itemSize!==4)throw Error('Missing native skin attributes');
 const boxes=mesh.skeleton.bones.map(()=>new T.Box3()),v=new T.Vector3(),q=new T.Vector3();
 let minSum=Infinity,maxSum=-Infinity;
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).applyMatrix4(mesh.bindMatrix);let sum=0;
  for(let k=0;k<4;k++){const a=w.getComponent(i,k),j=idx.getComponent(i,k);if(a<0||!Number.isFinite(a)||!boxes[j])throw Error('Invalid skin vertex');sum+=a;if(!a)continue;q.copy(v).applyMatrix4(mesh.skeleton.boneInverses[j]);boxes[j].expandByPoint(q);}
  minSum=Math.min(minSum,sum);maxSum=Math.max(maxSum,sum);
 }
 if(minSum<.99999||maxSum>1.00001)throw Error('Non-unit native skin weights');
 const active=boxes.map((b,i)=>({b,i})).filter(x=>!x.b.isEmpty()),world=new T.Box3(),tmp=new T.Box3(),local=new T.Box3(),sphere=new T.Sphere();
 return {mesh,minSum,maxSum,update(){
  if(mesh.morphTargetInfluences?.some(v=>v!==0)){mesh.frustumCulled=false;return null;}
  world.makeEmpty();for(const {b,i} of active)world.union(tmp.copy(b).applyMatrix4(mesh.skeleton.bones[i].matrixWorld));
  const a=world.min.clone(),z=world.max.clone();for(const s of [minSum,maxSum,1]){world.expandByPoint(a.clone().multiplyScalar(s));world.expandByPoint(z.clone().multiplyScalar(s));}
  local.copy(world).applyMatrix4(mesh.bindMatrixInverse).expandByScalar(.002+Math.max(Math.abs(minSum-1),Math.abs(maxSum-1))*Math.max(Math.abs(mesh.bindMatrixInverse.elements[12]),Math.abs(mesh.bindMatrixInverse.elements[13]),Math.abs(mesh.bindMatrixInverse.elements[14])));
  local.getBoundingSphere(sphere);if(!mesh.boundingSphere)mesh.boundingSphere=new T.Sphere();mesh.boundingSphere.copy(sphere);return sphere;
 }};
}
