import {loadV64IndexPack,prepareV64IndexResources,selectFarLOD} from './heritage-people-v64-index-runtime.js';
import {makeSkinBounds} from './heritage-people-v63-skin-bounds.js';
import * as T from 'three';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {addHeritagePeopleV20Near,sampleContact,sampledFloor} from './heritage-people-v70-near.js';
import {peopleV61Layout,auditV61Layout} from './heritage-people-v70-layout.mjs';
import {crowdHorizontalVisible} from './heritage-people-v18-spatial.mjs';

const up=new T.Vector3(0,1,0),xAxis=new T.Vector3(1,0,0),flatQ=new T.Quaternion().setFromAxisAngle(xAxis,-Math.PI/2);
const scale1=new T.Vector3(1,1,1);
// Angular projected silhouette size, not face recognition. Two same-source
// people can remain when the distant one is below the deliberately conservative
// angle bound. Never uses personal photos or infers identity.
export function duplicateSuppression(near,far,camera,wasSuppressed=false){
 if(!camera||!near?.visible)return false;
 const visible=p=>crowdHorizontalVisible(p.x-camera.position.x,p.z-camera.position.z,{bearing:camera.bearing,elevation:camera.elevation,verticalFOV:camera.verticalFOV,aspect:camera.aspect,radius:1.05});
 const angular=Math.atan2(far.height,Math.max(.1,far.position.distanceTo(camera.position)))*180/Math.PI;
 // Hysteresis prevents threshold chatter; both angular and cone criteria must
 // hold. Direct viewpoint only; mirrored view still requires visual checking.
 return visible(near.position)&&visible(far.position)&&angular>(wasSuppressed?1.50:1.8);
}
function getFeet(model){
 const targets=['LeftFoot','LeftToeBase','RightFoot','RightToeBase'];let found={};model.traverse(o=>{if(o.isBone){for(const key of targets)if(o.name.replace(/[:_]/g,'').endsWith(key))found[key]=o;}});
 if(targets.some(k=>!found[k]))throw Error('Missing native far foot/toe joints');
 return [[found.LeftFoot,found.LeftToeBase],[found.RightFoot,found.RightToeBase]];
}
// One projected per-foot contact draw, world grounding from actual floor
// triangles. The local occlusion is a contact approximation, not a sun cast
// shadow; no duplicate giant circular blobs or floor-reflection substitution.
function contacts(group,count){
 const g=new T.PlaneGeometry(1.05,1.55);
 const left=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage),right=left.clone().setUsage(T.DynamicDrawUsage);
 g.setAttribute('footL',left);g.setAttribute('footR',right);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec3 footL,footR;varying vec3 vL,vR;varying vec2 vUV;void main(){vL=footL;vR=footR;vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vL,vR;varying vec2 vUV;float lobe(vec2 p,vec3 f){vec2 d=(p-f.xy)/vec2(.13,.205);return exp(-2.2*dot(d,d))*f.z;}void main(){vec2 p=(vUV-.5)*vec2(1.05,-1.55);float edge=smoothstep(0.,.09,min(.525-abs(p.x),.775-abs(p.y)));float a=max(lobe(p,vL),lobe(p,vR));gl_FragColor=vec4(0.,0.,0.,(.31*a+.075*exp(-5.*dot(p,p)))*edge);}`});
 const mesh=new T.InstancedMesh(g,m,count);mesh.name='native posed foot contact batch';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;group.add(mesh);
 const p1=new T.Vector3(),p2=new T.Vector3(),pos=new T.Vector3(),q=new T.Quaternion(),mat=new T.Matrix4();
 return {mesh,reset(){mesh.count=0;},write(a){const k=mesh.count++;pos.copy(a.root.position);pos.y+=.018;q.setFromAxisAngle(up,a.root.rotation.y).multiply(flatQ);mat.compose(pos,q,scale1);mesh.setMatrixAt(k,mat);for(let i=0;i<2;i++){const [f,t]=a.feet[i];f.getWorldPosition(p1);t.getWorldPosition(p2);p1.lerp(p2,.58);a.root.worldToLocal(p1);(i?right:left).setXYZ(k,p1.x,p1.z,T.MathUtils.clamp(1-Math.max(0,p1.y-.055)/.24,0,1));}},upload(){left.needsUpdate=true;right.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;},dispose(){g.dispose();m.dispose();mesh.dispose();}};
}
export function addFarStreetLifeV61(group,D,{sourceAsset,sourceVisibility,registerDependent,groundAt,toWorld,mappedMargin=null,farNativeCull=false,lodOwner=null,lodError=null,nearDensityV65=false,nearHumanLookV70=false,midDensityV70=false}={}){
 if(!sourceAsset||!sourceVisibility||!registerDependent||!groundAt||!toWorld)throw Error('V61 requires exact near owner + native floor callbacks');
 const L=peopleV61Layout(D,{midDensityV70}),plan=auditV61Layout(D,L,{groundAt:null,mappedMargin,nearDensityV65,nearHumanLookV70,midDensityV70});if(!plan.valid)throw Error('V61 invalid mapped plan '+JSON.stringify(plan));
 const actors=[],support=[],farGroup=new T.Group();farGroup.name='optional anonymous native Nanjing continuation V61';group.add(farGroup);
 let closed=false,visible=true,contact=null,unregister=null,stepMax=0;
 function dispose(){if(closed)return;closed=true;unregister?.();for(const a of actors){a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);const own=new Set();a.model.traverse(m=>{if(m.isSkinnedMesh&&!own.has(m.skeleton)){own.add(m.skeleton);m.skeleton.dispose();}});}contact?.dispose();lodOwner?.dispose();farGroup.clear();farGroup.removeFromParent();}
 try{
  for(const loop of L.loops){const n=Math.ceil(loop.length/.30),floor=[];for(let i=0;i<n;i++){const p=loop.pose(i*loop.length/n),y=groundAt(p.e,p.s);if(!Number.isFinite(y))throw Error('V61 missing native supporting ground');floor.push(y);if(i)stepMax=Math.max(stepMax,Math.abs(y-floor[i-1]));}stepMax=Math.max(stepMax,Math.abs(floor[0]-floor.at(-1)));support.push({n,floor});}
  if(stepMax>.09)throw Error('V61 cannot ground across native floor discontinuity');
  for(const a of L.actors){const asset=sourceAsset(a.model);if(!asset?.scene)throw Error('V61 exact source model missing '+a.model);const clip=asset.animations.find(c=>c.name==='Walk');if(!clip)throw Error('Missing native gait');const curve=sampleContact(asset,clip),sourceSpeed=asset.parser.json.asset.extras.rootMotion.Walk.sourceSpeedMps;
   if(!Number.isFinite(sourceSpeed)||sourceSpeed<=0)throw Error('Native gait speed missing');
   const model=clone(asset.scene),root=new T.Group();model.scale.setScalar(a.scale);root.add(model);farGroup.add(root);
   const skinBounds=[],lodMeshes=[];let draws=0,triangles=0,lodTriangles=0;model.traverse(m=>{if(m.isSkinnedMesh){m.frustumCulled=false;if(farNativeCull){try{skinBounds.push(makeSkinBounds(m));m.frustumCulled=true;}catch(e){console.warn("V63 source retained without cull",m.name,e.message);}}m.castShadow=false;m.receiveShadow=true;draws++;const nativeCount=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;triangles+=nativeCount;
     const L=lodOwner?.resources.get(m.geometry);lodTriangles+=L?.lodTriangles??nativeCount;if(L)lodMeshes.push({m,native:m.geometry,lod:L.g});}});
   const mixer=new T.AnimationMixer(model);mixer.clipAction(clip).play();
   actors.push({...a,sourceModel:a.model,asset,model,root,mixer,clip,curve,sourceSpeed,skinBounds,lodMeshes,lodTriangles,usingLOD:false,feet:getFeet(model),draws,triangles,lastTick:-Infinity,suppressed:false,current:null});}
  contact=contacts(farGroup,actors.length);
  function update(t=0,camera=null){if(closed)return;const nearByModel=new Map(sourceVisibility().map(a=>[a.model,a]));contact.reset();
   for(const a of actors){const d=a.offset+L.travel(a,t),p=L.pose(a,t),s=support[a.loop],len=L.loops[a.loop].length,x=((d%len)+len)%len/len*s.n,i=Math.floor(x),y=T.MathUtils.lerp(s.floor[i%s.n],s.floor[(i+1)%s.n],x-i);
    const time=a.phase+L.travel(a,t)/(a.sourceSpeed*a.scale),height=a.curve.height*a.scale;
    a.root.position.set(...toWorld(p.e,p.s,y));a.root.rotation.y=p.yaw;
    const distance=camera?camera.position.distanceTo(a.root.position):0;
    a.suppressed=duplicateSuppression(nearByModel.get(a.sourceModel),{height,position:a.root.position},camera,a.suppressed);
    const inRange=distance<(a.current?.inRange?150:140);
    a.root.visible=visible&&inRange&&!a.suppressed;
    const useLOD=!!a.lodMeshes.length&&selectFarLOD(a.usingLOD,a.root.position,height,distance,camera);
    if(useLOD!==a.usingLOD){for(const x of a.lodMeshes)x.m.geometry=useLOD?x.lod:x.native;a.usingLOD=useLOD;}
    // Native skinned gait, exact motion phase; far samples run no slower than
    // 30Hz. Preserve absolute time across visibility changes and repeat loops.
    const poseChanged=a.root.visible&&(t<a.lastTick||t-a.lastTick>=1/30||!a.current?.visible);
    if(poseChanged){a.mixer.setTime(time);a.model.position.y=-sampledFloor(a.curve.curve,time,a.clip.duration)*a.scale+.006;a.lastTick=t;}
    a.root.updateMatrixWorld(true);if(a.root.visible){if(poseChanged)for(const b of a.skinBounds)b.update();contact.write(a);}
    a.current={id:a.id,model:a.sourceModel,e:p.e,s:p.s,y,yaw:p.yaw,visible:a.root.visible,suppressed:a.suppressed,inRange,distanceM:distance,sourceSpeedMps:a.sourceSpeed,clipTime:((time%a.clip.duration)+a.clip.duration)%a.clip.duration,heightM:height,nativeLOD:a.usingLOD,submittedTriangles:a.usingLOD?a.lodTriangles:a.triangles};
   }contact.upload();}
  function audit(){return {...plan,enabled:!closed,closed,maxNativeStepM:stepMax,nativeFloorSupportSamples:support.reduce((n,a)=>n+a.n,0),borrowedSourceModels:new Set(actors.map(a=>a.sourceModel)).size,additionalSourceFetches:0,additionalIndexPackFetches:lodOwner?1:0,maximumAdditionalBodyDraws:actors.reduce((n,a)=>n+a.draws,0),maximumAdditionalTriangles:actors.reduce((n,a)=>n+a.triangles,0),visibleAdditionalBodyDraws:actors.filter(a=>a.root.visible).reduce((n,a)=>n+a.draws,0),visibleAdditionalTriangles:actors.filter(a=>a.root.visible).reduce((n,a)=>n+(a.usingLOD?a.lodTriangles:a.triangles),0),nativeLODEnabled:!!lodOwner,nativeLODLoadError:lodError,nativeLODModels:lodOwner?.reports??[],nativeLODActiveActors:actors.filter(a=>a.root.visible&&a.usingLOD).length,contactDraws:1,visibleContacts:contact?.mesh.count??0,sameSourceSuppressed:actors.filter(a=>a.suppressed).length,sourceNativeSkinning:true,farNativeCull,culledSkinnedMeshes:actors.reduce((n,a)=>n+a.skinBounds.length,0),looping:true,visible,limits:plan.limits+' Borrowed exact source materials/geometries; shared native skinning, no shader skin approximation, no added source fetches. Contact shade follows posed source foot/toe over actual floor; direct camera suppression has angular hysteresis, reflection and visual continuity unverified.'};}
  unregister=registerDependent(dispose);update();
  return {group:farGroup,update,audit,snapshot:()=>closed?[]:actors.map(a=>a.current),setVisible(on){visible=!!on;farGroup.visible=visible;},dispose};
 }catch(e){dispose();throw e;}
}
export async function addStreetLifeV61(scene,D,opts={}){
 if(!opts.enabled)return null;
 const group=new T.Group();group.name='optional V61 Nanjing native street life';scene.add(group);
 let near,far,lodOwner=null,lodError=null;
 try{near=await addHeritagePeopleV20Near(group,D,opts);
  if(opts.farNativeLOD){try{if(!opts.v64IndexPin)throw Error('Missing private V64 pack pin');const pack=await loadV64IndexPack(opts.v64IndexPin);lodOwner=await prepareV64IndexResources(pack,near.sourceAsset);}catch(e){lodError=String(e?.message??e);console.warn('V64 native source detail retained',lodError);}}
  far=addFarStreetLifeV61(group,D,{...opts,lodOwner,lodError,sourceAsset:near.sourceAsset,sourceVisibility:near.sourceVisibility,registerDependent:near.registerDependent});
  return {group,update(t,camera){near.update(t,camera);far.update(t,camera);},audit:()=>({near:near.audit(),far:far.audit()}),snapshot:()=>({near:near.sourceVisibility(),far:far.snapshot()}),setVisible(on){group.visible=!!on;near.setVisible(on);far.setVisible(on);},dispose(){near.dispose();group.clear();group.removeFromParent();}};
 }catch(e){lodOwner?.dispose();near?.dispose();group.clear();group.removeFromParent();throw e;}
}
