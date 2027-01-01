import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import * as T from 'three';import {auditSkylineBitmap} from './skyline-bitmap-audit.js';
test('exact proxy GLB image mapping and retained Three texture caches stay fail closed',async()=>{
 const b=await fs.readFile((process.env.HDR_NATIVE_ROOT||'../dusk-combined')+'/staged-skyline-assets/skyline-atlas-lod-2048.glb'),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());assert.equal(j.textures[3].source,3);assert.equal(j.images[3].bufferView,3);
 let closes=0;const image={width:2048,height:1536,close(){closes++}},proxyTexture=new T.Texture(image);const clone=proxyTexture.clone(),independent=new T.Texture(image),other=new T.Texture({});const parser={json:j,cache:{get:k=>k==='texture:3'?Promise.resolve(proxyTexture):null},sourceCache:{3:Promise.resolve(proxyTexture)},textureCache:{'3:0':Promise.resolve(clone)}};
 const a=await auditSkylineBitmap({gltf:{parser},proxyTexture,materials:[{map:clone},{uniforms:{atlas:{value:independent}}},{map:other}],renderer:{getContext:()=>({isContextLost:()=>false})}});assert.equal(a.exactSlot,true);assert.equal(a.materialBindings.length,2);assert.equal(a.parserHoldPaths.length,3);assert.equal(a.safeToClose,false);assert.equal(closes,0);
 const b2=await auditSkylineBitmap({gltf:{parser},proxyTexture,materials:[{map:other}]});assert.equal(b2.materialBindings.length,0);assert.equal(b2.safeToClose,false);assert.equal(closes,0);
});
test('actual Three r188 GLTF parser caches retain the real proxy slot source after material replacement (image decoder stub)',async()=>{
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js'),{MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
 globalThis.self=globalThis;let closed=0;globalThis.createImageBitmap=async()=>({width:2048,height:1536,close(){closed++}});await MeshoptDecoder.ready;
 const b=await fs.readFile((process.env.HDR_NATIVE_ROOT||'../dusk-combined')+'/staged-skyline-assets/skyline-atlas-lod-2048.glb');
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'https://example.test/');const tex=await gltf.parser.getDependency('texture',3),mats=[];
 gltf.scene.traverse(o=>{if(o.isMesh)mats.push(...[].concat(o.material??[]))});const a=await auditSkylineBitmap({gltf,proxyTexture:tex,materials:[...new Set(mats)]});assert.equal(a.exactSlot,true);assert.ok(a.materialBindings.length>0);assert.deepEqual(a.parserHoldPaths,['dependency:3','sourceCache:3','textureCache:3:0']);assert.equal(a.safeToClose,false);
 const replacement=new T.Texture({});for(const m of mats){for(const [k,v] of Object.entries(m))if(v?.isTexture&&(v.source===tex.source||v.image===tex.image))m[k]=replacement;for(const u of Object.values(m.uniforms??{}))if(u?.value?.isTexture&&(u.value.source===tex.source||u.value.image===tex.image))u.value=replacement;}
 const after=await auditSkylineBitmap({gltf,proxyTexture:tex,materials:[...new Set(mats)]});assert.equal(after.materialBindings.length,0);assert.equal(after.parserHoldPaths.length,3);assert.equal(after.safeToClose,false);assert.equal(closed,0);
 console.log(JSON.stringify({actualParser:{before:a.materialBindings.length,after:after.materialBindings.length,cacheHolds:after.parserHoldPaths}}));
});
