import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {sourceFrames,makeDaypack,checkDaypack,checkNativeSurfaceIntersections} from './v70-backpack-fit.mjs';import {prepareV64IndexResources,geometrySourceDigest,sha256} from '../heritage-people-v64-index-runtime.js';
import {peopleV61Layout,models} from '../heritage-people-v61-layout.mjs';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
import pins from '../heritage-v19-source-pins.json' with {type:'json'};
import source from '../reference/nanjing-east-approach-v1.json' with {type:'json'};
import {toWorld} from '../bund-frame.js';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
function noImages(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,alphaMode:m.alphaMode,alphaCutoff:m.alphaCutoff,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}


const [assets,outDir,only]=process.argv.slice(2),reports=[],pack={schema:'v70-native-daypack-fit-v1',geometrySource:'Original modelled generic cloth daypack; photo references observed only',models:[]};fs.mkdirSync(outDir,{recursive:true});
const choices=['andre_casual','hannah_casual_shirt','carlos_casual','mia_smart','mei_casual','noah_smart','olivia_smart','kenji_formal'];
const colors=[[.055,.073,.087],[.09,.075,.055],[.040,.054,.090],[.080,.095,.075],[.085,.057,.044],[.055,.070,.075],[.075,.061,.084],[.055,.060,.064]];
const train=Array.from({length:16},(_,i)=>(i+.1)/16),heldout=Array.from({length:24},(_,i)=>(i+.73)/24);
for(const [k,name] of choices.entries()){if(only&&!only.split(',').includes(name))continue;const file=path.resolve(assets,name+'.glb'),b=fs.readFileSync(file),sha=crypto.createHash('sha256').update(b).digest('hex');assert.equal(sha,pins.webp[name].sha256);assert.equal(b.length,pins.webp[name].bytes);
 const asset=await new GLTFLoader().parseAsync(noImages(file),''),clip=asset.animations.find(c=>c.name==='Walk'),frames=sourceFrames(asset,clip,train,heldout),size=name.includes('hannah')||name.includes('mia')||name.includes('mei')||name.includes('olivia')?0.282:0.312;
 const g=makeDaypack(frames.training,{width:size,height:size*1.35,depth:.158,color:colors[k],accent:colors[k].map(x=>x*.65)});const dev=checkDaypack(g,frames.training),hold=checkDaypack(g,frames.heldout);
 const devCross=checkNativeSurfaceIntersections(g,frames.training),holdCross=checkNativeSurfaceIntersections(g,frames.heldout);const rec={name,sha,width:size,height:size*1.35,dev,hold,devCross,holdCross,pass:holdCross.maxPerPose<=8&&hold.maxPen<=.008&&hold.penCount/Math.max(1,hold.tested)<.0008&&hold.p95ContactGap<.062&&hold.contactMiss/Math.max(1,hold.contacts+hold.contactMiss)<.22};
 console.log(JSON.stringify(rec));reports.push(rec);if(rec.pass)pack.models.push({model:name,sourceSHA256:sha,clip:'Walk',anchor:'Spine2',localFrame:frames.localFrame,positions:g.positions.map(x=>+x.toFixed(7)),colors:g.colors.map(x=>+x.toFixed(5)),indices:g.indices,proof:hold});
 fs.writeFileSync(path.join(outDir,'daypack-fit-proof.json'),JSON.stringify({train,heldout,reports},null,2));fs.writeFileSync(path.join(outDir,'daypack-v70-pack.json'),JSON.stringify(pack));
}
