import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {addFarStreetLifeV61} from '../heritage-people-v61.js';import {prepareV64IndexResources,geometrySourceDigest,sha256} from '../heritage-people-v64-index-runtime.js';
import {peopleV61Layout,models} from '../heritage-people-v61-layout.mjs';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
import pins from '../heritage-v19-source-pins.json' with {type:'json'};
import source from '../reference/nanjing-east-approach-v1.json' with {type:'json'};
import {toWorld} from '../bund-frame.js';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
function noImages(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,alphaMode:m.alphaMode,alphaCutoff:m.alphaCutoff,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}


const [assets,out]=process.argv.slice(2),r=[];let max=0;
for(const name of models){const f=path.resolve(assets,name+'.glb'),b=fs.readFileSync(f),sha=crypto.createHash('sha256').update(b).digest('hex');assert.equal(sha,pins.webp[name].sha256);const asset=await new GLTFLoader().parseAsync(noImages(f),''),clip=asset.animations.find(c=>c.name==='Walk'),mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
 let radius=0,n=0;const v=new T.Vector3();for(let i=0;i<64;i++){mixer.setTime((i+.31)/64*clip.duration);asset.scene.updateMatrixWorld(true);asset.scene.traverse(m=>{if(!m.isSkinnedMesh)return;for(let j=0;j<m.geometry.attributes.position.count;j++){v.fromBufferAttribute(m.geometry.attributes.position,j);m.applyBoneTransform(j,v);v.applyMatrix4(m.matrixWorld);radius=Math.max(radius,Math.hypot(v.x,v.z)*1.04);n++;}});}max=Math.max(max,radius);r.push({name,sha,radiusM:radius,sourceScaleConservative:1.04,vertexChecks:n});}
assert(max<.85);fs.writeFileSync(out,JSON.stringify({maxRadiusM:max,declaredRadiusM:.85,models:r},null,2));console.log(JSON.stringify({maxRadiusM:max,declaredRadiusM:.85,models:r.length}));
