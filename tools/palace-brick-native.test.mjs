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

import test from 'node:test';import assert from 'node:assert/strict';import {bindPalaceBrick} from '../palace-brick-v1.js';import {bindPalaceUpperLight} from '../palace-upper-light-v1.js';
const pins=JSON.parse(fs.readFileSync('reference/palace-brick-v1-pins.json')),targetPin=JSON.parse(fs.readFileSync('reference/palace-upper-light-v1-pins.json')).target[0];
const textures=Object.fromEntries(['color','normal','roughness'].map(s=>{const t=new T.Texture({width:1024,height:1024});t.colorSpace=s==='color'?T.SRGBColorSpace:T.NoColorSpace;return [s,t]}));
test('native exact cream geometry, independent metric atlas, reversible old source maps and shader',async()=>{
 const target=group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===targetPin.key),g=target.geometry,m=target.material;
 const keep=['position','normal','uv','uv1'].map(k=>g.attributes[k]);const sibling=group.children.filter(o=>o.isMesh&&o!==target).map(o=>[o,o.material,o.geometry]);
 await assert.rejects(bindPalaceBrick({group,pins,targetPin:{...targetPin,sourceUVSHA256:'no'},textures}),/source uv changed/);assert(!g.attributes.uv3);
 const bakePins=JSON.parse(fs.readFileSync('reference/palace-upper-light-v1-pins.json')),bytes=fs.readFileSync('palace-light-v1-assets/'+bakePins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),lightMap=new T.Texture();lightMap.channel=2;lightMap.colorSpace=T.NoColorSpace;
 const bake=await bindPalaceUpperLight({group,pins:bakePins,uvBytes:ab,texture:lightMap});const uv2=g.attributes.uv2;const app=await bindPalaceBrick({group,pins,targetPin,textures});assert(app.audit().baselineRestored);assert.equal(app.audit().sourceTriangles,10676);assert.equal(app.audit().uvChannel,3);assert(app.audit().maxMetricEdgeError<.008);
 const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};m.onBeforeCompile(sh,null);assert(sh.fragmentShader.includes('if(p37On>.5&&palaceBrickOn<.5)'));assert(sh.fragmentShader.includes('flux37'));assert(sh.fragmentShader.includes('palaceBakeOn * smoothstep'));bake.setEnabled(true);assert.equal(sh.uniforms.palaceBakeOn.value,1);
 app.setEnabled(true);assert.equal(sh.uniforms.palaceBrickOn.value,1);assert([m.map,m.normalMap,m.roughnessMap].every(t=>t.channel===3));assert(m.color.equals(new T.Color(0xffffff)));app.setEnabled(false);assert(app.audit().baselineRestored);assert.equal(sh.uniforms.palaceBrickOn.value,0);
 ['position','normal','uv','uv1'].forEach((k,i)=>assert.equal(g.attributes[k],keep[i]));assert(g.attributes.uv2===uv2&&m.lightMap===lightMap);bake.setEnabled(false);assert(sibling.every(([o,m,g])=>o.material===m&&o.geometry===g));console.log(JSON.stringify(app.audit()));
});
