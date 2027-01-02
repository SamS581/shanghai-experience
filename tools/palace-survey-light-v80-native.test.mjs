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

import test from 'node:test';import assert from 'node:assert/strict';import {bindPalaceSurveyLightV80} from '../palace-survey-light-v80.js';
const d=process.env.PALACE_SURVEY_NATIVE_PROOF??'private-review/v80-survey-bake',source=JSON.parse(fs.readFileSync(d+'/native-source.json')),uv=JSON.parse(fs.readFileSync(d+'/unwrap-report.json')),pins={sourceGeometry:'V76-engineering',width:uv.atlasWidth,height:uv.atlasHeight,uvBytes:source.counts.targetVertices*4,uvSHA256:uv.uvUint16SHA256,target:source.target,gain:6,decodeScale:1,legacyMix:.10,validityAlpha:true,textureBytes:0},bytes=fs.readFileSync(d+'/light-uv.u16'),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const tex=new T.Texture();tex.channel=2;tex.colorSpace=T.NoColorSpace;
const hash=(a)=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const pre=targets.map(o=>({g:o.geometry,p:hash(o.geometry.attributes.position.array),n:hash(o.geometry.attributes.normal.array),uv:hash(o.geometry.attributes.uv.array),uv1:hash(o.geometry.attributes.uv1.array)}));
test('exact lightmap pins fail closed on wrong bytes and leave source untouched',async()=>{await assert.rejects(bindPalaceSurveyLightV80({group,pins:{...pins,sourceGeometry:'V39'},uvBytes:ab,texture:tex}),/pins mismatch/);const bad=ab.slice(0);new Uint8Array(bad)[2]^=1;await assert.rejects(bindPalaceSurveyLightV80({group,pins,uvBytes:bad,texture:tex}),/pins mismatch/);assert(targets.every(o=>!o.geometry.attributes.uv2&&!o.material.lightMap))});
test('native exact 3 Palace materials bind new UV set only, strict shader inserts, reversible option',async()=>{const api=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:tex});assert.equal(api.audit().sourceTriangles,93136);assert.equal(api.audit().enabled,false);
for(const [i,o] of targets.entries()){const g=o.geometry,m=o.material;assert.equal(g,pre[i].g);for(const [key,expected] of [['position',pre[i].p],['normal',pre[i].n],['uv',pre[i].uv],['uv1',pre[i].uv1]])assert.equal(hash(g.attributes[key].array),expected);assert(g.attributes.uv2.normalized&&m.lightMap===tex);const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};m.onBeforeCompile(sh,null);assert(sh.fragmentShader.includes('lightMapTexel.rgb * lightMapTexel.rgb'));assert(sh.fragmentShader.includes('palaceBakeOn * smoothstep(.20,.80,lightMapTexel.a) * hnAmount'));assert(sh.fragmentShader.includes('mix(1.,0.10000,palaceBakeOn*smoothstep(.20,.80,lightMapTexel.a)*smoothstep(5.95,6.25'));assert.equal(sh.uniforms.palaceBakeOn.value,0);api.setEnabled(true);assert.equal(sh.uniforms.palaceBakeOn.value,1);api.setEnabled(false);assert.equal(sh.uniforms.palaceBakeOn.value,0);}
assert(api.audit().unchangedGeometry);for(const gain of [36,96,180,6]){api.setGain(gain);assert.equal(api.audit().normalizedGain,gain);assert(targets.every(o=>o.material.lightMapIntensity===pins.decodeScale*Math.PI*gain));}assert.throws(()=>api.setGain(1000),/Unapproved/);assert(api.audit().enabled===false);
});


import {bindPalaceBrick} from '../palace-brick-v1.js';
import {attachSurveyCreamV79} from '../palace-survey-cream-v79.js';
import {attachSurveyCreamWarmPCW1} from '../palace-survey-cream-warm-v1.js';
import brickPins from '../reference/palace-brick-v1-pins.json' with {type:'json'};
import surveyCreamPins from '../reference/palace-survey-v76-cream-pins.json' with {type:'json'};
test('V80 engineering irradiance, V79 metric brick and contrast, and PCW1 patch chain compose on exact native source',async()=>{
 const mk=(cs)=>{const a=new T.DataTexture(new Uint8Array(1024*1024*4),1024,1024);a.colorSpace=cs;return a;};
 const brick=await bindPalaceBrick({group,pins:brickPins,targetPin:surveyCreamPins.target[0],textures:{color:mk(T.SRGBColorSpace),normal:mk(T.NoColorSpace),roughness:mk(T.NoColorSpace)},enabled:true});
 const contrast=attachSurveyCreamV79(group,{enabled:true});const warm=await attachSurveyCreamWarmPCW1(group,{enabled:true,mode:'dusk'});
 const o=targets[0],m=o.material,shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(shader,null);
 assert(shader.uniforms.palaceBakeOn&&shader.uniforms.palaceBrickOn&&shader.uniforms.surveyCream79&&shader.uniforms.pcw1On);
 assert(shader.fragmentShader.includes('smoothstep(5.95,6.25')&&shader.fragmentShader.includes('pcw1Tint'));
 assert(warm.audit().active&&warm.audit().appliedCompensation===0&&contrast.audit().enabled&&brick.audit().enabled);
 warm.setMode('day');assert.equal(warm.audit().appliedCompensation,.5);warm.setEnabled(false);assert(!warm.audit().active);
 for(const [k,h] of [['position',pins.target[0].sourcePositionSHA256],['normal',pins.target[0].sourceNormalSHA256],['uv',pins.target[0].sourceUVSHA256],['uv1',pins.target[0].sourceUV1SHA256]])assert.equal(hash(o.geometry.attributes[k].array),h);
 warm.dispose();contrast.dispose();brick.setEnabled(false);assert.equal(o.material.lightMap,tex);assert(o.geometry.attributes.uv2.normalized);
});
