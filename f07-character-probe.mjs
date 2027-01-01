import fs from 'node:fs/promises';import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.self=globalThis;
export const models=['mei_casual','kenji_formal','emma_casual','ethan_casual'];
export function stripImagesGLB(b){
 const n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const binary=b.subarray(20+n);
 delete j.images;delete j.textures;delete j.samplers;for(let m of j.materials||[]){delete m.normalTexture;delete m.occlusionTexture;delete m.emissiveTexture;if(m.pbrMetallicRoughness){delete m.pbrMetallicRoughness.baseColorTexture;delete m.pbrMetallicRoughness.metallicRoughnessTexture;}delete m.extensions;}delete j.extensionsUsed;delete j.extensionsRequired;
 let js=Buffer.from(JSON.stringify(j)),pad=(4-js.length%4)%4,buf=Buffer.alloc(20+js.length+pad+binary.length);b.copy(buf,0,0,12);buf.writeUInt32LE(buf.length,8);buf.writeUInt32LE(js.length+pad,12);buf.writeUInt32LE(0x4e4f534a,16);js.copy(buf,20);buf.fill(0x20,20+js.length,20+js.length+pad);binary.copy(buf,20+js.length+pad);return buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)
}
export function skinnedBounds(group){
 group.updateMatrixWorld(true);const box=new T.Box3();
 group.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}else if(o.isMesh){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});
 return box;
}
export async function cpuLoad(name){let b=await fs.readFile('heritage-v11-assets/'+name+'.glb');return new GLTFLoader().parseAsync(stripImagesGLB(b),'')}
export function samples(asset,clip,steps=32){const mixer=new T.AnimationMixer(asset.scene),a=mixer.clipAction(clip);a.play();let samples=[];for(let i=0;i<steps;i++){
 mixer.setTime((i+.001)*clip.duration/steps);let b=skinnedBounds(asset.scene);samples.push({t:(i+.001)*clip.duration/steps,min:b.min.toArray(),max:b.max.toArray()});
 }a.stop();mixer.uncacheRoot(asset.scene);return samples}
if(process.argv[1]?.endsWith('f07-character-probe.mjs')){
 let out={};for(let n of models){let asset=await cpuLoad(n);asset.scene.updateMatrixWorld(true);let toe=asset.scene.getObjectByName('mixamorig:LeftToeBase')??asset.scene.getObjectByName('mixamorigLeftToeBase'),foot=asset.scene.getObjectByName('mixamorig:LeftFoot')??asset.scene.getObjectByName('mixamorigLeftFoot');let f=toe?.getWorldPosition(new T.Vector3()).sub(foot.getWorldPosition(new T.Vector3())).toArray();out[n]={toeForward:f,clips:{}};for(let a of asset.animations.filter(x=>['Idle','Talk'].includes(x.name))){let s=samples(asset,a,32),min=[0,1,2].map(i=>Math.min(...s.map(x=>x.min[i]))),max=[0,1,2].map(i=>Math.max(...s.map(x=>x.max[i])));out[n].clips[a.name]={duration:a.duration,min,max,width:max[0]-min[0],height:max[1]-min[1],depth:max[2]-min[2],footRange:Math.max(...s.map(x=>x.min[1]))-min[1],samples:s};}}
 await fs.writeFile('f07-character-bounds.json',JSON.stringify(out,null,2));for(let [n,v] of Object.entries(out))console.log(n,v.toeForward,Object.fromEntries(Object.entries(v.clips).map(([k,a])=>[k,{width:a.width,height:a.height,depth:a.depth,min:a.min,max:a.max,footRange:a.footRange}])));
}
