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
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);

import test from 'node:test';import assert from 'node:assert/strict';import {bindPeaceUpperLight} from '../peace-upper-light-v3-spectrum.js';
const pins=JSON.parse(fs.readFileSync('reference/peace-upper-light-v3-pins.json')),bytes=fs.readFileSync('peace-light-v3-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
const tex=new T.Texture();tex.channel=2;tex.colorSpace=T.NoColorSpace;const neutralTex=new T.Texture();neutralTex.channel=2;neutralTex.colorSpace=T.NoColorSpace;const neutralPins=JSON.parse(fs.readFileSync('reference/peace-upper-light-v2-pins.json'));
const hash=(a)=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const pre=targets.map(o=>({g:o.geometry,p:hash(o.geometry.attributes.position.array),n:hash(o.geometry.attributes.normal.array),uv:hash(o.geometry.attributes.uv.array),uv1:hash(o.geometry.attributes.uv1.array)}));
test('exact lightmap pins fail closed on wrong bytes and leave source untouched',async()=>{const bad=ab.slice(0);new Uint8Array(bad)[2]^=1;await assert.rejects(bindPeaceUpperLight({group,pins,uvBytes:bad,texture:tex,alternatePins:neutralPins,alternateTexture:neutralTex}),/pins mismatch/);assert(targets.every(o=>!o.geometry.attributes.uv2&&!o.material.lightMap))});
test('native exact 4 upper materials bind new UV set only, strict shader inserts, reversible option',async()=>{await assert.rejects(bindPeaceUpperLight({group,pins,uvBytes:ab,texture:tex,alternatePins:{...neutralPins,uvSHA256:'00'},alternateTexture:neutralTex}),/identity mismatch/);assert(targets.every(o=>!o.geometry.attributes.uv2&&!o.material.lightMap));const api=await bindPeaceUpperLight({group,pins,uvBytes:ab,texture:tex,alternatePins:neutralPins,alternateTexture:neutralTex});assert.equal(api.audit().sourceTriangles,25416);assert.equal(api.audit().enabled,false);
for(const [i,o] of targets.entries()){const g=o.geometry,m=o.material;assert.equal(g,pre[i].g);for(const [key,expected] of [['position',pre[i].p],['normal',pre[i].n],['uv',pre[i].uv],['uv1',pre[i].uv1]])assert.equal(hash(g.attributes[key].array),expected);assert(g.attributes.uv2.normalized&&m.lightMap===tex);const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};m.onBeforeCompile(sh,null);assert(sh.fragmentShader.includes('lightMapTexel.rgb * lightMapTexel.rgb'));assert(sh.fragmentShader.includes('peaceBakeOn * hnAmount'));assert(sh.fragmentShader.includes('mix(1.,0.80000,peaceBakeOn)'));assert.equal(sh.uniforms.peaceBakeOn.value,0);api.setEnabled(true);assert.equal(sh.uniforms.peaceBakeOn.value,1);api.setEnabled(false);assert.equal(sh.uniforms.peaceBakeOn.value,0);}
assert(api.audit().unchangedGeometry);api.setSpectrum('neutral');assert.equal(api.audit().spectrum,'neutral');assert(targets.every(o=>o.material.lightMap===neutralTex));api.setSpectrum('warm');assert(targets.every(o=>o.material.lightMap===tex));assert.throws(()=>api.setSpectrum('arbitrary'),/Unknown/);for(const gain of [36,96,180,6]){api.setGain(gain);assert.equal(api.audit().normalizedGain,gain);assert(targets.every(o=>o.material.lightMapIntensity===pins.decodeScale*Math.PI*gain));}assert.throws(()=>api.setGain(1000),/Unapproved/);assert(api.audit().enabled===false);
});

