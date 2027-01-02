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
const api=await preparePalaceHeroExtensionV2(group,{enabled:true});scene.updateMatrixWorld(true);
const [sourceScene,pinOutput]=process.argv.slice(2);if(!sourceScene||!pinOutput)throw Error('usage sourceScene.json output.json; run from native runtime cwd');const source=JSON.parse(fs.readFileSync(sourceScene));const ids=[19,20,25,26,116,117,48,53,64,78,79,83,87,88],rows=[];let origin=new T.Vector3(...source.frame.origin),NM=new T.Matrix3(),P=new T.Vector3(),Q=new T.Vector3();
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
for(let id of ids){let s=source.meshes.find(m=>m.id===id),matches=[];group.traverse(o=>{if(!o.isMesh||!visible(o)||Array.isArray(o.material))return;let g=o.geometry,idx=g.index?.array,A=g.attributes,N=idx?.length??A.position.count;if(N!==s.triangles*3)return;let pos=new Float32Array(N*3),n0=new Float32Array(N*3),n1=new Float32Array(N*3),n2=new Float32Array(N*3);NM.getNormalMatrix(o.matrixWorld);for(let j=0;j<N;j++){let i=idx?idx[j]:j;P.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld);pos.set([P.x-origin.x,-(P.z-origin.z),P.y],j*3);Q.fromBufferAttribute(A.normal,i);n2.set([Q.x,-Q.z,Q.y],j*3);Q.applyMatrix3(NM);n0.set([Q.x,-Q.z,Q.y],j*3);Q.normalize();n1.set([Q.x,-Q.z,Q.y],j*3);}if(hash(pos)!==s.positions.sha256)return;let normalMode=hash(n1)===s.normals.sha256?'normalize':hash(n0)===s.normals.sha256?'raw':hash(n2)===s.normals.sha256?'raw-direct':'mismatch';matches.push({id,name:o.name,normalMode,meshKey:o.material.customProgramCacheKey(),materialName:o.material.name,roughness:o.material.roughness,metalness:o.material.metalness,maps:[o.material.map?.channel??null,o.material.normalMap?.channel??null],visibleSharedMaterialCount:group.children.filter(x=>x.isMesh&&visible(x)&&x.material===o.material).length,matrixWorld:o.matrixWorld.toArray(),rawNormalSha:hash(n2),geometryAttributes:Object.keys(A),positionSha:s.positions.sha256,normalSha:s.normals.sha256});});rows.push({id,matches});}
fs.writeFileSync(pinOutput,JSON.stringify(rows,null,2));console.log(JSON.stringify(rows));
