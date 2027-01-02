/** Bake bounded low-frequency reflected radiance proxy from exact native V46
 * façade triangles, never photograph pixels. CPU orthographic nearest-surface
 * rasterization with actual geometry positions and native source materials.
 * Preserve source scene; analytic mood radiance is authored, not calibrated.
 */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};

const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true});scene.updateMatrixWorld(true);

import test from 'node:test';import assert from 'node:assert/strict';
import pins from '../reference/palace-survey-light-v85-pins.json' with {type:'json'};
import observed from '../reference/palace-dusk-shaft-v1.json' with {type:'json'};
import {bindPalaceSurveyLightV80} from '../palace-survey-light-v80.js';
import {attachPalaceDuskShaftV1,shaftField} from '../palace-dusk-shaft-v1.js';
const bytes=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),image=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.texture);
const hash=(a)=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
assert.equal(hash(image),pins.sha256);const tex=new T.Texture({width:pins.width,height:pins.height});tex.channel=2;tex.colorSpace=T.NoColorSpace;
const red=group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===pins.target[1].key);const prepared=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:tex,enabled:true}),g=red.geometry,m=red.material;
const prior={hook:m.onBeforeCompile,key:m.customProgramCacheKey},source=Object.entries(g.attributes).map(([k,a])=>[k,a,hash(a.array)]),other=group.children.filter(o=>o.isMesh&&o!==red).map(o=>[o,o.geometry,o.material,o.material.onBeforeCompile,o.material.customProgramCacheKey]);let api;
function shader(){const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};m.onBeforeCompile(sh,null);return sh;}
test('exact V85 source pins fail closed on wrong source, gain or UV2 before changing native shader',async()=>{const a=g.attributes.uv2.array,x=a[0];a[0]^=1;await assert.rejects(attachPalaceDuskShaftV1(group),/uv2 mismatch/);a[0]=x;prepared.setGain(12);await assert.rejects(attachPalaceDuskShaftV1(group),/gain18/);prepared.setGain(18);assert.equal(m.onBeforeCompile,prior.hook);assert.equal(m.customProgramCacheKey,prior.key);});
test('full exact native V85 shader composition, strictly red source only, exact disable/day/night/restore',async()=>{api=await attachPalaceDuskShaftV1(group);assert.equal(api.audit().sourceTriangles,22428);assert(!api.audit().active);const s=shader();assert.equal(s.uniforms.dvb1On.value,0);assert(s.fragmentShader.includes('lightMapIrradiance*=mix(1.,dvb1F.x,smoothstep(.20,.80,lightMapTexel.a))'));assert(s.fragmentShader.includes('hnAmount*dvb1F.y*RECIPROCAL_PI*0.35000*dvb1Validity'));assert.equal(s.fragmentShader.split('vec3 dvb1Field()').length,2);assert(s.fragmentShader.indexOf('varying vec3 hnWorld,hnNorm')<s.fragmentShader.indexOf('vec3 dvb1Field()'));api.setEnabled(true);assert.equal(s.uniforms.dvb1On.value,1);api.setMode('day');assert.equal(s.uniforms.dvb1On.value,0);api.setMode('night');assert.equal(s.uniforms.dvb1On.value,0);api.setMode('dusk');assert.equal(s.uniforms.dvb1On.value,1);api.setAmount(0);assert.equal(s.uniforms.dvb1On.value,0);api.setAmount(1);api.setEnabled(false);assert.equal(s.uniforms.dvb1On.value,0);assert.throws(()=>api.setAmount(10),/invalid amount/);for(const [k,a,h] of source){assert.equal(g.attributes[k],a);assert.equal(hash(a.array),h);}for(const [o,geo,mat,hook,key] of other){assert.equal(o.geometry,geo);assert.equal(o.material,mat);assert.equal(mat.onBeforeCompile,hook);assert.equal(mat.customProgramCacheKey,key);}api.dispose();assert.equal(m.onBeforeCompile,prior.hook);assert.equal(m.customProgramCacheKey,prior.key);assert.equal(g.attributes.uv2.normalized,true);assert.equal(m.lightMap,tex);});
test('actual geometric field uses bounded local shaft, front normal and existing validity; no unrelated contribution',()=>{let max=1,maxDelta=0,n=0;for(let x=0;x<70;x+=.25)for(let y=0;y<30;y+=.25){const q={x,y,z:.17,normal:[0,0,1]};let f=shaftField(q);assert(f.scale>=1&&f.scale<=observed.maxGain+1e-8&&f.delta>=0);max=Math.max(max,f.scale);maxDelta=Math.max(maxDelta,f.delta);if(f.scale>1.001)n++;for(const mod of [{mode:'day'},{mode:'night'},{alpha:0},{enabled:false},{bake:0},{control:0},{normal:[0,0,-1]},{normal:[0,1,0]},{z:2}]){const r=shaftField({...q,...mod});assert.equal(r.scale,1);assert.equal(r.delta,0);}}assert(max>1.7&&maxDelta>.1&&n>100);console.log({samples:280*120,affected:n,maxScale:max,maxLegacyFluxDelta:maxDelta});});
