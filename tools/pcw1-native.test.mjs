import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import road from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {bindPalaceBrick} from '../palace-brick-v1.js';
import {attachSurveyCreamV79,surveyCreamContrastV79} from '../palace-survey-cream-v79.js';
import {attachSurveyCreamWarmPCW1,surveyCreamTintPCW1,surveyCreamResponsePCW1} from '../palace-survey-cream-warm-v1.js';
import source from '../reference/palace-survey-v76-cream-pins.json' with {type:'json'};
import atlas from '../reference/palace-brick-v1-pins.json' with {type:'json'};
const L=[.2126,.7152,.0722],Y=c=>c.reduce((s,v,i)=>s+v*L[i],0),near=(a,b)=>Math.abs(a-b)<1e-8;
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()},palaceSurveyV76:true}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true});
const target=group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===source.target[0].key),m=target.material,g=target.geometry,origAttrs=Object.entries(g.attributes),others=group.children.filter(o=>o.isMesh&&o!==target).map(o=>[o,o.material,o.geometry,o.material.onBeforeCompile]);
const maps=Object.fromEntries(['color','normal','roughness'].map(k=>{const t=new T.Texture({width:1024,height:1024});t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;return [k,t];}));
const brick=await bindPalaceBrick({group,pins:atlas,targetPin:source.target[0],textures:maps,enabled:false});
const v79=attachSurveyCreamV79(group,{enabled:false}),prior={hook:m.onBeforeCompile,key:m.customProgramCacheKey,uv3:g.attributes.uv3};
let api;
function shader(){const s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(s,null);return s;}
test('exact source engineering cream attrs and UV3 verified; native off installation works, no partial mutation on changed source',async()=>{
 const p=g.attributes.uv3.array,b=p[0];p[0]+=.01;await assert.rejects(attachSurveyCreamWarmPCW1(group),/UV3 mismatch/);p[0]=b;
 assert.equal(m.onBeforeCompile,prior.hook);
 const pos=g.attributes.position.array,r=pos[0];pos[0]+=.01;await assert.rejects(attachSurveyCreamWarmPCW1(group),/position mismatch/);pos[0]=r;
 assert.equal(m.customProgramCacheKey,prior.key);
 api=await attachSurveyCreamWarmPCW1(group,{enabled:false});assert.equal(api.audit().sourceTriangles,11876);assert(!api.audit().active);assert(api.audit().geometryUnchanged);assert.equal(g.attributes.uv3,prior.uv3);
});
test('native actual shader composes exact metric texture + original V79 contrast/normal once, toggles without duplicate filtering',()=>{
 const s=shader();assert(s.fragmentShader.includes('pcw1Color*pcw1Y/pcw1NewY'));assert(s.fragmentShader.includes('mix(.62,pcw1ContrastPower,pcw1On*pcw1Strength)'));assert(s.fragmentShader.includes('mix(.72,pcw1NormalResponse,pcw1On*pcw1Strength)'));assert(s.fragmentShader.includes('palaceBrickOn>.5'));assert.equal(s.uniforms.pcw1On.value,0);
 api.setEnabled(true);assert(!api.audit().active);brick.setEnabled(true);v79.setEnabled(true);const a=shader();assert.equal(a.uniforms.pcw1On.value,1);assert(api.audit().active);assert.equal(a.uniforms.surveyCream79.value,.85);assert.equal(a.uniforms.pcw1ContrastPower.value,.56);assert.equal(a.uniforms.pcw1NormalResponse.value,.62);
 const initialMaps=[m.map,m.normalMap,m.roughnessMap,m.color.clone(),m.normalScale.clone(),m.roughness],tDay=a.uniforms.pcw1Tint.value.toArray();
 api.setMode('dusk');assert.equal(api.audit().appliedCompensation,0);assert(tDay[0]>a.uniforms.pcw1Tint.value.x);api.setMode('night');assert.equal(api.audit().appliedCompensation,0);
 api.setMode('day');assert.deepEqual(a.uniforms.pcw1Tint.value.toArray(),tDay);api.setStrength(0);assert.equal(a.uniforms.pcw1On.value,0);api.setStrength(1);assert.equal(a.uniforms.pcw1On.value,1);api.setEnabled(false);assert.equal(a.uniforms.pcw1On.value,0);
 assert.equal(m.map,initialMaps[0]);assert.equal(m.normalMap,initialMaps[1]);assert.equal(m.roughnessMap,initialMaps[2]);assert(m.color.equals(initialMaps[3]));assert(m.normalScale.equals(initialMaps[4]));assert.equal(m.roughness,initialMaps[5]);assert.equal(g.attributes.uv3,prior.uv3);
});
test('relative source tint and partial daylight chromatic compensation preserve per-texel luma, extend exact V79 contrast only',()=>{
 const t0=surveyCreamTintPCW1(0),t1=surveyCreamTintPCW1(.5);assert(near(Y(t0),1)&&near(Y(t1),1));assert(t1[0]>t0[0]&&t1[2]<t0[2]);
 const a=[.22,.31,.40],b=surveyCreamResponsePCW1(a,{strength:0}),original=surveyCreamContrastV79(a,.85);assert(b.every((v,i)=>near(v,original[i])));
 const candidate=surveyCreamResponsePCW1(a,{strength:1,contrastPower:.62}),old=surveyCreamContrastV79(a,.85);assert(near(Y(candidate),Y(old)));assert(candidate[0]>old[0]&&candidate[2]<old[2]);
 const day=surveyCreamResponsePCW1(a,{mode:'day'}),dusk=surveyCreamResponsePCW1(a,{mode:'dusk'});assert(near(Y(day),Y(dusk)));assert(day[0]>dusk[0]&&day[2]<dusk[2]);
 assert.throws(()=>surveyCreamTintPCW1(.8));assert.throws(()=>api.setContrastPower(.9));assert.throws(()=>api.setNormalResponse(.3));
});
test('dispose exactly restores original V79 hook and key, unrelated mesh/material and source attrs unchanged, prior source maps recover',()=>{
 api.dispose();assert.equal(m.onBeforeCompile,prior.hook);assert.equal(m.customProgramCacheKey,prior.key);assert.equal(g.attributes.uv3,prior.uv3);assert(origAttrs.every(([k,v])=>g.attributes[k]===v));assert(others.every(([o,m,g,h])=>o.geometry===g&&o.material===m&&m.onBeforeCompile===h));
 v79.dispose();brick.setEnabled(false);controller.dispose();
});
