import * as T from 'three';
import {nativePins,createV74Loader,fetchPinnedNative,nativeMotion,posedBounds} from './heritage-people-v74-native.js';
// Source pose only. No subject metadata, no identification or skeletal animation.
const scanPins={
 a:{path:'v87-hsrd-static-assets/stationary_a.glb',bytes:21583652,sha256:'ad42ac5e0c13a85560e4d9cde3897ce53375f81c05f0c4b711671004ec9d6672'},
 b:{path:'v87-hsrd-static-assets/stationary_b.glb',bytes:26589320,sha256:'69c81f38858cbd045057579a9114145879ca8dd5ed8a1d796b0051d17bacdcd6'}
};
const baseline={a:'Female_Adult_09',b:'Male_Adult_04'};
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(960,640);renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,960/640,.05,160);
scene.background=new T.Color(0x85898a);
const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0x777572,roughness:.83,metalness:0}));
ground.rotation.x=-Math.PI*.5;ground.receiveShadow=true;scene.add(ground);
const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight();
sun.position.set(-5.4,8.5,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:25});sun.shadow.normalBias=.008;sun.shadow.bias=-.00015;scene.add(sun,hemi);
const fill=new T.DirectionalLight();fill.position.set(6,3,-4);scene.add(fill);
function light(mood){
 if(mood==='day'){scene.background.set(0xa6b3bd);hemi.color.set(0xc8dfff);hemi.groundColor.set(0x77716b);hemi.intensity=2.05;sun.color.set(0xffe6c6);sun.intensity=2.65;fill.color.set(0xc3deff);fill.intensity=.18;renderer.toneMappingExposure=1;}
 else if(mood==='dusk'){scene.background.set(0x434d67);hemi.color.set(0x9ab8e9);hemi.groundColor.set(0x5c514e);hemi.intensity=.88;sun.color.set(0xffcc9b);sun.intensity=1.2;fill.color.set(0x91afff);fill.intensity=.45;renderer.toneMappingExposure=1.08;}
 else throw Error('Unknown mood');
}
const loader=createV74Loader(),cache=new Map();
async function load(id,source){
 const key=id+source;if(cache.has(key))return cache.get(key);
 const promise=(async()=>{
 const gender=id==='a'?'female':'male';
 const asset=await fetchPinnedNative(source==='scan'?scanPins[id]:nativePins.models[baseline[id]],loader);
 const pack=source==='baseline'?await fetchPinnedNative(nativePins.animations[gender],loader):null;
 asset.scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
 const holder=new T.Group();holder.add(asset.scene);holder.visible=false;scene.add(holder);
 return {holder,asset,gender,pack,mixer:source==='baseline'?new T.AnimationMixer(asset.scene):null};
 })();cache.set(key,promise);return promise;
}
let active=[];
function staticBounds(model){model.updateMatrixWorld(true);return new T.Box3().setFromObject(model,true);}
async function render({id='a',source='scan',mood='day',phase=.001,distance=3,angle=0,scanYaw=0}={}){
 if(!scanPins[id]||!['scan','baseline'].includes(source)||!(distance>=2&&distance<=30)||!(phase>=0&&phase<1)||!Number.isFinite(scanYaw))throw Error('Bad review parameters');
 const m=await load(id,source);
 for(const item of active)item.holder.visible=false;active=[m];m.holder.visible=true;m.holder.position.set(0,0,0);
 m.holder.rotation.y=source==='scan'?T.MathUtils.degToRad(scanYaw):0;m.holder.updateMatrixWorld(true);
 let clip='stationary captured source pose';
 if(source==='baseline'){
  m.mixer.stopAllAction();const motion=nativeMotion(m.asset,m.pack,'listen',m.gender);
  m.mixer.clipAction(motion.clip).reset().play();m.mixer.setTime(motion.clip.duration*phase);clip=motion.clip.name;
 }
 const bbox=source==='scan'?staticBounds:posedBounds,raw=bbox(m.asset.scene);
 m.holder.position.y=.003-raw.min.y;m.holder.updateMatrixWorld(true);const b=bbox(m.asset.scene);
 light(mood);const radians=T.MathUtils.degToRad(angle);
 camera.position.set(distance*Math.sin(radians),1.65,distance*Math.cos(radians));camera.lookAt(0,1.10,0);camera.updateMatrixWorld(true);
 document.querySelector('#status').hidden=true;renderer.render(scene,camera);renderer.render(scene,camera);
 const audit={id,source,mood,phase,distance,angle,scanYaw,clip,rawFloor:raw.min.y,contactCorrection:m.holder.position.y,groundResidual:b.min.y-.003,bounds:[b.min.toArray(),b.max.toArray()],height:b.max.y-b.min.y,cameraEye:camera.position.y,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
 if(Math.abs(audit.groundResidual)>.001)throw Error('Pose ground failed');
 return audit;
}
window.humanV87StaticReview={render,version:'v87-static-source-quality'};
document.querySelector('#status').textContent='Ready (invoke humanV87StaticReview.render())';
