/** Exact native metric-source scene for independent Cycles look-development.
 * No browser, site-photo materials or generated hero geometry. Source textures
 * are referenced by SHA in owner-private export, not embedded in repository.
 */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {createHeritageGround} from '../.slice-components-v6/heritage-ground.js';
import {boundedProfile} from '../joined-terrain.js';
import {addNanjingApproachV40} from '../nanjing-approach-v40.js';
import {bindPalaceSurveyLightV80} from '../palace-survey-light-v80.js';
import {bindPalaceBrick,createMetricUV3} from '../palace-brick-v1.js';
import {attachSurveyCreamV79} from '../palace-survey-cream-v79.js';
import {attachSurveyCreamWarmPCW1} from '../palace-survey-cream-warm-v1.js';
import {bindPalaceCeramicFasciaV1,classifyFasciaPCF1,fasciaMaskPCF1} from '../palace-ceramic-fascia-v1.js';
import pins from '../reference/palace-survey-light-v85-pins.json' with {type:'json'};
import brickPins from '../reference/palace-brick-v1-pins.json' with {type:'json'};
import pcfPins from '../reference/palace-ceramic-fascia-v1-assets.json' with {type:'json'};
import evidence from '../reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
const pcfPath='palace-ceramic-fascia-v1-assets';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),hash=a=>sha(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
const imported=new Map(),missing=new Set();function tex(file,w=1,h=1){if(!fs.existsSync(file)){missing.add(file);return new T.Texture({width:w,height:h,sourcePath:null,missing:file});}const t=new T.Texture({width:w,height:h,sourcePath:file});return t;}
T.TextureLoader.prototype.load=function(file){return tex(file)};
const clean=Object.fromEntries(['color','normal','roughness'].map(k=>{const t=tex('hr2-materials/hr2-granite-'+k+'.png');t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return [k,t]}));
const pm=Object.fromEntries(['cream','clay','normal','roughness'].map(k=>{const t=tex('palace-v37-assets/'+k+'.webp',192,52);t.colorSpace=['cream','clay'].includes(k)?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return [k,t]}));
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),ctrl=preparePalaceV37({textures:pm,cleanMineral:clean}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:clean}),group=createHeritage(scene,{texturePath:'./private-assets/heritage-v7/texture',bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true});
const bytes=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),image='palace-survey-light-v83-denoised-assets/'+pins.texture;if(sha(fs.readFileSync(image))!==pins.sha256)throw Error('V85 image pin');const lt=tex(image,pins.width,pins.height);lt.channel=2;lt.colorSpace=T.NoColorSpace;
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const [cream,red,trim]=targets;let baked=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:lt,enabled:true});
const makeMaps=(path0,pin)=>Object.fromEntries(Object.entries(pin.files).map(([k,v])=>{const f=path.join(path0,v.file);if(sha(fs.readFileSync(f))!==v.sha256)throw Error('texture pin '+k);const t=tex(f,pin.width,pin.height);t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;return [k,t]}));
await bindPalaceBrick({group,pins:brickPins,targetPin:pins.target[0],textures:makeMaps('palace-brick-v1-assets',brickPins),enabled:true});attachSurveyCreamV79(group,{enabled:true});await attachSurveyCreamWarmPCW1(group,{enabled:true,mode:'dusk'});
const pcfMaps=makeMaps(pcfPath,pcfPins),pcf=await bindPalaceCeramicFasciaV1(group,pcfMaps,{enabled:true});group.userData.setNanjingHotelMode('dusk');

import {preparePalaceHeroExtensionV2} from '../palace-hero-extension-v2.js';
const hero=await preparePalaceHeroExtensionV2(group,{enabled:true});scene.updateMatrixWorld(true);

