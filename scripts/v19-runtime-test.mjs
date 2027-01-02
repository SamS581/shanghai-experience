// Runtime native CPU test: actual verified model bytes, image decoding stripped
// ONLY in ephemeral GLTFLoader parse. No browser, real shaders or GPU assertions.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {addHeritagePeopleV19} from '../heritage-people-v19.js';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
globalThis.location=new URL('http://127.0.0.1:8080/');
let events=new EventTarget();globalThis.addEventListener=events.addEventListener.bind(events);globalThis.removeEventListener=events.removeEventListener.bind(events);
const [root,assets,out]=process.argv.slice(2),D=(await import(pathToFileURL(path.resolve(root,'nanjing-approach-v40.js')))).makeNanjingDomainV40(),{toWorld}=await import(pathToFileURL(path.resolve(root,'bund-frame.js')));
const floorY=-.1119999960064888; // independently verified actual native V47 constant paver
let requests=0,parses=0,corrupt=false;
globalThis.fetch=async (url,{signal}={})=>{assert.equal(new URL(url).origin,location.origin);assert(!signal?.aborted);requests++;
 const file=path.resolve(assets,new URL(url).pathname.split('/').pop());let b=fs.readFileSync(file);
 if(corrupt){b=Buffer.from(b);b[b.length-1]^=1;}
 return new Response(b,{status:200});};
function noImages(bytes){const b=Buffer.from(bytes),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}

const original=GLTFLoader.prototype.parseAsync;
GLTFLoader.prototype.parseAsync=function(data,base){parses++;return original.call(this,noImages(data),base);}
const scene=new T.Scene();let c=await addHeritagePeopleV19(scene,D,{enabled:false});assert.equal(requests,0);assert.equal(scene.children.length,0);assert.equal(c.audit().enabled,false);
c=await addHeritagePeopleV19(scene,D,{enabled:true,groundAt:()=>floorY,toWorld});
const audit=c.audit();assert.equal(requests,12);assert.equal(parses,12);assert(audit.valid);assert.equal(audit.verifiedAssets.length,12);assert.equal(audit.sourceModels,12);assert.equal(audit.sourceSkinnedDraws,39);
const L=peopleV19Layout(D);let soleMin=Infinity,soleMax=-Infinity,maxTravelDelta=0,maxPoseDelta=0;
for(const t of [0,.37,1,2.4,7.3,96.7,240,600,1200,0]){
 c.update(t);const q=c.snapshot();assert.equal(q.length,12);assert(q.every(x=>x.visible));
 for(const b of q){const a=L.actors.find(x=>x.id===b.id),p=L.pose(a,t);
  maxTravelDelta=Math.max(maxTravelDelta,Math.abs(b.travelDistanceM-L.travel(a,t)));
  maxPoseDelta=Math.max(maxPoseDelta,Math.hypot(b.e-p.e,b.s-p.s));
  soleMin=Math.min(soleMin,b.actualFootY-floorY);soleMax=Math.max(soleMax,b.actualFootY-floorY);
  assert(Math.abs(b.actualFootY-floorY-.006)<.018);
 }
}
assert(maxTravelDelta<1e-8&&maxPoseDelta<1e-8);
c.setVisible(false);c.update(3);assert.equal(c.group.visible,false);assert.equal(c.audit().visibleActors,0);
c.setVisible(true);c.update(3);assert(c.group.visible);assert.equal(c.audit().visibleActors,12);
function pagehide(persisted){const e=new Event('pagehide');Object.defineProperty(e,'persisted',{value:persisted});events.dispatchEvent(e);}
pagehide(true);assert(!c.audit().closed);assert.equal(scene.children.length,1);
const borrowed=new T.Texture();let borrowedDispose=0;borrowed.addEventListener('dispose',()=>borrowedDispose++);c.setSharedModeEnvironment(borrowed);pagehide(false);assert(c.audit().closed);assert.equal(scene.children.length,0);assert.equal(borrowedDispose,0);assert.equal(c.snapshot().length,0);
const before=parses;corrupt=true;let rejection='';try{await addHeritagePeopleV19(scene,D,{enabled:true,groundAt:()=>floorY,toWorld});}catch(e){rejection=String(e);}assert(rejection.includes('hash mismatch'));assert.equal(parses,before);assert.equal(scene.children.length,0);
const report={nativeRuntimeVerifiedModels:12,requests,parses,disabledRequests:0,sourceSkinnedDraws:audit.sourceSkinnedDraws,sourceTriangles:audit.sourceTriangles,actualSelectedPoseProofSamples:120,soleRangeM:[soleMin,soleMax],maxTravelDelta,maxPoseDelta,hideShowPassed:true,bfcacheRetained:true,pagehideClosed:true,borrowedEnvironmentDisposeCount:borrowedDispose,corruptRejectionBeforeParse:rejection,limits:'Actual verified WebP GLB bytes in Node, private fetch mocked and only texture/image refs stripped in ephemeral loaded parse. Actual source skeleton animation and runtime API performed; native floor scalar from independently exact V47 geometry proof. No browser codec/actual images or real GPU rendering verified.'};
fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
