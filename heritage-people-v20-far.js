import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {makeGaitPalette,gaitFrame,sourceModels} from './heritage-people-v20-palette.mjs';
import {peopleV20FarLayout,auditV20FarLayout,farTier} from './heritage-people-v20-layout.mjs';
// Borrow V19 source assets. The V19 owner must outlive this optional tier.
function patchSkin(material,source,m,palette,texture){
 const owned={v20Palette:{value:texture},v20Frames:{value:palette.frames},bindMatrix:{value:m.bindMatrix.clone()},bindMatrixInverse:{value:m.bindMatrixInverse.clone()}};
 material.onBeforeCompile=function(sh,r){source.onBeforeCompile?.call(source,sh,r);if(!sh.vertexShader.includes('#include <skinning_pars_vertex>'))throw Error('V20 native skin chunk missing');Object.assign(sh.uniforms,owned);
 sh.vertexShader=sh.vertexShader.replace('#include <skinning_pars_vertex>',`
 #define USE_SKINNING
 attribute vec4 skinIndex;
 attribute vec4 skinWeight;
 attribute float v20Frame;
 uniform mat4 bindMatrix;
 uniform mat4 bindMatrixInverse;
 uniform highp sampler2D v20Palette;
 uniform int v20Frames;
 mat4 getBoneMatrix(const in float i){
   int x=int(i)*4; int f=int(floor(v20Frame))%v20Frames; int g=(f+1)%v20Frames; float q=fract(v20Frame);
   return mat4(
      mix(texelFetch(v20Palette,ivec2(x,f),0),texelFetch(v20Palette,ivec2(x,g),0),q),
      mix(texelFetch(v20Palette,ivec2(x+1,f),0),texelFetch(v20Palette,ivec2(x+1,g),0),q),
      mix(texelFetch(v20Palette,ivec2(x+2,f),0),texelFetch(v20Palette,ivec2(x+2,g),0),q),
      mix(texelFetch(v20Palette,ivec2(x+3,f),0),texelFetch(v20Palette,ivec2(x+3,g),0),q));}
 `);};
 material.customProgramCacheKey=()=>source.customProgramCacheKey.call(source)+';v20-instance-palette-v1';
 return owned;
}
function createBatch(m,P,texture,count){const geometry=new T.BufferGeometry();
 for(const [k,a] of Object.entries(m.geometry.attributes))geometry.setAttribute(k,a);geometry.setIndex(m.geometry.index);
 geometry.setAttribute('v20Frame',new T.InstancedBufferAttribute(new Float32Array(count),1).setUsage(T.DynamicDrawUsage));
 const material=m.material.clone(),uniforms=patchSkin(material,m.material,m,P,texture),instanced=new T.InstancedMesh(geometry,material,count);
 instanced.name='source '+m.name+' / palette cohort';instanced.frustumCulled=false;instanced.count=0;instanced.instanceMatrix.setUsage(T.DynamicDrawUsage);
 // Both tiers use identical approximate contact treatment and no dynamic body
 // shadow. An actual matching direct+reflection shadow test is still required.
 instanced.castShadow=false;instanced.receiveShadow=true;
 return {m,geometry,material,uniforms,instanced,relative:m.matrixWorld.clone(),release(){for(const k of Object.keys(m.geometry.attributes))geometry.deleteAttribute(k);geometry.setIndex(null);geometry.dispose();instanced.dispose();material.dispose();}};
}
function nativeContact(scene,N){const geo=new T.PlaneGeometry(.72,.91),mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vUV;void main(){vec2 p=(vUV-.5)*2.;float a=.18*exp(-4.2*dot(p,p))*smoothstep(0.,.16,1.-max(abs(p.x),abs(p.y)));gl_FragColor=vec4(0.,0.,0.,a);}`});
 const m=new T.InstancedMesh(geo,mat,N);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);return {m,release(){geo.dispose();mat.dispose();m.dispose();}};
}
function currentBounds(root){const b=new T.Box3();root.updateMatrixWorld(true);root.traverse(m=>{if(m.isSkinnedMesh){m.skeleton.update();m.computeBoundingBox();b.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));}});return b;}
export function addHeritagePeopleV20Far(scene,D,{enabled=false,sourceAsset,registerDependent,groundAt,toWorld,mappedMargin=null}={}){
 const group=new T.Group();group.name='optional exact-source short-cycle repeated outer lane V20';
 if(!enabled)return {group,audit:()=>({enabled:false}),update(){},dispose(){},setVisible(){},syncBorrowedMaterials(){}};
 if(!sourceAsset||!registerDependent||!groundAt||!toWorld)throw Error('V20 requires borrowed verified native source assets and actual mapped floor');
 const L=peopleV20FarLayout(D),plan=auditV20FarLayout(D,L,{groundAt:null,mappedMargin});if(!plan.valid)throw Error('V20 layout clearance failed');
 let closed=false,visible=true;const cohorts=new Map(),actors=[];const support=[],loop=L.loops[0],N=Math.ceil(loop.length/.30);let maxStep=0;
 for(let i=0;i<N;i++){const p=loop.pose(i*loop.length/N),y=groundAt(p.e,p.s);if(!Number.isFinite(y))throw Error('V20 native pedestrian support missing');support.push(y);if(i)maxStep=Math.max(maxStep,Math.abs(y-support[i-1]));}maxStep=Math.max(maxStep,Math.abs(support[0]-support.at(-1)));if(maxStep>.09)throw Error('V20 native floor seam');
 const floorAt=d=>{const x=((d%loop.length)+loop.length)%loop.length/loop.length*N,k=Math.floor(x);return T.MathUtils.lerp(support[k],support[(k+1)%N],x-k);};
 let contact,unregister;
 function dispose(){if(closed)return;closed=true;unregister?.();for(const a of actors){a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);const owned=new Set();a.model.traverse(m=>{if(m.isSkinnedMesh&&!owned.has(m.skeleton)){owned.add(m.skeleton);m.skeleton.dispose();}});}for(const c of cohorts.values()){for(const b of c.batches)b.release();c.texture.dispose();}contact?.release();group.clear();group.removeFromParent();}

 try{for(const n of sourceModels){const asset=sourceAsset(n);if(!asset?.scene)throw Error('Borrowed V19 source missing '+n);const P=makeGaitPalette(asset),texture=P.texture(),count=L.actors.filter(a=>a.model===n).length,batches=P.meshes.map(m=>createBatch(m,P,texture,count));for(const b of batches)group.add(b.instanced);
 const sourceSpeed=asset.parser.json.asset.extras.rootMotion.Walk.sourceSpeedMps;
 cohorts.set(n,{asset,P,texture,batches,count,sourceSpeed});}
 for(const a of L.actors){const c=cohorts.get(a.model),model=clone(c.asset.scene),root=new T.Group();model.scale.setScalar(a.scale);root.add(model);group.add(root);const mixer=new T.AnimationMixer(model);mixer.clipAction(c.P.clip).play();model.traverse(m=>{if(m.isSkinnedMesh){m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;}});actors.push({...a,c,sourceModel:a.model,model,root,mixer,far:false,current:null});}
 contact=nativeContact(group,actors.length);
 const mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),up=new T.Vector3(0,1,0),contactQ=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),cq=new T.Quaternion(),rootMat=new T.Matrix4();
 function update(t=0,camera=null){if(closed)return;for(const c of cohorts.values())for(const b of c.batches)b.instanced.count=0;for(let i=0;i<actors.length;i++){const a=actors[i],travel=L.travel(a,t),p=L.pose(a,t),y=floorAt(a.offset+travel),time=a.phase+travel/(a.c.sourceSpeed*a.scale),F=gaitFrame(a.c.P,time),dist=camera?camera.position.distanceTo(v.set(...toWorld(p.e,p.s,y))):0;
 a.far=farTier(a.far,dist);const pos=toWorld(p.e,p.s,y+.006-F.sole*a.scale);q.setFromAxisAngle(up,p.yaw);rootMat.compose(v.set(...pos),q,scale.setScalar(a.scale));
 a.root.visible=!a.far;if(a.far){for(const b of a.c.batches){const k=b.instanced.count++;mat.multiplyMatrices(rootMat,b.relative);b.instanced.setMatrixAt(k,mat);b.geometry.attributes.v20Frame.setX(k,F.a+F.f);}}else{a.root.position.set(...toWorld(p.e,p.s,y));a.root.rotation.y=p.yaw;a.model.position.y=.006-F.sole*a.scale;a.mixer.setTime(time);a.root.updateMatrixWorld(true);}
 cq.copy(q).multiply(contactQ);mat.compose(v.set(...toWorld(p.e,p.s,y+.018)),cq,scale.setScalar(a.scale));contact.m.setMatrixAt(i,mat);a.current={id:a.id,name:a.sourceModel,far:a.far,dist,y,time,phaseFrame:F.a+F.f,travel,e:p.e,s:p.s,rootMat:rootMat.toArray(),actualNearSole:null};}
 for(const c of cohorts.values())for(const b of c.batches){b.instanced.instanceMatrix.needsUpdate=true;b.geometry.attributes.v20Frame.needsUpdate=true;}contact.m.instanceMatrix.needsUpdate=true;}
 function syncBorrowedMaterials(){if(closed)return;for(const c of cohorts.values())for(const b of c.batches){b.material.envMap=b.m.material.envMap;b.material.envMapIntensity=b.m.material.envMapIntensity;b.material.needsUpdate=true;}}
 scene.add(group);unregister=registerDependent(dispose);update();
 function audit(){return {...plan,enabled:!closed,closed,maxNativeStepM:maxStep,nativeFloorSupportSamples:N,paletteGPUBytes:[...cohorts.values()].reduce((z,c)=>z+c.P.data.byteLength,0),additionalSourceFetches:0,activeFar:actors.filter(a=>a.far).length,activeNativeNear:actors.filter(a=>!a.far).length,farDraws:[...cohorts.values()].reduce((z,c)=>z+c.batches.filter(b=>b.instanced.count).length,0),nearDraws:actors.filter(a=>!a.far).reduce((z,a)=>z+a.c.batches.length,0),contactDraws:1,borrowedSourceModels:cohorts.size,sourceSkinnedVerticesRetained:true,visible,limits:plan.limits+' Native geometry and textures borrowed. Far GPU matrix interpolation shader pending real browser validation; no released default.'};}
 return {group,update,audit,snapshot:()=>closed?[]:actors.map(a=>({...a.current,actualNearSole:a.far?null:currentBounds(a.model).min.y})),setVisible(on){visible=!!on;group.visible=visible;},syncBorrowedMaterials,dispose,cohorts};
 }catch(e){dispose();throw e;}
}
