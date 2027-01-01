// CPU exact proxy/original geometry parity and post-remediation adapter checks.
// Root checkout is read-only input. No browser, no root file modifications.
import assert from 'node:assert/strict';import fs from 'node:fs/promises';import crypto from 'node:crypto';import path from 'node:path';import {pathToFileURL} from 'node:url';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {bundFrame as b} from '../bund-frame.js';
import {prepareV44EastNativeOptimization,V44_ORIGINAL_CITY_SHA,V44_ATLAS_PROXY_SHA} from './act34-east-native-opt-v44.js';import {decodePudongLodPatchV1} from '../pudong-native-cluster-lod-v1.js';
const [rootArg,originalFile,proxyFile,patchFile,out]=process.argv.slice(2),root=path.resolve(rootArg),imp=n=>import(pathToFileURL(path.join(root,n)).href);
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});globalThis.ProgressEvent=class ProgressEvent extends Event{constructor(t,p){super(t);Object.assign(this,p)}};
const {removeMappedDongchangProxy}=await imp('skyline-dongchang-remediator.js'),{suppressStaleContext}=await imp('pudong-stale-context.js'),{createContextArchitecture}=await imp('pudong-context-architecture.js'),{suppressWaterfrontNative}=await imp('.slice-components-waterfront-v3/pudong-waterfront-quality.js'),{suppressSuperBrandNative}=await imp('.slice-components-waterfront-v7/pudong-superbrand-mall-v5.js'),{suppressAdjacentPodiumNative}=await imp('.slice-components-waterfront-v6/pudong-adjacent-podium-v6.js'),{suppressRiverWingNative}=await imp('.slice-components-waterfront-v81/pudong-riverwing-hotel-v8.js');
function signatures(group){const a=[];group.updateMatrixWorld(true);group.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,attrs=Object.fromEntries(Object.entries(g.attributes).map(([k,r])=>[k,{sha:hash(r.array),type:r.array.constructor.name,count:r.count,itemSize:r.itemSize,normalized:r.normalized,interleave:r.isInterleavedBufferAttribute?{stride:r.data.stride,offset:r.offset}:null}]));a.push({name:o.name,visible:o.visible,material:o.material.name,indexSHA:hash(g.index.array),indexCount:g.index.count,attrs,matrix:o.matrixWorld.elements});});return a;}
async function load(file,kind,expectedSHA){
 const raw=await fs.readFile(file);assert.equal(hash(raw),expectedSHA);const group=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;group.rotation.y=Math.PI;group.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);const scene=new T.Scene();scene.add(group);group.updateMatrixWorld(true);
 const pre=signatures(group),rem=removeMappedDongchangProxy(group,T,{apply:true,sourceSHA256:expectedSHA,allowAtlasProxy:kind==='proxy'}),stale=suppressStaleContext(group);
 // Match the root sequence of source geometry suppressions; generated
 // context branch constructed by actual function, other audited suppressors
 // directly called so no private texture/browser decode is needed.
 group.traverse(o=>{if(o.isMesh&&o.material.name.startsWith('Dusk planting'))o.visible=false;});
 const arch=createContextArchitecture(scene,group);
 const waterfront=suppressWaterfrontNative(group),mall=suppressSuperBrandNative(group),adjacent=suppressAdjacentPodiumNative(group),riverWing=suppressRiverWingNative(group);group.updateMatrixWorld(true);
 const post=signatures(group);
 return {group,scene,pre,post,kind,sha:expectedSHA,rem,stale,context:arch.stats,waterfront,mall,adjacent,riverWing};
}
const original=await load(originalFile,'original',V44_ORIGINAL_CITY_SHA),proxy=await load(proxyFile,'proxy',V44_ATLAS_PROXY_SHA);assert.deepEqual(proxy.pre,original.pre);assert.deepEqual(proxy.post,original.post);
const patchRaw=await fs.readFile(patchFile),patches=await decodePudongLodPatchV1(patchRaw,V44_ORIGINAL_CITY_SHA);
let patchRequests=0;const loader=async(_url,sha)=>{assert.equal(sha,V44_ORIGINAL_CITY_SHA);patchRequests++;return patches;};
function snapshot(group){const z=new Map();group.traverse(o=>{if(o.isMesh)z.set(o,{geometry:o.geometry,material:o.material,visible:o.visible,index:o.geometry.index,children:o.parent.children.slice()});});return z;}
function rays(group){const a=[],v=new T.Vector3(),w=new T.Vector3(),z=new T.Vector3();group.traverse(o=>{if(!o.isMesh||o.geometry.index.count<90)return;let g=o.geometry,p=g.attributes.position,I=g.index;for(let k=0;k<4;k++){const i=Math.floor((I.count/3-1)*k/3)*3;v.fromBufferAttribute(p,I.getX(i)).applyMatrix4(o.matrixWorld);w.fromBufferAttribute(p,I.getX(i+1)).applyMatrix4(o.matrixWorld);z.fromBufferAttribute(p,I.getX(i+2)).applyMatrix4(o.matrixWorld);const n=w.clone().sub(v).cross(z.clone().sub(v));if(n.lengthSq()<1e-10)continue;n.normalize();const mid=v.clone().add(w).add(z).divideScalar(3),ray=new T.Raycaster(mid.clone().addScaledVector(n,2),n.clone().negate());const first=ray.intersectObject(group,true)[0];if(first)a.push({ray,object:first.object,face:first.faceIndex,p:first.point.clone()});}});return a;}
const results=[];
for(const s of [original,proxy]){
 const R={model:s.group,renderer:{isWebGLRenderer:true},cityRemediation:s.rem,stagedSkylineBoot:{kind:s.kind,sha256:s.sha}};const snap=snapshot(s.group),r=rays(s.group),n0=patchRequests;
 const invalid=await prepareV44EastNativeOptimization({...R,stagedSkylineBoot:{kind:'proxy',sha256:'bad'}},{mode:'combined',loadPatch:loader});assert.equal(invalid.audit().status,'disabled');assert.equal(patchRequests,n0);
 const off=await prepareV44EastNativeOptimization(R,{mode:'off',loadPatch:loader});assert.equal(off.audit().status,'disabled');assert.equal(patchRequests,n0);
 const exact=await prepareV44EastNativeOptimization(R,{mode:'review-exact',loadPatch:loader});assert.equal(exact.audit().status,'prepared');assert.equal(patchRequests,n0);assert(exact.setEnabled(true));
 for(const hit of r){const after=hit.ray.intersectObject(s.group,true)[0];assert(after&&after.object===hit.object&&after.faceIndex===hit.face&&after.point.distanceTo(hit.p)<1e-8);}
 const exactAudit=exact.audit();exact.setEnabled(false);exact.dispose();
 const combined=await prepareV44EastNativeOptimization(R,{mode:'review-combined',loadPatch:loader});assert.equal(combined.audit().status,'prepared');assert.equal(patchRequests,n0+1);assert(combined.setEnabled(true));
 const source=[...snap.keys()].find(o=>o.name==='measured_upperLandmarks001_98'),clone=source.parent.children.find(o=>o.name===source.name+' [native exact cluster render]');assert(clone&&clone.material===source.material);
 // Actual source object identity and staged atlas binding simulation:
 // shared texture replaces original material object property, then source
 // phase material object switches. Getter must observe both synchronously.
 const m=source.material,t=m.map,nextTexture=new T.Texture({width:5712,height:4284});m.map=nextTexture;assert.equal(clone.material.map,nextTexture);
 const phaseMaterial=m.clone();phaseMaterial.name='simulated source night material';source.material=phaseMaterial;assert.equal(clone.material,phaseMaterial);source.material=m;m.map=t;assert.equal(clone.material,m);
 for(const hit of r){const after=hit.ray.intersectObject(s.group,true)[0];assert(after&&after.object===hit.object&&after.faceIndex===hit.face&&after.point.distanceTo(hit.p)<1e-8);}
 const combinedAudit=combined.audit();combined.setEnabled(false);combined.dispose();
 for(const [o,z] of snap){assert.equal(o.geometry,z.geometry);assert.equal(o.material,z.material);assert.equal(o.visible,z.visible);assert.equal(o.geometry.index,z.index);assert.deepEqual(o.parent.children,z.children);}
 const failed=await prepareV44EastNativeOptimization(R,{mode:'combined',loadPatch:async()=>{throw Error('simulated unavailable optional index asset')}});assert.equal(failed.audit().status,'fallback-original');assert.equal(failed.setEnabled(true),false);
 results.push({kind:s.kind,sourceSHA:s.sha,postRemediationTriangles:s.post.reduce((n,x)=>n+x.indexCount/3,0),postRemediationVisibleMeshes:s.post.filter(x=>x.visible).length,sourceRemediation:{f02:s.rem,stale:s.stale,context:s.context,waterfront:s.waterfront,mall:s.mall,adjacent:s.adjacent,riverWing:s.riverWing},nativeRayChecks:r.length*2,exactAudit,combinedAudit,sourceGeometryAndMaterialRestored:true,stagedTextureAndPhaseIdentity:true,unavailablePatchFallback:true});
}
const report={status:'CPU integration wrapper qualification, exact source geometry parity; actual V44 browser scene not rendered',originalSourceSHA:original.sha,proxySourceSHA:proxy.sha,preGeometryParity:{meshCount:original.pre.length,triangles:original.pre.reduce((n,x)=>n+x.indexCount/3,0),allNativeAttributeIndexAndTransformDigestsExact:true},postGeometryParity:{meshCount:original.post.length,triangles:original.post.reduce((n,x)=>n+x.indexCount/3,0),allNativeAttributeIndexVisibilityAndTransformDigestsExact:true},results,patchRequests};
await fs.writeFile(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,pre:report.preGeometryParity,post:report.postGeometryParity,results:results.map(r=>({kind:r.kind,postTriangles:r.postRemediationTriangles,visible:r.postRemediationVisibleMeshes,rays:r.nativeRayChecks,exact:r.exactAudit.detail.sourceTriangles,combined:r.combinedAudit.detail.candidateTriangles,lod:r.combinedAudit.detail.lodMeshes,stagedTextureAndPhaseIdentity:r.stagedTextureAndPhaseIdentity}))},null,2));
