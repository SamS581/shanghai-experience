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

import test from 'node:test';import assert from 'node:assert/strict';import {installPartialStorefrontReflection,partialReflectionGLSL} from '../heritage-partial-storefront-reflection-v1.js';
test('exact source Palace glass injection preserves all other material and geometry identities; dusk-only',()=>{
 const groupMaterials=[];group.traverse(o=>{if(o.isMesh)groupMaterials.push([o,o.geometry,o.material,o.material.onBeforeCompile]);});
 const matches=[...new Set(groupMaterials.map(x=>x[2]).filter(m=>m?.userData?.palaceGlassV37))];assert.equal(matches.length,1);
 const tex=()=>{const t=new T.DataTexture(new Uint8Array(512*512*4),512,512);t.colorSpace=T.NoColorSpace;return t;};
 const assets={maps:{'0color':tex(),'0depth':tex(),'4color':tex(),'4depth':tex()},plane:tex()};
 const api=installPartialStorefrontReflection(group,assets,{enabled:true});assert.equal(api.audit().active,false);assert.equal(api.setMode('dusk'),true);assert.equal(api.setMode('night'),false);assert.equal(api.setMode('day'),false);assert.equal(api.setMode('dusk'),true);
 const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};matches[0].onBeforeCompile(sh,null);
 assert(sh.fragmentShader.includes('nlpReflect(p37Refl,nlpP,nlpR)')&&sh.fragmentShader.includes('p37Refl*p37F')&&sh.fragmentShader.includes('float p37Alpha='));
 assert(sh.fragmentShader.includes('abs(center-dist)>.35')&&sh.fragmentShader.includes('if(f<0.')&&!partialReflectionGLSL.includes('samplerCube'));
 for(const [o,g,m,hook] of groupMaterials){assert.equal(o.geometry,g);assert.equal(o.material,m);if(m!==matches[0])assert.equal(m.onBeforeCompile,hook);}
 assert.equal(api.setEnabled(false),false);assert.equal(sh.uniforms.nlpActive.value,0);
});
