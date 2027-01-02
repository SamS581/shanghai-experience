import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {makeFixture} from './palace-grazing-v1-native-fixture.mjs';
import {bindPalaceBrick} from '../palace-brick-v1.js';
import {preparePalaceGrazingV1,evaluatePalaceGrazingV1,palaceGrazingField,palaceGrazingMask,PALACE_UPPER_OPENINGS,palaceSkyVisibility,palaceApertureMargin,palaceCreamContrast} from '../palace-grazing-v1.js';
const f=await makeFixture();
const brickPins=JSON.parse(fs.readFileSync('reference/palace-brick-v1-pins.json')),textures=Object.fromEntries(['color','normal','roughness'].map(s=>{const t=new T.Texture({width:1024,height:1024});t.colorSpace=s==='color'?T.SRGBColorSpace:T.NoColorSpace;return [s,t]}));
const brick=await bindPalaceBrick({group:f.group,pins:brickPins,targetPin:f.pins.target[0],textures,enabled:true});
f.bakeController.setEnabled(true);f.bakeController.setGain(12);
const glass=f.group.children.find(o=>o.material?.userData?.palaceGlassV37===true),all=f.targets.concat([glass]),initial=all.map(o=>({g:o.geometry,m:o.material,key:o.material.customProgramCacheKey,hook:o.material.onBeforeCompile,attrs:Object.entries(o.geometry.attributes),map:o.material.map,normalMap:o.material.normalMap,lightMap:o.material.lightMap,roughness:o.material.roughness,transparent:o.material.transparent,depthWrite:o.material.depthWrite}));
const unrelated=f.group.children.filter(o=>!all.includes(o)).map(o=>[o,o.material,o.geometry,o.material.onBeforeCompile]);
const shFor=o=>{const s={fragmentShader:(o===glass?T.ShaderLib.physical:T.ShaderLib.standard).fragmentShader,vertexShader:(o===glass?T.ShaderLib.physical:T.ShaderLib.standard).vertexShader,uniforms:{}};o.material.onBeforeCompile(s,null);return s;};
let api;
test('exact source hashes fail closed without modifying any shader/geometry, then V2 bake+cream UV3 coexist',async()=>{
 const p=f.targets[0].geometry.attributes.uv.array,p0=p[0];p[0]+=0.01;
 await assert.rejects(preparePalaceGrazingV1({heritageGroup:f.group}),/exact source geometry mismatch/);p[0]=p0;
 assert(all.every((o,i)=>o.material.onBeforeCompile===initial[i].hook));
 api=await preparePalaceGrazingV1({heritageGroup:f.group,enabled:false,includeGlass:true,glassEnabled:false});
 const a=api.audit();assert.equal(a.sourceMeshes,3);assert.equal(a.sourceTriangles,79736);assert.equal(a.glassTriangles,1560);assert.equal(a.upperOpenings,72);assert.equal(a.shaftAxes,29);assert(a.geometryUnchanged);assert(!a.active&&!a.glassActive);
 assert.throws(()=>api.setGain(1.31));assert.throws(()=>api.setMode('midday'));assert.throws(()=>api.setGlassGain(1.1));
});
test('all three native actual ShaderLib routes retain exact upstream baked/brick/legacy shader, optional branch only and mark material immutable',()=>{
 const s=f.targets.map(shFor);
 for(const t of s){assert(t.fragmentShader.includes('lightMapTexel.rgb * lightMapTexel.rgb'));assert(t.fragmentShader.includes('pgl1Incident'));assert(t.fragmentShader.includes('palaceBakeOn>.5&&p37On>.5&&hnAmount>0.'));assert(t.fragmentShader.includes('pgl1RawY'));assert(t.fragmentShader.includes('flux37*RECIPROCAL_PI'));assert.equal(t.uniforms.pgl1On.value,0);assert.equal(t.uniforms.pgl1Gain.value,1);}
 assert(s[0].fragmentShader.includes('palaceBrickOn<.5'));assert(s[0].fragmentShader.includes('pgl1CreamTone'));assert(s[0].fragmentShader.includes('pgl1NormalPos'));assert.equal(s[0].uniforms.pgl1CreamGain.value,.85);api.setCreamGain(0);assert.equal(s[0].uniforms.pgl1CreamGain.value,0);api.setCreamGain(.85);
 const g=shFor(glass);assert(g.fragmentShader.includes('p37F+p37Abs'));assert(g.fragmentShader.includes('pgl1ApertureGate'));assert(g.fragmentShader.includes('pgl1SkyGate()*pgl1GlassGain'));assert(!g.fragmentShader.includes('pgl1Incident'));assert.equal(g.uniforms.pgl1GlassOn.value,0);
 api.setEnabled(true);api.setGlassEnabled(true);assert(s.every(t=>t.uniforms.pgl1On.value===1));assert.equal(g.uniforms.pgl1GlassOn.value,1);
 api.setMode('day');assert(s.every(t=>t.uniforms.pgl1On.value===0));assert.equal(g.uniforms.pgl1GlassOn.value,0);
 api.setMode('night');assert(s.every(t=>t.uniforms.pgl1On.value===1));assert.equal(g.uniforms.pgl1GlassOn.value,0);
 api.setMode('dusk');assert.equal(g.uniforms.pgl1GlassOn.value,1);api.setGain(0);assert(s.every(t=>t.uniforms.pgl1On.value===0));api.setGain(1);api.setGlassGain(0);assert.equal(g.uniforms.pgl1GlassOn.value,0);api.setGlassGain(.82);
 for(const [i,o] of all.entries()){const a=initial[i];assert.equal(o.geometry,a.g);assert.equal(o.material,a.m);assert.equal(o.material.map,a.map);assert.equal(o.material.lightMap,a.lightMap);assert.equal(o.material.normalMap,a.normalMap);assert.equal(o.material.transparent,a.transparent);assert.equal(o.material.depthWrite,a.depthWrite);assert.equal(o.material.roughness,a.roughness);for(const [k,v] of a.attrs)assert.equal(o.geometry.attributes[k],v);}
 assert(unrelated.every(([o,m,g,h])=>o.material===m&&o.geometry===g&&m.onBeforeCompile===h));
});
test('native geometry field bounded below/above/behind/other facade, soft line+point response, source role compression',()=>{
 const raw=[.020,.014,.0094];
 for(const p of [{x:12,y:4.8,z:0},{x:12,y:30,z:0},{x:-1,y:12,z:0},{x:12,y:12,z:1.2},{x:71,y:12,z:.0}]){
  const a=evaluatePalaceGrazingV1({role:0,...p,normal:[0,0,1],rawRGB:raw});assert.equal(a.weight,0);assert.deepEqual(a.candidate,a.old);
 }
 const x=PALACE_UPPER_OPENINGS[12].x;const a=evaluatePalaceGrazingV1({role:'cream',x,y:8,z:0,normal:[0,0,1],rawRGB:raw,enabled:false});assert.deepEqual(a.candidate,a.old);
 const b=evaluatePalaceGrazingV1({role:'red',x:x+.90,y:8,z:.17,normal:[0,0,1],rawRGB:[.007,.0049,.00329]});assert(b.candidateY>b.oldY*3);
 const high=evaluatePalaceGrazingV1({role:'trim',x,y:9.75,z:.36,normal:[0,0,1],rawRGB:[.15,.105,.0705]});assert(high.scale<1.10);
 const forward=palaceGrazingField('red',x+.90,7,.10,[0,0,1]),rear=palaceGrazingField('red',x+.90,7,.10,[0,0,-1]);assert(forward.incident>rear.incident);
 for(const h of [9.75,14.33,18.91,23.49]){const before=palaceGrazingField('red',x+.90,h-.0001,.12,[0,0,1]),after=palaceGrazingField('red',x+.90,h+.0001,.12,[0,0,1]);assert(Math.abs(before.incident-after.incident)<.02);}
 const lowAtlas=palaceCreamContrast([.1756094,.1756094,.1756094],1)[0],highAtlas=palaceCreamContrast([.3979672,.3979672,.3979672],1)[0];assert(lowAtlas/highAtlas>.59&&lowAtlas/highAtlas<.62);assert.deepEqual(palaceCreamContrast([.1,.2,.3],0),[.1,.2,.3]);
 const dark=evaluatePalaceGrazingV1({role:'cream',x,y:8,z:0,normal:[0,0,1],rawRGB:[0,0,0],alpha:0});assert.equal(dark.candidateY,0); 
});
test('native upper glass sky gate recognizes physically unoccluded sky through actual source sash/reveal, fails closed lower and opposite roof',()=>{
 const probes=[],opaque=f.group.children.filter(o=>o.isMesh&&!o.material.transparent),all=f.group.children;
 for(const i of [3,5,9,10,11,15,16,17,21,22,23,27,28,29,33,34,35,39,40,41,45,46,47,51,52,53,57,58,59,63,64,65]){
  const o=PALACE_UPPER_OPENINGS[i],x=o.x+o.w*.22,y=o.lo+(o.hi-o.lo)*.55,z=18,wp=new T.Vector3(x,y,-.5025).applyMatrix4(f.basis),camera=new T.Vector3(x,1.65,z).applyMatrix4(f.basis),r=palaceSkyVisibility({position:wp,normal:f.n,camera,...api.frames});
  if(r.weight<=.02)continue;
  const incoming=new T.Raycaster(camera,wp.clone().sub(camera).normalize(),0,camera.distanceTo(wp)+.2).intersectObjects(all,true)[0];if(incoming?.object!==glass)continue;
  const hit=new T.Raycaster(wp.clone().addScaledVector(r.ray,.005),r.ray,0,180).intersectObjects(opaque,true).find(h=>h.object.material.visible!==false);
  probes.push({i,weight:r.weight,clear:!hit});assert(!hit,'actual reflected ray occlusion in sample '+i);
 }
 assert(probes.length>=6);console.log('native visible actual upper-pane rays',probes.length,'clear',probes.filter(p=>p.clear).length);
 const low=new T.Vector3(PALACE_UPPER_OPENINGS[0].x,7.1,-.5025).applyMatrix4(f.basis),camera=new T.Vector3(PALACE_UPPER_OPENINGS[0].x,1.65,14).applyMatrix4(f.basis);
 assert.equal(palaceSkyVisibility({position:low,normal:f.n,camera,...api.frames}).weight,0);
 assert.equal(palaceSkyVisibility({position:low.clone().setY(2),normal:f.n,camera,...api.frames}).weight,0);
});
test('dispose restores source hook and program-cache identities byte-exact and optional light-only avoids glass compiler',async()=>{
 api.dispose();assert(all.every((o,i)=>o.material.onBeforeCompile===initial[i].hook&&o.material.customProgramCacheKey===initial[i].key&&o.geometry===initial[i].g));
 const p=await preparePalaceGrazingV1({heritageGroup:f.group,enabled:true});assert(!p.audit().glassPrepared);assert.equal(glass.material.onBeforeCompile,initial[3].hook);assert.throws(()=>p.setGlassEnabled(true));p.dispose();assert(all.every((o,i)=>o.material.onBeforeCompile===initial[i].hook));
 f.controller.dispose();
});
