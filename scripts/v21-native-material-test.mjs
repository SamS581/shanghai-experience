import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createSourceCrowdLightingV21,SOURCE_CROWD_LIGHTING_V21} from '../heritage-people-v21-lighting.js';import pins from '../heritage-v19-source-pins.json' with {type:'json'};
const [assets,out]=process.argv.slice(2);globalThis.self=globalThis;
if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
let images=0,decodeBytes=0,decodeOpts=0;
// Actual GLTFLoader with its normal texture role assignment and original source
// WebP bufferView image bytes. Node cannot create native GPU ImageBitmap;
// emulate only the bitmap object with image dimensions read from WebP header.
// PIL separately decodes exact source pixels in the independent Python audit.
globalThis.createImageBitmap=async(blob,opts)=>{assert.equal(opts.colorSpaceConversion,'none');decodeOpts++;const b=Buffer.from(await blob.arrayBuffer());decodeBytes+=b.length;images++;assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');let w=0,h=0;
 for(let i=12;i+8<b.length;){const n=b.readUInt32LE(i+4),tag=b.toString('ascii',i,i+4),j=i+8;if(tag==='VP8X'){w=1+b.readUIntLE(j+4,3);h=1+b.readUIntLE(j+7,3);break;}if(tag==='VP8 '){assert.deepEqual([...b.subarray(j+3,j+6)],[0x9d,1,0x2a]);w=b.readUInt16LE(j+6)&0x3fff;h=b.readUInt16LE(j+8)&0x3fff;break;}if(tag==='VP8L'){assert.equal(b[j],0x2f);const bits=b.readUInt32LE(j+1);w=1+(bits&0x3fff);h=1+((bits>>>14)&0x3fff);break;}i=j+n+(n%2);}
 assert(w>0&&h>0);return {width:w,height:h,close(){}};
};
const group=new T.Group(),sourceMaterials=[],records=[];let sourcePBR=0,sourceAlphaBlend=0,allNativeTextureRoles=0;
for(const name of Object.keys(pins.webp)){const f=path.resolve(assets,name+'.glb'),b=fs.readFileSync(f);assert.equal(b.length,pins.webp[name].bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),pins.webp[name].sha256);const asset=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');group.add(asset.scene);
 asset.scene.traverse(o=>{if(!o.isSkinnedMesh)return;const m=o.material;assert(m.isMeshStandardMaterial);sourcePBR++;assert(m.map?.isTexture);assert.equal(m.map.colorSpace,T.SRGBColorSpace);allNativeTextureRoles++;
 for(const slot of ['normalMap','roughnessMap','metalnessMap'])if(m[slot]){assert.equal(m[slot].colorSpace,T.NoColorSpace);allNativeTextureRoles++;}
 // V19 actual material normalization, not V21 correction.
 if(m.transparent)sourceAlphaBlend++;m.roughness=Math.max(.36,m.roughness);m.metalness=0;if(o.name==='Hair'){m.alphaTest=.42;m.transparent=false;m.depthWrite=true;}
 sourceMaterials.push(m);records.push({m,map:m.envMap,intensity:m.envMapIntensity,compile:m.onBeforeCompile,key:m.customProgramCacheKey,base:m.map,normal:m.normalMap,rough:m.roughnessMap,color:m.color.toArray(),alpha:m.alphaTest,metal:m.metalness,roughness:m.roughness,side:m.side});});
}
assert.equal(sourceMaterials.length,39);assert.equal(new Set(sourceMaterials).size,39);assert.equal(sourceAlphaBlend,11);
const v=createSourceCrowdLightingV21(group);assert.equal(v.audit().materials,39);assert.equal(v.audit().sourceAlphaCutoutMaterials,11);assert(!v.audit().enabled);
const shared=[new T.CubeTexture(),new T.CubeTexture(),new T.CubeTexture()];shared.forEach(t=>t.isPMREMTexture=true);let borrowedDisposal=0;shared.forEach(t=>t.addEventListener('dispose',()=>borrowedDisposal++));
assert.throws(()=>v.setEnabled(true,{mood:'dusk',texture:shared[0],sourceSHA256:'wrong'}));assert(!v.audit().enabled);
assert.throws(()=>v.setEnabled(true,{mood:'dusk',texture:new T.Texture(),sourceSHA256:SOURCE_CROWD_LIGHTING_V21.dusk.sourceSHA256}));
let shaderHooks=0;const checks=[];
for(let i=0;i<3;i++){const mood=['day','dusk','night'][i],spec=SOURCE_CROWD_LIGHTING_V21[mood],a=v.setEnabled(true,{mood,texture:shared[i],sourceSHA256:spec.sourceSHA256});assert(a.enabled&&a.sourceMapAndColorInvariant);assert.equal(a.hemiRetain,spec.hemiRetain);for(const r of records){const m=r.m;assert.equal(m.envMap,shared[i]);assert.equal(m.envMapIntensity,1);const sh={fragmentShader:'#include <lights_pars_begin>',uniforms:{}};m.onBeforeCompile(sh,null);assert.equal(sh.uniforms.v21HemiRetain.value,spec.hemiRetain);assert(sh.fragmentShader.includes('return irradiance * v21HemiRetain;'));assert(sh.fragmentShader.includes('RECIPROCAL_PI * v21HemiRetain;'));assert.equal((sh.fragmentShader.match(/uniform float v21HemiRetain;/g)||[]).length,1);shaderHooks++;assert.equal(m.map,r.base);assert.equal(m.normalMap,r.normal);assert.equal(m.roughnessMap,r.rough);assert.deepEqual(m.color.toArray(),r.color);assert.equal(m.alphaTest,r.alpha);assert.equal(m.roughness,r.roughness);assert.equal(m.metalness,r.metal);assert.equal(m.side,r.side);}checks.push(a);}
const restored=v.setEnabled(false);assert(!restored.enabled);for(const r of records){assert.equal(r.m.envMap,r.map);assert.equal(r.m.envMapIntensity,r.intensity);assert.equal(r.m.onBeforeCompile,r.compile);assert.equal(r.m.customProgramCacheKey,r.key);}
v.setEnabled(true,{mood:'dusk',texture:shared[1],sourceSHA256:SOURCE_CROWD_LIGHTING_V21.dusk.sourceSHA256});v.dispose();assert.equal(borrowedDisposal,0);for(const r of records)assert.equal(r.m.envMap,r.map);
const result={sourceModels:Object.keys(pins.webp).length,actualNativeSourcePBRMaterials:sourcePBR,sourceAlphaBlendBeforeV19:sourceAlphaBlend,sourceAlphaTestPreserved:11,actualOriginalWebPImageBufferViews:images,actualWebPImageBytesPassedToBitmapStub:decodeBytes,colorSpaceConversionNoneChecks:decodeOpts,nativeTextureRoleChecks:allNativeTextureRoles,shaderHookStringsChecked:shaderHooks,modeChecks:checks,badSourcePinRejectedWithoutMutation:true,materialRestoreExact:true,borrowedEnvironmentDisposalCount:borrowedDisposal,limits:'Actual verified GLB native GLTFLoader material and texture-role parser; only native ImageBitmap creation replaced with dimension-aware WebP header stub. Pixel decode independently Python PIL audit. Shader string mutation only; no GPU/PMREM render and no visual quality assertion.'};
fs.writeFileSync(out,JSON.stringify(result,null,2));console.log(JSON.stringify(result));
