import * as T from 'three';
import {nativePins as baseNativePins,createV74Loader,fetchPinnedNative,nativeMotion,gaitDistanceAt,gaitTimeAt,contactFloor,sourceFeet} from './heritage-people-v74-native.js';
import {peopleV79Layout,auditV79Layout} from './heritage-people-v79-layout.mjs';
import {makeNeutralSkinBounds} from './heritage-people-v74-skin-bounds.js';
import baseContacts from './reference/v79-native-contact.json' with {type:'json'};
import extraPins from './v79-extra-source-pins.json' with {type:'json'};
import extraContacts from './reference/v79-extra-contact.json' with {type:'json'};
const nativePins={...baseNativePins,models:{...baseNativePins.models,...extraPins.models}},contactsProof={...baseContacts,models:{...baseContacts.models,...extraContacts.models}};

const up=new T.Vector3(0,1,0),flatQ=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2),one=new T.Vector3(1,1,1);
// Original native bone contact lobe projection. It is not a full sunlight
// shadow, and it does not replace physically correct source geometry.
function contactBatch(group,count){
 const g=new T.PlaneGeometry(1.05,1.55),l=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage),r=l.clone().setUsage(T.DynamicDrawUsage);
 g.setAttribute('footL',l);g.setAttribute('footR',r);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec3 footL,footR;varying vec3 vL,vR;varying vec2 vUV;void main(){vL=footL;vR=footR;vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vL,vR;varying vec2 vUV;float lobe(vec2 p,vec3 f){vec2 d=(p-f.xy)/vec2(.13,.205);return exp(-2.2*dot(d,d))*f.z;}void main(){vec2 p=(vUV-.5)*vec2(1.05,-1.55);float edge=smoothstep(0.,.09,min(.525-abs(p.x),.775-abs(p.y)));float a=max(lobe(p,vL),lobe(p,vR));gl_FragColor=vec4(0.,0.,0.,(.31*a+.075*exp(-5.*dot(p,p)))*edge);}`});
 const mesh=new T.InstancedMesh(g,m,count);mesh.name='V74 additional native contact shadow batch';mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;group.add(mesh);
 const p1=new T.Vector3(),p2=new T.Vector3(),pos=new T.Vector3(),q=new T.Quaternion(),mat=new T.Matrix4();
 return {mesh,reset(){mesh.count=0;},write(a){const k=mesh.count++;pos.copy(a.root.position);pos.y+=.018;q.setFromAxisAngle(up,a.root.rotation.y).multiply(flatQ);mat.compose(pos,q,one);mesh.setMatrixAt(k,mat);for(let i=0;i<2;i++){const [f,t]=a.feet[i];f.getWorldPosition(p1);t.getWorldPosition(p2);p1.lerp(p2,.58);a.root.worldToLocal(p1);(i?r:l).setXYZ(k,p1.x,p1.z,T.MathUtils.clamp(1-Math.max(0,p1.y-.055)/.24,0,1));}},upload(){l.needsUpdate=true;r.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true;},dispose(){g.dispose();m.dispose();mesh.dispose();}};
}

export async function addNativeStreetLifeV79(parent,D,{enabled=false,groundAt,contextGroundAt,mappedMargin,toWorld,loadAsset=null,baseURL,skinCull=true,initialVisible=true,maxDistanceM=135,cohort='all',expandedFar=false,assetPinFor=null,projectedHeightAudit=null}={}){
 if(!enabled)return null;if(!D||!groundAt||!contextGroundAt||!mappedMargin||!toWorld)throw Error('V74 requires both native flooring and mapped clearance callbacks');
 if(!['all','near','nearWalking','nearStationary','far'].includes(cohort))throw Error('Unsupported V74 cohort');const L=peopleV79Layout(D,undefined,{expandedFar}),plan=auditV79Layout(D,L,{mappedMargin});if(!plan.valid)throw Error('V74 mapped layout not compatible with current route '+JSON.stringify(plan.failures));
 const group=new T.Group();group.name='optional V79 native street flow';group.visible=false;
 const abort=new AbortController(),loader=createV74Loader(),assets=new Set(),actors=[],packs={},supports=[],disposed=new WeakSet();let closed=false,visible=initialVisible,contact=null,maxStep=0,loadedBytes=0,modeEnvironment=null;
 const release=o=>{if(o&&!disposed.has(o)){disposed.add(o);o.dispose?.();}};
 function releaseAsset(a){a?.scene?.traverse(m=>{if(m.isMesh){release(m.geometry);if(m.isSkinnedMesh)release(m.skeleton);for(const mat of Array.isArray(m.material)?m.material:[m.material])if(mat){for(const [k,v] of Object.entries(mat))if(k!=='envMap'&&v?.isTexture)release(v);release(mat);}}});}
 function dispose(){if(closed)return;closed=true;abort.abort();globalThis.removeEventListener?.('pagehide',onHide);for(const a of actors){a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);}contact?.dispose();for(const a of assets)releaseAsset(a);assets.clear();group.clear();group.removeFromParent();}
 function onHide(e){if(!e.persisted)dispose();}globalThis.addEventListener?.('pagehide',onHide);
 async function load(pin){const a=await (loadAsset?loadAsset(pin,loader):fetchPinnedNative(pin,loader,{base:baseURL??globalThis.location?.href,signal:abort.signal}));if(closed){releaseAsset(a);throw Error('V74 retired during decode');}assets.add(a);loadedBytes+=pin.bytes;return a;}
 try {
  // Native route floor support is sampled ahead of animation. Do not ground
  // new people by fallback terrain or a guessed plane.
  for(const [loopIndex,l] of L.loops.entries()){const n=Math.ceil(l.length/.30),floor=[];for(let i=0;i<n;i++){const p=l.pose(l.length*i/n),y=(loopIndex<4?groundAt:contextGroundAt)(p.e,p.s);if(!Number.isFinite(y))throw Error('Missing native continuation floor V74');floor.push(y);if(i)maxStep=Math.max(maxStep,Math.abs(y-floor[i-1]));}maxStep=Math.max(maxStep,Math.abs(floor[0]-floor.at(-1)));supports.push({n,floor});}
  if(maxStep>.09)throw Error('V74 native floor seam too high');
  // Load original source motion packs once and each distinct body once,
  // sequentially; no identity substitution or repeated avatar cohort.
  for(const [g,p] of Object.entries(nativePins.animations)){if(contactsProof.animations[g]!==p.sha256)throw Error('V74 motion proof source pin mismatch');packs[g]=await load(p);}
  for(const spec of L.actors.filter(a=>cohort==='all'||a.zone===cohort||cohort==='nearWalking'&&a.zone==='near'&&a.loop>=0||cohort==='nearStationary'&&a.zone==='near'&&a.loop<0)){
   const original=nativePins.models[spec.source],pin=assetPinFor?assetPinFor(spec):original,p=contactsProof.models[spec.source];if(p.sha256!==original.sha256||pin.triangles!==original.triangles||(pin.sha256!==original.sha256&&pin.sourceSHA256!==original.sha256))throw Error('V74 body contact proof source pin mismatch');const proof=p.clips[spec.clip],asset=await load(pin),motion=nativeMotion(asset,packs[spec.gender],spec.clip,spec.gender);
   if(!proof||proof.contactCurve.length!==64||Math.abs(proof.duration-motion.clip.duration)>1e-6||proof.heldRadius*spec.scale>.85||proof.heldFootMin<0||proof.heldFootMax>.015)throw Error('V74 native pose not proof-compatible '+spec.source);
   const model=asset.scene,root=new T.Group();root.name='source-native '+spec.source;model.scale.setScalar(spec.scale);root.add(model);group.add(root);
   let triangles=0,draws=0;const bounds=[];
   model.traverse(o=>{if(o.isSkinnedMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;o.receiveShadow=true;o.castShadow=false;o.frustumCulled=false;if(skinCull){try{bounds.push(makeNeutralSkinBounds(o));o.frustumCulled=true;}catch(e){console.warn('V74 native full-skin fallback',spec.source,e.message);}}}});
   if(triangles!==pin.triangles||!draws)throw Error('V74 unexpected native geometry '+spec.source);
   const mixer=new T.AnimationMixer(model);mixer.clipAction(motion.clip).play();
   const standingY=spec.loop<0?groundAt(spec.e,spec.s):null;if(spec.loop<0&&!Number.isFinite(standingY))throw Error('Missing original approach floor V74');
   actors.push({...spec,asset,model,root,mixer,motion,bounds,triangles,draws,textureTier:pin.tier??'source',feet:sourceFeet(model),curve:proof.contactCurve,standingY,baseDistance:motion.travel?gaitDistanceAt(motion,spec.phase):0,lastTick:-Infinity,current:null});
  }
  contact=contactBatch(group,actors.length);
  function update(t=0,camera=null){
   if(closed)return;contact.reset();
   for(const a of actors){
    const p=L.pose(a,t),tr=L.travel(a,t),s=a.loop<0?null:supports[a.loop],len=s?L.loops[a.loop].length:0,x=s?((a.offset+tr)%len+len)%len/len*s.n:0,i=Math.floor(x),y=s?T.MathUtils.lerp(s.floor[i%s.n],s.floor[(i+1)%s.n],x-i):a.standingY;
    a.root.position.set(...toWorld(p.e,p.s,y));a.root.rotation.y=p.yaw;
    const distance=camera?camera.position.distanceTo(a.root.position):0,inRange=distance<(a.current?.inRange?maxDistanceM+8:maxDistanceM),shown=visible&&inRange;
    a.root.visible=shown;
    // Keep absolute motion phase when distance gating changes; no teleports
    // or motion restart on re-entry. No direct-camera cone hide, because
    // native meshes must remain eligible in mirrored views.
    const time=a.motion.travel?gaitTimeAt(a.motion,a.baseDistance+tr/a.scale):a.phase+t,period=distance>50?1/15:distance>25?1/24:1/30;
    const poseChanged=shown&&(t<a.lastTick||t-a.lastTick>=period||!a.current?.visible);
    if(poseChanged){a.mixer.setTime(time);a.model.position.y=-contactFloor(a.curve,time,a.motion.clip.duration)*a.scale+.006;a.lastTick=t;}
    a.root.updateMatrixWorld(true);
    if(shown){if(poseChanged)for(const b of a.bounds)b.update();else if(a.bounds.length)for(const b of a.bounds)b.update();contact.write(a);}
    const projectedHeight=projectedHeightAudit&&camera?projectedHeightAudit(a.root.position,camera):null;const textureTierNeedsUpgrade=a.textureTier!=='source'&&(projectedHeight==null||!Number.isFinite(projectedHeight)||projectedHeight>(a.textureTier==='512'?128:64));
    a.current={id:a.id,source:a.source,clip:a.clip,zone:a.zone,textureTier:a.textureTier,projectedHeightPx:Number.isFinite(projectedHeight)?projectedHeight:null,textureTierNeedsUpgrade,e:p.e,s:p.s,y,yaw:p.yaw,distanceM:distance,inRange,visible:shown,clipTime:((time%a.motion.clip.duration)+a.motion.clip.duration)%a.motion.clip.duration,travelM:tr};
   }contact.upload();
  }
  function audit(){return {...plan,enabled:!closed,textureTiers:Object.fromEntries(['source','512','256'].map(t=>[t,actors.filter(a=>a.textureTier===t).length])),textureTierNeedsUpgrade:actors.filter(a=>a.root.visible&&a.current?.textureTierNeedsUpgrade).length,sourceModelCount:actors.length,population:actors.length,stationary:actors.filter(a=>a.loop<0).length,walkers:actors.filter(a=>a.loop>=0).length,near:actors.filter(a=>a.zone==='near').length,far:actors.filter(a=>a.zone==='far').length,expandedFar,cohort,neutralMorphTracksRemoved:actors.reduce((a,b)=>a+(b.asset.nativeNeutralMorphsRemoved??0),0),loadedBytes,nativeTriangles:actors.reduce((a,b)=>a+b.triangles,0),nativeBodyDraws:actors.reduce((a,b)=>a+b.draws,0),visibleActors:actors.filter(a=>a.root.visible).length,visibleTriangles:actors.filter(a=>a.root.visible).reduce((a,b)=>a+b.triangles,0),visibleBodyDraws:actors.filter(a=>a.root.visible).reduce((a,b)=>a+b.draws,0),culledSkinBounds:actors.reduce((a,b)=>a+b.bounds.length,0),nativeContactDraws:1,maxNativeFloorStepM:maxStep,sourceNativeSkinning:true,sourceMorphsNeutral:true,distinctSourceRigs:true,nativeMotionDistanceInversion:true,limits:plan.limits+' Distinct original source medium mesh/textures, no recolor. Actual browser alpha, lighting, reflection, source density, and hardware performance unverified.'};}
  update();group.visible=visible;parent.add(group);
  return {group,update,audit,snapshot:()=>actors.map(a=>a.current),setVisible(on){visible=!!on;group.visible=visible;},dispose,setSharedModeEnvironment(texture){if(texture===modeEnvironment)return;modeEnvironment=texture;for(const a of actors)a.model.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.isMeshStandardMaterial){m.envMap=texture;m.envMapIntensity=.72;m.needsUpdate=true;}});}};
 } catch(e){dispose();throw e;}
}
