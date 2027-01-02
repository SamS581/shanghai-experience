import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {spawnSync} from 'node:child_process';import {checkPoseSurface,createMotionCorrespondence,checkMotionCorrespondence} from './v64-surface-proof.mjs';import {posedSource,rasterPair} from './v64-software-raster.mjs';import {geometrySourceDigest,sha256} from '../heritage-people-v64-index-runtime.js';import {sampleNativePoseDeltas,makeNativeIndexLOD} from '../heritage-people-v64-native-lod.js';
import {peopleV61Layout,models} from '../heritage-people-v61-layout.mjs';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';
import pins from '../heritage-v19-source-pins.json' with {type:'json'};
import source from '../reference/nanjing-east-approach-v1.json' with {type:'json'};
import {toWorld} from '../bund-frame.js';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
function noImages(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,alphaMode:m.alphaMode,alphaCutoff:m.alphaCutoff,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}



const [assets,outDir,only]=process.argv.slice(2),reports=[],pack={schema:'v64-native-source-index-lod-v1',source:'Exact original V18/V19 Rocketbox source GLBs, index-only private review candidate',models:[]};fs.mkdirSync(outDir,{recursive:true});
const tiers=[
 {name:'A',targetFraction:.30,absoluteErrorM:.010,uvWeight:.50,normalWeight:.06,poseWeight:.90,skinWeight:.055},
 {name:'B',targetFraction:.45,absoluteErrorM:.0075,uvWeight:.65,normalWeight:.08,poseWeight:1,skinWeight:.065},
 {name:'C',targetFraction:.60,absoluteErrorM:.005,uvWeight:.80,normalWeight:.10,poseWeight:1.10,skinWeight:.080},
 {name:'D',targetFraction:.78,absoluteErrorM:.0035,uvWeight:.90,normalWeight:.12,poseWeight:1.20,skinWeight:.090}
];
const rasterGates={silhouetteDifference:.060,maxSilhouettePx:1.06,materialMismatch:.055,RGBMean:6,RGBp95:26,UVp95:.026,UVp99:.085,depthP95M:.034,depthP99M:.10,depthStrong:.030};
const surfaceGates={forwardMax:.035,forwardP95:.012,forwardP99:.025,reverseMax:.035,reverseP95:.012,reverseP99:.025};
const motionGates={absoluteMax:.045,absoluteP95:.014,absoluteP99:.028,motionMax:.036,motionP95:.009,motionP99:.020,restWeightP95:.55,restWeightP99:1.10,restMatchP95:.015};
const development={phases:[.113,.31,.448,.62,.885],yaws:[0,45,90,135,180,225,270,315],pitch:[-6,0,6],surface:[.113,.448,.885]};
const heldout={phases:[.207,.367,.687,.973],yaws:[15,60,105,150,195,240,285,330],pitch:[-10,3,10],surface:[.207,.367,.687,.973]};
for(const name of models.filter(n=>!only||only.split(',').includes(n))){
 const file=path.resolve(assets,name+'.glb'),b=fs.readFileSync(file),sha=crypto.createHash('sha256').update(b).digest('hex');assert.equal(sha,pins.webp[name].sha256);assert.equal(b.length,pins.webp[name].bytes);
 const asset=await new GLTFLoader().parseAsync(noImages(file),''),clip=asset.animations.find(c=>c.name==='Walk'),records=sampleNativePoseDeltas(asset,clip),attempts=[];
 const temp=path.join('/tmp','v64-'+name+'-tex.bin'),ex=spawnSync('python',['scripts/v64-extract-materials.py',file,temp],{encoding:'utf8'});assert.equal(ex.status,0,ex.stderr);const data=fs.readFileSync(temp),meta=JSON.parse(ex.stdout),mats=new Map(meta.map(m=>[m.name,{...m,data}]));fs.unlinkSync(temp);
 for(const r of records){r.base=r.mesh.geometry.index.array;r.tex=mats.get(r.mesh.material.name);assert(r.tex);r.alpha=r.mesh.name==='Hair'?.42:r.tex.alphaMode==='MASK'?r.tex.alphaCutoff:0;r.sourceGeometrySHA256=await geometrySourceDigest(r.mesh.geometry);}
 const original=records.reduce((n,r)=>n+r.base.length/3,0);
 async function candidate(tier){
  const lods=[];
  for(const r of records){try{const L=await makeNativeIndexLOD(r,tier);r.lod=L.index;lods.push({name:r.mesh.name,material:r.mesh.material.name,...L,index:undefined});}catch(e){r.lod=r.base;lods.push({name:r.mesh.name,material:r.mesh.material.name,reason:e.message,originalTriangles:r.base.length/3,lodTriangles:r.base.length/3});}
   if(r.alpha>0||r.tex.alphaMode==='BLEND')assert.equal(r.lod,r.base,'alpha geometry unexpectedly simplified');assert(await geometrySourceDigest(r.mesh.geometry)===r.sourceGeometrySHA256,'source vertex or index changed');}
  const reduced=records.reduce((n,r)=>n+r.lod.length/3,0);return {lods,reduced,reduction:1-reduced/original};
 }
 function review(schedule){
  const mixer=new T.AnimationMixer(asset.scene);mixer.clipAction(clip).play();
  const views=[],fails=[],summary={},surface=[],motion=[];let correspondence=null,soleMax=0;
  function gate(metrics,threshold,ctx,arr){for(const [k,g] of Object.entries(threshold)){summary[k]=Math.max(summary[k]??0,metrics[k]);if(metrics[k]>g)fails.push({...ctx,k,v:metrics[k],limit:g});}}
  try{for(const phase of schedule.phases){mixer.setTime(phase*clip.duration);asset.scene.updateMatrixWorld(true);const poses=posedSource(records);
   let loA=Infinity,loB=Infinity;for(const r of poses.src){for(const i of r.base)loA=Math.min(loA,r.xyz[i*3+1]);for(const i of r.lod)loB=Math.min(loB,r.xyz[i*3+1]);}
   const sole=loB-loA;soleMax=Math.max(soleMax,Math.abs(sole));if(Math.abs(sole)>.008)fails.push({phase,k:'sole',v:sole,limit:.008});
   if(schedule.surface.includes(phase)){const s=checkPoseSurface(poses);surface.push({phase,...s});gate(s,surfaceGates,{phase,stage:'surface'});}
   if(!correspondence)correspondence=createMotionCorrespondence(poses);else{const s=checkMotionCorrespondence(poses,correspondence);motion.push({phase,...s});gate(s,motionGates,{phase,stage:'fixedCorrespondenceMotion'});}
   for(const yaw of schedule.yaws)for(const pitch of schedule.pitch){const v=rasterPair(poses,yaw,pitch,52);const p={phase,yaw,pitch,...v};views.push(p);summary.stableUVFractionMin=Math.min(summary.stableUVFractionMin??1,v.stableUVFraction);if(v.stableUVFraction<.80)fails.push({phase,yaw,pitch,k:'stableUVFraction',v:v.stableUVFraction,limit:.80});gate(v,rasterGates,{phase,yaw,pitch,stage:'raster'});}
  }}finally{mixer.stopAllAction();mixer.uncacheRoot(asset.scene);}
  return {passed:!fails.length,viewCount:views.length,surface,motion,summary,soleMax,failCount:fails.length,failExamples:fails.slice(0,30),views};
 }
 let selected=null,validation=null,finalReview=null;
 for(const tier of tiers){const c=await candidate(tier);if(c.reduction<.12){attempts.push({tier,...c,reason:'less than 12% triangle saving'});break;}
  const dev=review(development),rec={tier,...c,development:dev};attempts.push(rec);console.log(JSON.stringify({name,tier:tier.name,reduction:c.reduction,passed:dev.passed,fails:dev.failCount,summary:dev.summary,examples:dev.failExamples.slice(0,3)}));if(dev.passed){selected=c;validation=tier;finalReview=review(heldout);console.log(JSON.stringify({name,heldout:true,tier:tier.name,passed:finalReview.passed,fails:finalReview.failCount,summary:finalReview.summary,examples:finalReview.failExamples.slice(0,3)}));break;}
 }
 if(!selected||!finalReview?.passed){for(const r of records)r.lod=r.base;selected=null;validation=null;}
 const acceptedMeshes=[];for(const r of records){if(r.lod.length>=r.base.length)continue;const bytes=new Uint8Array(r.lod.buffer,r.lod.byteOffset,r.lod.byteLength);acceptedMeshes.push({mesh:r.mesh.name,material:r.mesh.material.name,sourceGeometrySHA256:r.sourceGeometrySHA256,originalIndexCount:r.base.length,indexType:r.lod.constructor.name,indexBytes:bytes.byteLength,indexSHA256:await sha256(bytes),indexBase64:Buffer.from(bytes).toString('base64')});}
 const result=records.reduce((n,r)=>n+r.lod.length/3,0);
 const rec={name,sha,original,result,reduction:1-result/original,selectedTier:validation?.name??'native',attempts,heldout:finalReview,acceptedMeshes:acceptedMeshes.map(({indexBase64,...a})=>a)};reports.push(rec);pack.models.push({name,sourceSHA256:sha,originalTriangles:original,lodTriangles:result,selectedTier:rec.selectedTier,meshes:acceptedMeshes});console.log(JSON.stringify({modelComplete:name,result,original,selectedTier:rec.selectedTier}));for(const r of records){r.mesh.geometry.dispose();r.mesh.material.dispose();r.mesh.skeleton.dispose();}
 fs.writeFileSync(path.join(outDir,'far-v64-indices.json'),JSON.stringify(pack));fs.writeFileSync(path.join(outDir,'native-lod-full-proof.json'),JSON.stringify({rasterGates,surfaceGates,motionGates,development,heldout,tiers,reports,limits:'Diagnostic CPU texture/alpha/geometry raster at 52px body height, source WebP downsampled to 256x256 for approximate mip. Actual WebGL PBR, reflected framebuffer, observed animation and hardware performance unverified. Selection based exclusively on development, failed independent heldout falls back to native; no reselect using heldout.'},null,2));
}
