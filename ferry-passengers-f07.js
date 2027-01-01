import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {F04 as D,canOccupy,roundedInside} from './ferry-f04-domain.js';

// Synthetic anonymous Microsoft Rocketbox MIT avatars. The supplied rigged
// assets contain Idle/Walk/Talk, NO native seated clip. Only use actual Idle
// standing animation in verified furniture gaps, never invent a seated pose
// or exact observed passenger count. The model's native toe points toward +Z.
export const F07_MODELS=Object.freeze([
 {name:'mei_casual',sha256:'c30339ccb9acb7473c34a4a49017f6ff49424a1735bc531294dfc459cf4c0406'},
 {name:'kenji_formal',sha256:'31de4df0c6c1635e074c49f6c4bd485ce6185cc4214f82d0f01708b8f93ac4a9'},
 {name:'emma_casual',sha256:'919fb4468e3fdecf7b5fbd45cdff289e50d7ff8223c8433562090e066a77e3e8'},
 {name:'ethan_casual',sha256:'294bb3ffd472a580333bd64e2f78b2a68071593eb2b9204c6a58979067a5eb5c'}
]);
export const F07_PLACEMENTS=Object.freeze([
 ['upper',0,-3.02,-2.75,0,.96,2.1,'between seat groups'],
 ['upper',3, 3.04,-2.79,0,.96,5.2,'between seat groups'],
 ['upper',2,-3.04,4.12,-Math.PI/2,.98,8.5,'window spectator'],
 ['upper',1, 3.04,4.10,0,.96,1.3,'between seat groups'],
 ['lower',1,-4.15,-6.775,-Math.PI/2,.98,3.8,'window spectator'],
 ['lower',0, 4.15,-6.775, Math.PI/2,.99,6.6,'window spectator'],
 ['lower',3,-4.15,-4.325,-Math.PI/2,.98,9.1,'window spectator'],
 ['lower',2, 4.15,-4.325, Math.PI/2,.97,2.8,'window spectator'],
 ['lower',0,-4.15,4.40,-Math.PI/2,.97,11.0,'window spectator'],
 ['lower',3, 4.15,4.40,0,.97,.8,'between seat groups'],
 ['lower',2,-3.60,-11.45,Math.PI,.99,5.7,'lower bow outside cabin'],
 ['lower',1, 3.62,-11.45,Math.PI,.98,8.0,'lower bow outside cabin']
]);
const MARGIN=.025,SKIN_SAMPLES=64;
function skinnedBounds(group){
 group.updateMatrixWorld(true);const box=new T.Box3();
 group.traverse(o=>{if(o.isSkinnedMesh&&o.visible){o.skeleton.update();o.computeBoundingBox();box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}else if(o.isMesh&&o.visible){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
 return box;
}
function sampleIdle(asset,clip){
 const mixer=new T.AnimationMixer(asset.scene),act=mixer.clipAction(clip);act.play();
 const curve=[],bounds=new T.Box3(),frames=[];
 for(let i=0;i<SKIN_SAMPLES;i++){let t=(i+.0001)/SKIN_SAMPLES*clip.duration;mixer.setTime(t);let b=skinnedBounds(asset.scene);if(!Number.isFinite(b.min.y))throw Error('Missing native skeletal bounds');curve.push(b.min.y);bounds.union(b);frames.push({t,min:b.min.toArray(),max:b.max.toArray()});}
 act.stop();mixer.uncacheRoot(asset.scene);
 return {curve,bounds,frames,height:bounds.max.y-bounds.min.y,footRange:Math.max(...curve)-Math.min(...curve)};
}
function floorCurve(curve,t,d){let x=((t%d)+d)%d/d*curve.length,i=Math.floor(x);return T.MathUtils.lerp(curve[i%curve.length],curve[(i+1)%curve.length],x-i);}
const rectangles={
 upper:[-5.7,-3.8,-1.7,3,5.2,6.8].flatMap(z=>[-1,1].map(s=>({x:s*3.09,z,w:.76,l:z===6.8?1.10:1.60,role:'native seat shell'}))),
 lower:[-8,-5.55,-3.1,3.25,5.55,7.75].flatMap(z=>[-1,1].map(s=>({x:s*4.12,z,w:.76,l:1.67,role:'native seat shell'}))).concat([-6.7,-4.25,3.8,6.6].flatMap(z=>[-1,1].map(s=>({x:s*3.49,z,w:.17,l:.66,role:'F06 exhibit frame'}))))
};
function transformedEnvelope(bounds,x,z,yaw,scale){
 let rect={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};const c=Math.cos(yaw),s=Math.sin(yaw);
 for(let a of [bounds.min.x,bounds.max.x])for(let b of [bounds.min.z,bounds.max.z]){
  let xx=x+scale*(a*c+b*s),zz=z+scale*(-a*s+b*c);rect.x0=Math.min(rect.x0,xx);rect.x1=Math.max(rect.x1,xx);rect.z0=Math.min(rect.z0,zz);rect.z1=Math.max(rect.z1,zz);
 }
 return rect;
}
function grid(a,b,step=.035){let n=Math.max(1,Math.ceil((b-a)/step));return Array.from({length:n+1},(_,i)=>T.MathUtils.lerp(a,b,i/n));}
function overlap(a,b,pad=0){return a.x0-pad<b.x1&&a.x1+pad>b.x0&&a.z0-pad<b.z1&&a.z1+pad>b.z0;}
function boundsRect(o){return {x0:o.x-o.w/2,x1:o.x+o.w/2,z0:o.z-o.l/2,z1:o.z+o.l/2};}
function contactMap(){const n=32,b=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=Math.hypot((x+.5)/n*2-1,(y+.5)/n*2-1),i=4*(y*n+x);b[i+3]=Math.round(128*Math.pow(Math.max(0,1-q),1.5));}let t=new T.DataTexture(b,n,n,T.RGBAFormat);t.needsUpdate=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;return t;}
async function loadVerified(path,entry){
 const r=await fetch(path+'/'+entry.name+'.glb');if(!r.ok)throw Error('F07 avatar asset unavailable '+entry.name);
 const data=await r.arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',data),hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');if(hex!==entry.sha256)throw Error('F07 avatar checksum mismatch '+entry.name);
 return new GLTFLoader().parseAsync(data,new URL(path+'/',location.href).href);
}
export function attachF07Passengers(base,assets,{testMode=false}={}){
 const vessel=base?.vessel;if(!vessel||assets.length!==4||vessel.userData.f07)throw Error('F07 must receive fresh F04/F06 vessel and 4 exact rigged templates');
 const group=new T.Group();group.name='F07 anonymous Rocketbox standing passengers (optional)';vessel.add(group);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),actors=[],templates=[],matrix=new T.Matrix4(),v=new T.Vector3();let supportSamples=0,maxNativeFloorOffset=0,negativeSamples=0,bodyRaySamples=0,bodyRayObstructions=0;
 // Capture all native pre-existing meshes before adding passengers; F06
 // upper cabin finish plane is ~2.5cm above the structural deck.
 const native=[];vessel.traverse(o=>{if(o.isMesh&&o.visible)native.push(o)});
 function nativeFloorAt(level,x,z){
  const y=level==='upper'?0:D.lowerY;vessel.updateMatrixWorld(true);
  let p=vessel.localToWorld(new T.Vector3(x,y+.105,z));ray.set(p,down);
  let hits=ray.intersectObjects(native,false);
  let h=hits.find(q=>{let local=vessel.worldToLocal(q.point.clone());return Math.abs(local.y-y)<.06;});
  if(!h)throw Error('F07 missing native surface '+[level,x,z]);
  let q=vessel.worldToLocal(h.point.clone()).y;supportSamples++;maxNativeFloorOffset=Math.max(maxNativeFloorOffset,Math.abs(q-y));return q;
 }
 for(let i=0;i<assets.length;i++){
  const asset=assets[i],clips=Object.fromEntries(asset.animations.map(a=>[a.name,a])),idle=clips.Idle;
  if(!idle||!clips.Walk||!clips.Talk||clips.Sit||clips.Seated)throw Error('F07 expected exact source clip catalog');
  const sampled=sampleIdle(asset,idle);if(sampled.height<1.5||sampled.height>1.92||sampled.footRange>.015)throw Error('F07 nonmetric or unstable source feet');
  let meshCount=0;asset.scene.traverse(o=>{if(o.isSkinnedMesh){meshCount++;o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;const m=o.material;if(m.isMeshStandardMaterial){m.roughness=Math.max(.34,m.roughness);m.metalness=0;if(o.name==='Hair'){m.alphaTest=.42;m.transparent=false;m.depthWrite=true;}}}});
  if(meshCount!==4)throw Error('F07 source expects four skinned meshes per template');
  const triangleCount=asset.parser.json.meshes.reduce((z,m)=>z+m.primitives.reduce((k,p)=>k+asset.parser.json.accessors[p.indices].count/3,0),0);
  templates.push({asset,idle,sampled,triangleCount,meshCount});
 }
 const shadowMat=new T.MeshBasicMaterial({map:contactMap(),transparent:true,opacity:.58,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const envelopes=[];
 for(let i=0;i<F07_PLACEMENTS.length;i++){
  const [level,type,x,z,yaw,scale,phase,role]=F07_PLACEMENTS[i],t=templates[type],rect=transformedEnvelope(t.sampled.bounds,x,z,yaw,scale);
  let bad=0;for(let xx of grid(rect.x0-MARGIN,rect.x1+MARGIN))for(let zz of grid(rect.z0-MARGIN,rect.z1+MARGIN)){
   negativeSamples++;
   if(canOccupy(level,xx,zz,0)||canOccupy(level,xx,zz,1)||canOccupy(level,xx,zz,-1)||!roundedInside(xx,zz,D.upperHalfX,D.upperHalfZ,D.deckCorner,.15))bad++;
  }
  if(bad)throw Error('F07 spectator intrusion '+JSON.stringify({i,level,rect,bad}));
  for(let obs of rectangles[level])if(overlap(rect,boundsRect(obs),MARGIN))throw Error('F07 spectator seat/display overlap '+JSON.stringify({i,level,rect,obs}));
  for(let e of envelopes)if(e.level===level&&overlap(rect,e.rect,MARGIN*2))throw Error('F07 spectator overlap '+i);
  envelopes.push({i,level,rect});
  // Confirm center and projected animation envelope corners stay supported.
  let floors=[];for(let xx of [rect.x0,x,rect.x1])for(let zz of [rect.z0,z,rect.z1])floors.push(nativeFloorAt(level,xx,zz));
  const floor=nativeFloorAt(level,x,z);if(Math.max(...floors)-Math.min(...floors)>.04)throw Error('F07 uneven native floor envelope '+i);
  // Actual native vertical silhouette clearance at a 3×3 envelope grid.
  // Include all preexisting F04/F06 meshes, not only floor probes or authored
  // rectangles. This is native vertical contact, not a dense swept 3D proof.
  const bodyTop=t.sampled.height*scale+.04;
  for(let xx of [rect.x0,x,rect.x1])for(let zz of [rect.z0,z,rect.z1]){
   let p=vessel.localToWorld(new T.Vector3(xx,floor+bodyTop,zz));ray.set(p,down);
   let h=ray.intersectObjects(native.filter(o=>!o.material?.transparent),false)[0];bodyRaySamples++;
   if(!h)throw Error('F07 body clearance missing support '+i);
   let dy=vessel.worldToLocal(h.point.clone()).y-floor;
   if(dy>.09&&dy<bodyTop){bodyRayObstructions++;throw Error('F07 actual native body interference '+JSON.stringify({i,xx,zz,dy,mesh:h.object.name}));}
  }
  const root=new T.Group(),model=clone(t.asset.scene);root.name='F07 standing passenger '+i;model.scale.setScalar(scale);root.position.set(x,floor,z);root.rotation.y=yaw;root.add(model);group.add(root);
  const mixer=new T.AnimationMixer(model),act=mixer.clipAction(t.idle);act.play();
  const shadow=new T.Mesh(new T.PlaneGeometry(.76,.64),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.008;shadow.name='F07 subtle contact shadow';root.add(shadow);
  actors.push({i,level,type,root,model,mixer,clip:t.idle,curve:t.sampled.curve,rect,scale,phase,role,floor,x,z,yaw,triangleCount:t.triangleCount});
 }
 let current=0;function update(t=0){current=Number.isFinite(t)?t:0;for(let a of actors){let time=a.phase+current*.83;a.mixer.setTime(time);let foot=floorCurve(a.curve,time,a.clip.duration);a.model.position.y=-foot*a.scale+.006;a.root.updateMatrixWorld(true);}}
 function snapshot(){return actors.map(a=>{
  let b=skinnedBounds(a.model),origin=vessel.localToWorld(new T.Vector3(a.x,a.floor,a.z));
  return {i:a.i,level:a.level,type:F07_MODELS[a.type].name,clip:a.clip.name,role:a.role,x:a.x,z:a.z,yaw:a.yaw,nativeFloorY:a.floor,footOffsetM:b.min.y-origin.y,heightM:b.max.y-b.min.y,clipTime:((a.phase+current*.83)%a.clip.duration+a.clip.duration)%a.clip.duration,headQuaternion:(a.model.getObjectByName('mixamorig:Head')??a.model.getObjectByName('mixamorigHead'))?.quaternion.toArray(),envelope:a.rect};
 });}
 function audit(){
  let maxFoot=0,minFoot=Infinity,maxFootPositive=-Infinity,total=0;const saved=current;
  for(let k=0;k<12;k++){update(k*.83);for(let a of snapshot()){maxFoot=Math.max(maxFoot,Math.abs(a.footOffsetM-.006));minFoot=Math.min(minFoot,a.footOffsetM);maxFootPositive=Math.max(maxFootPositive,a.footOffsetM);total++;}}
  update(saved);if(maxFoot>.018)throw Error('F07 actual skinned foot lift '+maxFoot);
  return {enabled:true,standingActors:actors.length,upperActors:actors.filter(a=>a.level==='upper').length,lowerActors:actors.filter(a=>a.level==='lower').length,sourceModels:templates.length,clip:'Idle native skeletal',seatedActors:0,triangles:actors.reduce((a,b)=>a+b.triangleCount,0),poseFramesPerTemplate:SKIN_SAMPLES,clearanceGridSamples:negativeSamples,originalWalkDomainIntrusions:0,actorOrFurnitureOverlaps:0,nativeFloorSamples:supportSamples,maxNativeFloorOffsetM:maxNativeFloorOffset,nativeBodyRaySamples:bodyRaySamples,nativeBodyRayObstructions:bodyRayObstructions,actualSkinnedFootSamples:total,maxFootErrorM:maxFoot,actualFootRangeM:[minFoot,maxFootPositive],sourceHeightsM:templates.map(t=>t.sampled.height),maxSourceFootRangeM:Math.max(...templates.map(t=>t.sampled.footRange)),limits:'Authored sparse example passengers, not measured count/identities/paths. Actual Idle motion, no seated clip. Conservative sampled animation-envelope + margin held in existing blocked walk region, no new user collider. Native floor and scoped assumed furniture bounds; no full swept mesh collision certificate.'};
 }
 update(0);const initialAudit=audit();vessel.userData.f07={version:'F07',initialAudit};
 return {group,actors,update,snapshot,audit,initialAudit};
}
export async function buildF07Passengers(base,{enabled=false,path='./heritage-v11-assets'}={}){
 if(!enabled)return {group:null,update(){},snapshot(){return[]},audit(){return {enabled:false}}};
 const assets=await Promise.all(F07_MODELS.map(m=>loadVerified(path,m)));return attachF07Passengers(base,assets);
}
