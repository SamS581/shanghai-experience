import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {prepareWestMaterialResponse,patchWestPaneShader} from './metric-west-material-response.js';
test('each source pane optical role restores distinct exact native bounded Fresnel response',()=>{
 for(const kind of ['peace','palace','ordinary']){const shader={fragmentShader:T.ShaderLib.standard.fragmentShader};patchWestPaneShader(shader,kind);assert.match(shader.fragmentShader,/westF=\.075\+\.925/);assert.match(shader.fragmentShader,/diffuseColor.a=westAlpha/);assert.match(shader.fragmentShader,/#include <opaque_fragment>/);assert.equal(shader.fragmentShader.includes('transmissionSamplerMap'),false);}
});
test('native material role day off, physical dusk/night bounds and exact source callback restore',()=>{
 const s=new T.Group(),glass=new T.MeshPhysicalMaterial({color:0x99aabb,transparent:true,opacity:.27,depthWrite:true}),lamp=new T.MeshStandardMaterial({emissive:0xffffff,emissiveIntensity:0}),room=new T.MeshStandardMaterial({emissive:0x111111,emissiveIntensity:0});
 glass.userData.westGlassModel='peace';lamp.userData={fixture:true,westNightEmission:{linearRGB:[2.05,1.3,.5],duskScale:1,nightScale:1.16}};room.userData={westNightEmission:{linearRGB:[.30,.16,.05],duskScale:1,nightScale:1.16}};
 for(const m of [glass,lamp,room,glass])s.add(new T.Mesh(new T.BoxGeometry(),m));
 const old=glass.onBeforeCompile,key=glass.customProgramCacheKey,api=prepareWestMaterialResponse(s);assert.equal(api.audit().glassMaterials,1);assert.equal(api.audit().emissionMaterials,2);assert.equal(api.audit().fixtureMaterials,1);assert.equal(glass.depthWrite,false);assert.equal(api.setLight(1).dayEmissionZero,true);
 const shader={fragmentShader:T.ShaderLib.standard.fragmentShader};glass.onBeforeCompile(shader,null);assert(shader.fragmentShader.includes('westReflection=getIBLRadiance'));
 api.setLight(2.25);assert.equal(lamp.emissiveIntensity,2.05);assert.equal(room.emissiveIntensity,.30);api.setLight(4);assert.ok(Math.abs(lamp.emissiveIntensity-2.378)<1e-8);assert.ok(room.emissiveIntensity<.4);
 assert(api.audit().glassNonemitting);assert(api.setLight(0).dayEmissionZero);
 api.dispose();assert.equal(glass.onBeforeCompile,old);assert.equal(glass.customProgramCacheKey,key);assert.equal(glass.depthWrite,true);
});
