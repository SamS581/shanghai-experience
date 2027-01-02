import * as T from 'three';
import {nativePins,createV74Loader,fetchPinnedNative,nativeMotion,posedBounds} from './heritage-people-v74-native.js';

const candidatePins={
 a:{path:'v86-human-native-assets/civilian_a.glb',bytes:23749408,sha256:'a252620f56c6d373fda7c814f65444d533d22cd723e9b4d48137c53d98c95024'},
 b:{path:'v86-human-native-assets/civilian_b.glb',bytes:23082128,sha256:'39b82194a9dc3224ab16cbe552e38470f0aad71c9b77dbbfc225352942f75070'}
};
const losslessPins={"a":{"path":"v86-human-native-assets/civilian_a.lossless-webp.glb","bytes":17785236,"sha256":"8d5cdaa7ec480f717e74e99d38cd3d812866f02a95800e9e83e56ac7bd51f177"},"b":{"path":"v86-human-native-assets/civilian_b.lossless-webp.glb","bytes":16871972,"sha256":"8e29b8fcc63bdcc431c2a09be5f46601b3434bb6206d4d63bb2c481883f4ef67"}};
const baseline={a:'Male_Adult_04',b:'Female_Adult_09'};
const equivalent={walk:['stroll','Relaxed walk'],brisk:['walk','Brisk walk'],stand:['listen','Stand at ease']};
const width=960,height=640;
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(width,height);renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,width/height,.05,160);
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
function sourceCentred(clip){
 const q=clip.clone(),t=q.tracks.find(t=>t.name==='Hips.position');
 if(!t||t.getValueSize()!==3)throw Error('Missing source Hips position');
 const v=t.values,d=q.duration,first=[v[0],v[2]],last=[v.at(-3),v.at(-1)];
 for(let i=0;i<t.times.length;i++){const f=t.times[i]/d;v[i*3]-=T.MathUtils.lerp(first[0],last[0],f);v[i*3+2]-=T.MathUtils.lerp(first[1],last[1],f);}
 return {clip:q,travel:[last[0]-first[0],last[1]-first[1]]};
}
const loader=createV74Loader(),cache=new Map();
async function load(id,source){
 const key=id+source;if(cache.has(key))return cache.get(key);
 const promise=(async()=>{
 const gender=id==='a'?'male':'female';
 const asset=await fetchPinnedNative(source==='candidate'?candidatePins[id]:source==='lossless'?losslessPins[id]:nativePins.models[baseline[id]],loader);
 const pack=source==='baseline'?await fetchPinnedNative(nativePins.animations[gender],loader):null;
 asset.scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});
 const holder=new T.Group();holder.add(asset.scene);holder.visible=false;scene.add(holder);
 return {holder,asset,gender,pack,mixer:new T.AnimationMixer(asset.scene)};
 })();cache.set(key,promise);return promise;
}
let active=[];
async function render({id='a',source='candidate',mood='day',pose='walk',phase=.43,distance=3,angle=0}={}){
 if((source==='lossless'&&!losslessPins[id])||!candidatePins[id]||!['candidate','baseline','lossless'].includes(source)||!equivalent[pose]||!(distance>=2&&distance<=30)||!(phase>=0&&phase<1))throw Error('Bad review parameters');
 const m=await load(id,source),selected=equivalent[pose];
 for(const item of active)item.holder.visible=false;active=[m];
 m.holder.visible=true;m.holder.position.set(0,0,0);m.holder.updateMatrixWorld(true);
 m.mixer.stopAllAction();
 const motion=source==='baseline'?nativeMotion(m.asset,m.pack,selected[0],m.gender):sourceCentred(m.asset.animations.find(a=>a.name===selected[1]));
 m.mixer.clipAction(motion.clip).reset().play();m.mixer.setTime(motion.clip.duration*phase);
 const raw=posedBounds(m.asset.scene);m.holder.position.y=.003-raw.min.y;m.holder.updateMatrixWorld(true);
 const b=posedBounds(m.asset.scene);
 light(mood);
 const radians=T.MathUtils.degToRad(angle);
 camera.position.set(distance*Math.sin(radians),1.65,distance*Math.cos(radians));
 camera.lookAt(0,1.10,0);camera.updateMatrixWorld(true);
 document.querySelector('#status').hidden=true;
 renderer.render(scene,camera);renderer.render(scene,camera);
 const audit={id,source,mood,pose,phase,distance,angle,clip:motion.clip.name,duration:motion.clip.duration,sourceTravel:motion.travel??motion.sourceSpeed,rawFloor:raw.min.y,contactCorrection:m.holder.position.y,groundResidual:b.min.y-.003,bounds:[b.min.toArray(),b.max.toArray()],height:b.max.y-b.min.y,cameraEye:camera.position.y,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
 if(!Number.isFinite(audit.groundResidual)||Math.abs(audit.groundResidual)>.001)throw Error('Pose ground failed');
 return audit;
}
async function release(id){
 const found=[...cache.entries()].filter(([key])=>key.startsWith(id));
 for(const [key,promise] of found){
  const m=await promise;cache.delete(key);m.holder.removeFromParent();active=active.filter(x=>x!==m);
  m.mixer.stopAllAction();m.mixer.uncacheRoot(m.asset.scene);
  const geometries=new Set(),materials=new Set(),textures=new Set(),skeletons=new Set();
  for(const root of [m.asset.scene,m.pack?.scene].filter(Boolean))root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.skeleton)skeletons.add(o.skeleton);for(const mat of [o.material].flat())if(mat)materials.add(mat);});
  for(const mat of materials){for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);mat.dispose();}
  for(const g of geometries)g.dispose();for(const sk of skeletons)sk.dispose();
  for(const t of textures)t.dispose();renderer.renderLists.dispose();
 }
 return {id,released:found.length,texturesRemaining:renderer.info.memory.textures};
}
window.humanV86Review={render,release,version:'v86-isolated-source-quality'};
document.querySelector('#status').textContent='Ready (invoke humanV86Review.render())';
