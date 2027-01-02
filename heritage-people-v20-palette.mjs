import * as T from 'three';
export const gaitHz=30, sourceModels=['andre_casual','mei_casual','olivia_smart','noah_smart'];
export function makeGaitPalette(asset){
 const clip=asset.animations.find(c=>c.name==='Walk');if(!clip||Math.abs(clip.duration-1.2)>1e-5)throw Error('Expected verified short source gait');
 const meshes=[];asset.scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
 if(!meshes.length)throw Error('Source rig missing');
 const skeleton=meshes[0].skeleton,bones=skeleton.bones.length,frames=Math.round(clip.duration*gaitHz);
 if(meshes.some(m=>m.skeleton.bones.length!==bones||m.skeleton.bones.some((b,i)=>b!==skeleton.bones[i])||m.skeleton.boneInverses.some((b,i)=>!b.equals(skeleton.boneInverses[i]))))throw Error('Source mesh rig palette is not shared');
 const data=new Float32Array(frames*bones*16),sole=new Float32Array(frames),mixer=new T.AnimationMixer(asset.scene),action=mixer.clipAction(clip);action.play();
 for(let i=0;i<frames;i++){mixer.setTime(i/frames*clip.duration);asset.scene.updateMatrixWorld(true);skeleton.update();data.set(skeleton.boneMatrices,i*bones*16);
  let y=Infinity;for(const m of meshes){m.computeBoundingBox();const b=m.boundingBox.clone().applyMatrix4(m.matrixWorld);y=Math.min(y,b.min.y);}sole[i]=y;}
 mixer.stopAllAction();mixer.uncacheRoot(asset.scene);asset.scene.updateMatrixWorld(true);
 return {clip,bones,frames,data,sole,meshes,texture(){const t=new T.DataTexture(data,bones*4,frames,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;}};
}
export function gaitFrame(P,t){const x=((t%P.clip.duration)+P.clip.duration)%P.clip.duration/P.clip.duration*P.frames,k=Math.floor(x);return {a:k,b:(k+1)%P.frames,f:x-k,sole:T.MathUtils.lerp(P.sole[k],P.sole[(k+1)%P.frames],x-k)};}
export function blendedBone(P,F,i,out=new T.Matrix4()){const p=(F.a*P.bones+i)*16,q=(F.b*P.bones+i)*16;for(let j=0;j<16;j++)out.elements[j]=T.MathUtils.lerp(P.data[p+j],P.data[q+j],F.f);return out;}
export function paletteVertex(P,F,m,i,out=new T.Vector3(),{normal=false}={}){
 const a=m.geometry.attributes,idx=new T.Vector4().fromBufferAttribute(a.skinIndex,i),w=new T.Vector4().fromBufferAttribute(a.skinWeight,i),v=new T.Vector4().fromBufferAttribute(normal?a.normal:a.position,i);v.w=normal?0:1;v.applyMatrix4(m.bindMatrix);const b=new T.Vector4(),q=new T.Vector4(),M=new T.Matrix4();
 for(let j=0;j<4;j++)if(w.getComponent(j)){q.copy(v).applyMatrix4(blendedBone(P,F,idx.getComponent(j),M)).multiplyScalar(w.getComponent(j));b.add(q);}b.applyMatrix4(m.bindMatrixInverse);out.set(b.x,b.y,b.z);return normal?out.normalize():out;}
