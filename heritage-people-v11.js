import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {worldEN} from './heritage-geometry.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const MODELS=['mei_casual','kenji_formal','emma_casual','ethan_casual'];
// Closed pedestrian circuits are inside verified upper-deck bounds, not on the
// guided centerline. The 2.2m-separated lanes turn continuously at each end.
export function makePedestrianLoop(plan,a,b){
 const R=1.10,A=a+R,B=b-R,lane=s=>plan.east(s)-8.35,pts=[];const add=(e,s)=>pts.push([e,s]);
 for(let s=A;s<B;s+=.35)add(lane(s)+R,s);add(lane(B)+R,B);
 for(let i=1;i<=16;i++){const t=i*Math.PI/16;add(lane(B)+R*Math.cos(t),B+R*Math.sin(t));}
 for(let s=B-.35;s>A;s-=.35)add(lane(s)-R,s);add(lane(A)-R,A);
 for(let i=1;i<=16;i++){const t=Math.PI+i*Math.PI/16;add(lane(A)+R*Math.cos(t),A+R*Math.sin(t));}
 pts.push(pts[0].slice());const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const length=cum.at(-1);
 function point(d){d=((d%length)+length)%length;let i=1;while(cum[i]<d)i++;const t=(d-cum[i-1])/Math.max(1e-8,cum[i]-cum[i-1]);return [T.MathUtils.lerp(pts[i-1][0],pts[i][0],t),T.MathUtils.lerp(pts[i-1][1],pts[i][1],t)];}
 function pose(d){const at=point(d),before=point(d-.15),after=point(d+.15);return {e:at[0],s:at[1],yaw:Math.atan2(-(after[0]-before[0]),-(after[1]-before[1]))};}
 return {pts,length,pose};
}
function softContactTexture(){const N=32,a=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot((x+.5)/N*2-1,(y+.5)/N*2-1),i=4*(y*N+x);a[i]=a[i+1]=a[i+2]=0;a[i+3]=Math.round(155*Math.pow(Math.max(0,1-r),1.5));}const t=new T.DataTexture(a,N,N,T.RGBAFormat);t.needsUpdate=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;return t;}
function skinnedBounds(group){group.updateMatrixWorld(true);const b=new T.Box3();group.traverse(o=>{if(o.isSkinnedMesh&&o.visible){o.skeleton.update();o.computeBoundingBox();b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}else if(o.isMesh&&o.visible){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return b;}
function sampleContact(asset,clip){const mixer=new T.AnimationMixer(asset.scene),act=mixer.clipAction(clip);act.play();const n=clip.name==='Walk'?32:15,curve=[];let min=Infinity,max=-Infinity;for(let i=0;i<n;i++){mixer.setTime((i+.001)/n*clip.duration);const b=skinnedBounds(asset.scene);if(!Number.isFinite(b.min.y))throw Error('Missing skinned foot geometry');curve.push(b.min.y);min=Math.min(min,b.min.y);max=Math.max(max,b.max.y);}act.stop();mixer.uncacheRoot(asset.scene);return {curve,min,max,height:max-min};}
function sampledFloor(curve,t,d){let x=((t%d)+d)%d/d*curve.length,i=Math.floor(x);return T.MathUtils.lerp(curve[i%curve.length],curve[(i+1)%curve.length],x-i);}
// Only the separately authored garment primitive is re-tinted, never the
// skin/hair. Upper-cloth albedo receives a muted hue at preserved luminance;
// source fabric folds, normal/roughness maps and trousers remain intact.
function varyUpperCloth(model,index){
 const palettes={4:0x9b9f8c,6:0x8097aa,8:0xb7a58d,10:0x7897ad,13:0x8caa9b,15:0xc2aa92,19:0x7d8c99,20:0x9b8ca3};const color=palettes[index];if(color===undefined)return false;
 const node=model.getObjectByName('Outfit_original');if(!node)return false;const tint=new T.Color(color);node.traverse(o=>{if(!o.isSkinnedMesh||!o.material.isMeshStandardMaterial)return;const m=o.material.clone();o.material=m;m.onBeforeCompile=shader=>{shader.uniforms.v11ClothTint={value:tint};shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying float v11RestY;').replace('#include <begin_vertex>','#include <begin_vertex>\nv11RestY=position.y;');shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float v11RestY;uniform vec3 v11ClothTint;').replace('#include <color_fragment>',`#include <color_fragment>
   vec3 q=vec3(.2126,.7152,.0722);float l=dot(diffuseColor.rgb,q);vec3 c=clamp(v11ClothTint/max(dot(v11ClothTint,q),.12),0.,2.);float w=smoothstep(.92,1.10,v11RestY);diffuseColor.rgb=mix(diffuseColor.rgb,clamp(l*c,0.,1.),.87*w);`);};m.customProgramCacheKey=()=> 'heritage-v11-upper-clothing-color-v1';});return true;
}
// All characters are anonymous synthetic Microsoft Rocketbox assets, commercial
// redistribution permitted by the included MIT notice; no real visitor identity.
export async function addHeritagePeopleV11(scene,plan,{enabled=false,path='./heritage-v11-assets'}={}){
 const group=new T.Group();group.name='source-inspired anonymous pedestrians V11 (optional)';scene.add(group);if(!enabled)return {group,update(){},audit(){return{enabled:false}},snapshot(){return[]}};
 const loader=new GLTFLoader(),assets=await Promise.all(MODELS.map(name=>loader.loadAsync(path+'/'+name+'.glb')));const templates=[];
 for(let i=0;i<assets.length;i++){
  const a=assets[i];const metadata=a.parser.json.asset.extras.rootMotion;const clips=Object.fromEntries(a.animations.map(c=>[c.name,c]));const curves={};
  for(const name of ['Walk','Idle','Talk']){if(!clips[name])throw Error('missing native motion '+name);curves[name]=sampleContact(a,clips[name]);}
  const rest=skinnedBounds(a.scene),height=rest.max.y-rest.min.y;if(!(height>1.45&&height<1.98))throw Error('non-metric human body '+height);
  a.scene.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;const m=o.material;if(m.isMeshStandardMaterial){m.roughness=Math.max(.32,m.roughness);m.metalness=0;if(o.name==='Hair'){m.alphaTest=.42;m.transparent=false;m.depthWrite=true;}}}});
  templates.push({asset:a,clips,curves,height,sourceSpeed:metadata.Walk.sourceSpeedMps,meshCount:a.parser.json.meshes.length});
 }
 const loops=[makePedestrianLoop(plan,-128,-72),makePedestrianLoop(plan,-23,25)],actors=[],speed=1.12,contact=new T.MeshBasicMaterial({map:softContactTexture(),transparent:true,opacity:.56,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 function add(type,clipName,loopIndex,offset,e,s,yaw,variation,phase){const t=templates[type],root=new T.Group(),model=clone(t.asset.scene),scale=variation;const variedClothing=varyUpperCloth(model,actors.length);model.scale.setScalar(scale);root.add(model);group.add(root);const mixer=new T.AnimationMixer(model),clip=t.clips[clipName],action=mixer.clipAction(clip);action.play();const shadow=new T.Mesh(new T.PlaneGeometry(.82,.67),contact);shadow.rotation.x=-Math.PI/2;shadow.position.y=.019;root.add(shadow);actors.push({root,model,mixer,clip,clipName,loopIndex,offset,e,s,yaw,scale,phase,sourceSpeed:t.sourceSpeed,curve:t.curves[clipName].curve,template:t,type,variedClothing});}
 // Small observed-plausible activity: commuters and visitors on opposite loops;
 // stationary conversation pairs near plant edge or rail viewpoint, unobtrusive.
 for(let li=0;li<2;li++)for(let i=0;i<6;i++)add((i+li*2)%4,'Walk',li,loops[li].length*(i+.22)/6,0,0,0,[.98,1.02,1.00,.97,1.03,.96][i],(i*.41+li*.13));
 const stationary=[[-129.8,1.35,2.1],[-128.45,1.40,-1.2],[-95,1.35,1.6],[-8,1.2,2.2],[-6.7,1.28,-1.1],[9,1.25,2.2],[10.45,1.30,-1.0],[19,1.15,1.45]];
 for(let i=0;i<stationary.length;i++){let [s,d,yaw]=stationary[i];add((i+1)%4,i%2?'Talk':'Idle',-1,0,plan.bounds(s).lo+d,s,yaw,i%2?1.01:.98,i*.73);}
 // Two river spectators remain away from both the measured rail and guide path.
 for(let i=0;i<2;i++){let s=[-124,8.25][i];add((i+2)%4,'Idle',-1,0,plan.east(s)-1.22,s,-Math.PI/2,.99,i*2.7);}
 function update(t=0){for(const a of actors){let p=a.loopIndex>=0?loops[a.loopIndex].pose(a.offset+speed*t):a;const rate=a.loopIndex>=0?speed/(a.sourceSpeed*a.scale):1;const time=a.phase+t*rate;a.mixer.setTime(time);const foot=sampledFloor(a.curve,time,a.clip.duration);a.root.position.copy(worldEN(p.e,p.s,0));a.root.rotation.y=p.yaw;a.model.position.y=-foot*a.scale+.006;a.root.updateMatrixWorld(true);a.current={e:p.e,s:p.s,yaw:p.yaw,footCorrectionM:a.model.position.y,clipTime:((time%a.clip.duration)+a.clip.duration)%a.clip.duration};}}
 function snapshot(){return actors.map((a,i)=>{const b=skinnedBounds(a.model);return {i,type:a.type,clip:a.clipName,...a.current,scale:a.scale,sourceSpeedMps:a.sourceSpeed,actualSkinnedFootY:b.min.y,actualSkinnedHeightM:b.max.y-b.min.y,headQuaternion:a.model.getObjectByName('mixamorigHead')?.quaternion.toArray()||a.model.getObjectByName('mixamorig:Head')?.quaternion.toArray()};});}
 function audit(nativeGroundAt=null){let minMargin=Infinity,minGuide=Infinity,maxFloor=0,samples=0,minCrossingGap=Infinity;const points=[...loops.flatMap(l=>l.pts),...actors.filter(a=>a.loopIndex<0).map(a=>[a.e,a.s])];for(const [e,s] of points){const m=plan.clearance(e,s);if(!m.valid)throw Error('pedestrian outside modeled plaza '+[e,s]);minMargin=Math.min(minMargin,m.marginM);minGuide=Math.min(minGuide,Math.abs(e-plan.center(s)[0]));if(nativeGroundAt){const y=nativeGroundAt(e,s);if(!Number.isFinite(y))throw Error('pedestrian missing native floor');maxFloor=Math.max(maxFloor,Math.abs(y));if(Math.abs(y)>.04)throw Error('pedestrian not on upper floor');}minCrossingGap=Math.min(minCrossingGap,Math.abs(s+132.59435)-2.1-.45);samples++;}if(minCrossingGap<.20)throw Error('pedestrian crosses Nanjing arrival corridor');if(minGuide<1.4||minMargin<.40)throw Error('pedestrian lane conflicts with guide or rail');const maxContact=Math.max(...templates.flatMap(x=>Object.values(x.curves).map(y=>Math.max(...y.curve)-Math.min(...y.curve))));return {enabled:true,actors:actors.length,walkers:actors.filter(a=>a.loopIndex>=0).length,stationary:actors.filter(a=>a.loopIndex<0).length,sourceModels:templates.length,clothingVariants:actors.filter(a=>a.variedClothing).length,minCrossingGapM:minCrossingGap,actualClips:templates.map(t=>Object.keys(t.clips)),sourceSpeeds:templates.map(t=>t.sourceSpeed),heights:templates.map(t=>t.height),loopSizes:loops.map(l=>l.length),minimumSameLoopSpacingM:Math.min(...loops.map(l=>l.length/6)),pathSamples:samples,minModeledBoundaryMarginM:minMargin,minGuideDistanceM:minGuide,maxNativeFloorOffsetM:maxFloor,maxSampledFootCorrectionRangeM:maxContact,triangles:actors.reduce((n,a)=>n+a.template.asset.parser.json.meshes.reduce((z,m)=>z+m.primitives.reduce((k,p)=>k+a.template.asset.parser.json.accessors[p.indices].count/3,0),0),0),limits:'Anonymous licensed synthetic crowd; source-informed social behavior, not identities or measured pedestrian tracks. No user-body dynamic collision; guide center kept clear. Floor contact from sampled actual skinned bounds.'};}
 update(0);audit();return {group,update,audit,snapshot};
}
