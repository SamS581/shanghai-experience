import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import pins from './v74-source-pins.json' with {type:'json'};

// Source-native Rocketbox v0.3.1 shared animation tracks. Exact original
// rotations and all authored face-bone rotations are kept and bind by name.
// Only source pelvis locomotion translation is centered; preserve original
// vertical offsets around target rest height and retain target bone lengths.
export function nativeMotion(asset,pack,clipName,gender){
 const raw=pack.animations.find(c=>c.name===clipName);if(!raw)throw Error('Missing native clip '+clipName);
 const tracks=[],missing=[],rest=asset.scene.getObjectByName('Bip01_Pelvis'),srcRest=pack.scene.getObjectByName('Bip01_Pelvis');
 if(!rest?.isBone||!srcRest)throw Error('Native pelvis missing');
 let translated=0,sourceSpeed=0,travel=null;
 for(const t of raw.tracks){
  const n=t.name.slice(0,t.name.lastIndexOf('.')),bone=asset.scene.getObjectByName(n);
  if(!bone?.isBone){missing.push(t.name);continue;}
  if(t.name.endsWith('.position')){
   if(n!=='Bip01_Pelvis'||t.getValueSize()!==3)throw Error('Unexpected nonpelvis native motion translation '+t.name);
   const v=t.values.slice(),a=v.slice(0,3),zEnd=v.at(-1),slope=(zEnd-a[2])/raw.duration;
   if(clipName==='walk'||clipName==='stroll'){sourceSpeed=slope;if(!(sourceSpeed>.5&&sourceSpeed<1.6))throw Error('Source gait speed out of range');travel={times:Array.from(t.times),distance:Array.from({length:t.times.length},(_,i)=>v[i*3+2]-a[2]),duration:raw.duration};if(travel.distance.some((d,i)=>i&&d<=travel.distance[i-1]))throw Error('Nonmonotonic native gait translation');}
   else if(Math.abs(slope)>.05)throw Error('Unexpected stationary translation '+clipName);
   for(let i=0;i<v.length;i+=3){v[i]=rest.position.x;v[i+1]=rest.position.y+v[i+1]-srcRest.position.y;v[i+2]=rest.position.z;}
   tracks.push(new T.VectorKeyframeTrack(t.name,t.times,v,t.getInterpolation()));translated++;
  }else if(t.name.endsWith('.quaternion'))tracks.push(t.clone());else throw Error('Unsupported motion property '+t.name);
 }
 if(translated!==1||tracks.length<48||missing.some(n=>/Pelvis|Thigh|Calf|Foot|Toe0|Spine|UpperArm|Forearm|Hand/.test(n)))throw Error('Incomplete source gait binding '+gender+' '+missing.join(','));
 const clip=new T.AnimationClip(clipName,raw.duration,tracks);return {clip,sourceSpeed,travel,missing,tracks:tracks.length};
}
// Inverse source root translation gives distance-driven gait phase without
// estimating a uniform stride. Original source travel is monotonic for both
// pinned walk and stroll clips. Translation itself stays on the authored lane.
export function gaitDistanceAt(motion,t){const {times,distance,duration}=motion.travel,n=Math.floor(t/duration),q=t-n*duration;let i=1;while(i<times.length-1&&times[i]<q)i++;const f=(q-times[i-1])/(times[i]-times[i-1]);return n*distance.at(-1)+T.MathUtils.lerp(distance[i-1],distance[i],f);}
export function gaitTimeAt(motion,d){const {times,distance,duration}=motion.travel,l=distance.at(-1),n=Math.floor(d/l),q=d-n*l;let i=1;while(i<distance.length-1&&distance[i]<q)i++;const f=(q-distance[i-1])/(distance[i]-distance[i-1]);return n*duration+T.MathUtils.lerp(times[i-1],times[i],f);}
export function posedBounds(model){model.updateMatrixWorld(true);const box=new T.Box3();model.traverse(m=>{if(m.isSkinnedMesh){m.skeleton.update();m.computeBoundingBox();box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld));}else if(m.isMesh)throw Error('Unrigged source pedestrian geometry '+m.name);});if(box.isEmpty())throw Error('Empty native pose');return box;}
export function sourceFeet(model){
 const names=['Bip01_L_Foot','Bip01_L_Toe0','Bip01_R_Foot','Bip01_R_Toe0'];
 const bones=names.map(n=>model.getObjectByName(n));if(bones.some(o=>!o?.isBone))throw Error('Missing native foot anchors');return [[bones[0],bones[1]],[bones[2],bones[3]]];
}
export function measureContact(asset,motion,n=96){
 const model=asset.scene,clip=motion.clip,mixer=new T.AnimationMixer(model),action=mixer.clipAction(clip).play(),curve=[],radius=[];
 let minY=Infinity,maxY=-Infinity;
 for(let i=0;i<n;i++){mixer.setTime((i+.001)*clip.duration/n);const b=posedBounds(model);curve.push(b.min.y);radius.push(Math.hypot(Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),Math.max(Math.abs(b.min.z),Math.abs(b.max.z))));minY=Math.min(minY,b.min.y);maxY=Math.max(maxY,b.max.y);}
 action.stop();mixer.uncacheRoot(model);return {curve,radius:Math.max(...radius),height:maxY-minY,minY,maxY};
}
export function contactFloor(curve,t,d){const x=((t%d)+d)%d/d*curve.length,i=Math.floor(x);return T.MathUtils.lerp(curve[i%curve.length],curve[(i+1)%curve.length],x-i);}
// The release includes many facial morph channels; our four source clips
// animate bones only and every source morph weight is exactly zero. Avoid
// decoding/allocating unused neutral morph data. All BIN bytes, including
// source compressed views and textures, are retained unchanged. This is
// a parser-only derivative, not a replaced source file.
export function stripNeutralMorphDeclarations(buffer){
 if(!(buffer instanceof ArrayBuffer))throw Error('Expected native GLB buffer');const v=new DataView(buffer);
 if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength||v.getUint32(16,true)!==0x4e4f534a)throw Error('Invalid source GLB');
 const n=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
 if((j.animations??[]).some(a=>a.channels.some(c=>c.target.path==='weights')))throw Error('Source facial morph animation must not be discarded');
 let removed=0;for(const m of j.meshes??[]){if(m.weights?.some(x=>x!==0))throw Error('Nonneutral mesh morph');for(const p of m.primitives){removed+=p.targets?.length??0;delete p.targets;}delete m.weights;if(m.extras?.targetNames)delete m.extras.targetNames;}
 for(const node of j.nodes??[]){if(node.weights?.some(x=>x!==0))throw Error('Nonneutral node morph');delete node.weights;}
 if(!removed)return {buffer,removed};
 const bytes=new TextEncoder().encode(JSON.stringify(j)),pad=(4-bytes.length%4)%4,len=bytes.length+pad,tail=new Uint8Array(buffer,20+n),out=new ArrayBuffer(20+len+tail.length),a=new Uint8Array(out),d=new DataView(out);
 a.set(new Uint8Array(buffer,0,20));d.setUint32(8,out.byteLength,true);d.setUint32(12,len,true);a.set(bytes,20);a.fill(32,20+bytes.length,20+len);a.set(tail,20+len);return {buffer:out,removed};
}
export function createV74Loader(){return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);}
export async function fetchPinnedNative(pin,loader,{signal,base=globalThis.location?.href}={}){
 if(!globalThis.crypto?.subtle||!base)throw Error('Verified native crowd requires secure same-origin fetch');
 const url=new URL(pin.path,base);if(url.origin!==new URL(base).origin)throw Error('Crowd source must be same-origin');
 const r=await fetch(url,{signal,redirect:'error'});if(!r.ok)throw Error('Native crowd HTTP '+r.status);const b=await r.arrayBuffer();
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');if(b.byteLength!==pin.bytes||sha!==pin.sha256)throw Error('Native crowd pin mismatch '+pin.path);
 const q=stripNeutralMorphDeclarations(b),asset=await loader.parseAsync(q.buffer,new URL('.',url).href);asset.nativeNeutralMorphsRemoved=q.removed;return asset;
}
export const nativePins=pins;