import assert from 'node:assert/strict';
import {installFDT1,makeFDT1Textures,sampleFDT1View,sampleFDT1} from '../nanjing-facade-daylight-v1.js';
import p from '../reference/nanjing-facade-daylight-v1-pins.json' with {type:'json'};
const asset=process.env.FDT1_ASSET_DIR||'nanjing-facade-daylight-v1-assets';
const G=new Uint8Array(fs.readFileSync(path.join(asset,p.atlas.geometry.name))),B=new Uint8Array(fs.readFileSync(path.join(asset,p.atlas.transport.name)));
assert.equal(sha(G),p.atlas.geometry.sha256);assert.equal(sha(B),p.atlas.transport.sha256);
let points=JSON.parse(fs.readFileSync(path.join(asset,'validation-rays.json'))).samples;
let maxErr=0; for(let q of points){let v=p.views[q.view],o=((q.ij[1]+v.atlasOrigin[1])*p.atlas.width+q.ij[0]+v.atlasOrigin[0])*4, a=sampleFDT1View({geometry:G,transport:B,view:v,point:q.point,normal:q.normal,id:q.id});assert.equal(B[o+2],q.id);let sunC=(B[o+3]>>>4)/15,skyC=(B[o+3]&15)/15;let exact=[sunC*(1-B[o]/255),skyC*(1-B[o+1]/255),sunC,skyC];for(let j=0;j<4;j++)maxErr=Math.max(maxErr,Math.abs(a[j]-exact[j]));assert.ok(maxErr<.002,JSON.stringify({q,a,exact,maxErr}));let neutral=sampleFDT1View({geometry:G,transport:B,view:v,point:q.point,normal:q.normal,id:255});assert.deepEqual(neutral,[0,0,0,0]);let far=new T.Vector3(...q.point).addScaledVector(new T.Vector3(...v.N),10).toArray();assert.deepEqual(sampleFDT1View({geometry:G,transport:B,view:v,point:far,normal:q.normal,id:q.id}),[0,0,0,0]);let val=sampleFDT1({geometry:G,transport:B,point:q.point,normal:q.normal,id:q.id,face:v.face});assert.ok(val.direct>=0&&val.direct<=1&&val.sky>=.28-1e-8&&val.sky<=1);}
let all=new Map();group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)){let m=o.material;all.set(m,{m,old:m.onBeforeCompile,key:m.customProgramCacheKey,geometry:o.geometry,maps:[m.map,m.normalMap,m.roughnessMap,m.lightMap]});}});
const api=await installFDT1(group,makeFDT1Textures(G,B));
assert.equal(api.audit().sourceReceivers.length,14);assert.equal(api.audit().active,false);
api.setMode('day');api.setOptions({direct:true});let changed=[...all.values()].filter(r=>r.m.onBeforeCompile!==r.old);assert.equal(changed.length,14);
function compiled(m){let z={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};m.onBeforeCompile(z,null);return z;}
for(let r of changed){let s=compiled(r.m);assert.equal(s.uniforms.fdtDirectOn.value,1);assert.equal(s.uniforms.fdtSkyOn.value,0);assert.ok(s.fragmentShader.includes('!defined(USE_SHADOWMAP)'));assert.ok(s.fragmentShader.includes('groundColor, hemisphereLights[ i ].skyColor*fdtScale.y'));assert.deepEqual([r.m.map,r.m.normalMap,r.m.roughnessMap,r.m.lightMap],r.maps);}
api.setOptions({direct:false,sky:true});for(let r of changed){let s=compiled(r.m);assert.equal(s.uniforms.fdtDirectOn.value,0);assert.equal(s.uniforms.fdtSkyOn.value,1);}
api.setMode('dusk');assert.ok(api.audit().sourceCallbackRestored);for(let r of changed){assert.equal(r.m.onBeforeCompile,r.old);assert.equal(r.m.customProgramCacheKey,r.key);}
api.setMode('night');assert.ok(api.audit().sourceCallbackRestored);api.setMode('day');assert.ok(api.audit().active);api.setOptions({direct:true,sky:true});for(let r of changed){let s=compiled(r.m);assert.equal(s.uniforms.fdtDirectOn.value,1);assert.equal(s.uniforms.fdtSkyOn.value,1);}
api.setOptions({});assert.ok(api.audit().sourceCallbackRestored);api.dispose();
console.log(JSON.stringify({nativePoints:points.length,maxDepthNormalPinnedLookupError:maxErr,...api.audit(),shaderCallbacksCompared:changed.length,exactNonDayOriginal:true,changedSourceGeometry:false}));
