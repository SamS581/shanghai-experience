import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {addFarStreetLifeV61,duplicateSuppression} from '../heritage-people-v61.js';
import {peopleV61Layout,models} from '../heritage-people-v61-layout.mjs';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
import pins from '../heritage-v19-source-pins.json' with {type:'json'};
import source from '../reference/nanjing-east-approach-v1.json' with {type:'json'};
import {toWorld} from '../bund-frame.js';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
function noImages(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}
const [assets,out]=process.argv.slice(2),templates=new Map(),records=[],sourceObjects=new Set();let sourceDisposals=0;
for(const name of models){const file=path.resolve(assets,name+'.glb'),b=fs.readFileSync(file),sha=crypto.createHash('sha256').update(b).digest('hex');assert.equal(sha,pins.webp[name].sha256);assert.equal(b.length,pins.webp[name].bytes);
 const asset=await new GLTFLoader().parseAsync(noImages(file),'');templates.set(name,asset);let skinnedDraws=0,triangles=0,sourceSkeletons=new Set();asset.scene.traverse(m=>{if(m.isSkinnedMesh){skinnedDraws++;triangles+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;sourceSkeletons.add(m.skeleton);for(const v of [m.geometry,m.material]){if(!sourceObjects.has(v)){sourceObjects.add(v);v.addEventListener('dispose',()=>sourceDisposals++);}}}});records.push({name,bytes:b.length,sha,skinnedDraws,triangles,sourceSkeletons:sourceSkeletons.size});}
const D={rows:source.rows,path:source.rows.map(r=>({e:r.center[0],s:r.center[1]})),poles:[[0,0]],allowed:()=>true};
let nearVisible=[],retire=null;const scene=new T.Scene(),far=addFarStreetLifeV61(scene,D,{sourceAsset:name=>templates.get(name),sourceVisibility:()=>nearVisible,registerDependent:f=>(retire=f,()=>retire=null),groundAt:()=>-.12999999523162842,toWorld,mappedMargin:()=>10});
assert.equal(far.audit().borrowedSourceModels,12);assert.equal(far.audit().additionalSourceFetches,0);assert.equal(far.audit().visibleContacts,12);assert.equal(far.audit().maximumAdditionalBodyDraws,records.reduce((n,r)=>n+r.skinnedDraws,0));
const L=peopleV61Layout(D),N=peopleV19Layout(D);let feetSamples=0,minFoot=Infinity,maxFoot=-Infinity,maxPositionError=0,maxAdvanceError=0,contactsSamples=0,snapshotChecks=0;
function body(root){const b=new T.Box3();root.updateMatrixWorld(true);root.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return b;}
const roots=far.group.children.filter(o=>o.isGroup),contact=far.group.children.find(o=>o.isInstancedMesh);
assert.equal(roots.length,12);assert(contact);
for(const t of [0,.101,.207,.679,1.022,5.044,31.12,57.82,180.09,300.54,725.09,1200,8.17]){far.update(t);const snaps=far.snapshot();assert.equal(snaps.length,12);assert.equal(contact.count,12);contactsSamples+=contact.count;
 for(let i=0;i<snaps.length;i++){const a=L.actors[i],s=snaps[i],p=L.pose(a,t),r=roots[i],b=body(r),e=b.min.y-s.y;minFoot=Math.min(minFoot,e);maxFoot=Math.max(maxFoot,e);maxPositionError=Math.max(maxPositionError,Math.hypot(s.e-p.e,s.s-p.s));assert(r.visible);assert(s.model===a.model,"source string mismatch");assert(Number.isFinite(e));feetSamples++;snapshotChecks++;
 const m=new T.Matrix4();contact.getMatrixAt(i,m);const q=new T.Vector3().setFromMatrixPosition(m);assert(q.distanceTo(r.position.clone().add(new T.Vector3(0,.018,0)))<.00005);
 // Source geometry and material shared by reference; skeleton instance owned.
 const sourceAsset=templates.get(a.model);const src=[],dst=[];sourceAsset.scene.traverse(o=>{if(o.isSkinnedMesh)src.push(o)});r.traverse(o=>{if(o.isSkinnedMesh)dst.push(o)});assert.equal(src.length,dst.length);for(let j=0;j<src.length;j++){assert(src[j].material===dst[j].material,"material not shared");assert(src[j].geometry===dst[j].geometry,"geometry not shared");assert(src[j].skeleton!==dst[j].skeleton,"skeleton not unique");}
 }}
assert(minFoot>-.025&&maxFoot<.04,'source planted sole range '+[minFoot,maxFoot]);assert(maxPositionError<1e-10);
const camera={position:new T.Vector3(0,1.65,0),bearing:0,elevation:0,verticalFOV:51,aspect:1.777};
let suppressionChecks=0;for(const [near,farAngle,prior,expected] of [
 [{visible:true,position:new T.Vector3(0,0,10)},3,false,true],
 [{visible:false,position:new T.Vector3(0,0,10)},3,false,false],
 [{visible:true,position:new T.Vector3(0,0,-10)},3,false,false],
 [{visible:true,position:new T.Vector3(0,0,10)},1.65,false,false],
 [{visible:true,position:new T.Vector3(0,0,10)},1.65,true,true],
 [{visible:true,position:new T.Vector3(0,0,10)},1.35,true,false]
]){near.height=1.7;const q={height:1.7,position:new T.Vector3(0,1.65,1.7/Math.tan(farAngle*Math.PI/180))};assert.equal(duplicateSuppression(near,q,camera,prior),expected);suppressionChecks++;}
const cameraTrials=[];for(const arc of [2,35,65,80]){const r=source.rows[Math.round(arc*2)],c={position:new T.Vector3(...toWorld(...r.center,1.52)),bearing:270,elevation:0,verticalFOV:51,aspect:1.777};nearVisible=N.actors.map(a=>{const p=N.pose(a,8.17);return {model:a.model,visible:true,position:new T.Vector3(...toWorld(p.e,p.s,0)),height:1.7};});for(const bearing of [270,90,0,180]){c.bearing=bearing;far.update(8.17,c);const snap=far.snapshot(),a=far.audit();assert.equal(a.visibleContacts,snap.filter(x=>x.visible).length);cameraTrials.push({arc,bearing,suppressed:a.sameSourceSuppressed,visible:a.visibleContacts});}}
far.setVisible(false);assert.equal(far.group.visible,false);far.update(7.5);assert.equal(far.audit().visibleContacts,0);far.setVisible(true);far.update(12);assert.equal(far.audit().visibleContacts,12);const result=far.audit();assert(retire);retire();assert.equal(far.audit().closed,true);assert.equal(sourceDisposals,0);
const report={records,proof:{feetSamples,minFootM:minFoot,maxFootM:maxFoot,maxPositionErrorM:maxPositionError,contactsSamples,snapshotChecks,suppressionChecks,cameraTrials,sourceDisposals},finalRuntime:result,limits:'All 12 exact GLB hashes verified. Diagnostic parse strips images only to check native skeletons, geometry ownership, body pose/ground, two-foot contacts and duplicate suppression. No photorealism, WebGL shader or actual hardware rendering claim.'};
fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
