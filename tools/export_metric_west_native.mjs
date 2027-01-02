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
const scene=new T.Scene(),ctrl=preparePalaceV37({textures:pm,cleanMineral:clean}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:clean}),group=createHeritage(scene,{texturePath:'./private-assets/heritage-v7/texture',bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:()=>0,nanjingHotelStudy:controller.factory,palaceSurveyV76:true});
const bytes=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),image='palace-survey-light-v83-denoised-assets/'+pins.texture;if(sha(fs.readFileSync(image))!==pins.sha256)throw Error('V85 image pin');const lt=tex(image,pins.width,pins.height);lt.channel=2;lt.colorSpace=T.NoColorSpace;
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const [cream,red,trim]=targets;let baked=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:lt,enabled:true});
const makeMaps=(path0,pin)=>Object.fromEntries(Object.entries(pin.files).map(([k,v])=>{const f=path.join(path0,v.file);if(sha(fs.readFileSync(f))!==v.sha256)throw Error('texture pin '+k);const t=tex(f,pin.width,pin.height);t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;return [k,t]}));
await bindPalaceBrick({group,pins:brickPins,targetPin:pins.target[0],textures:makeMaps('palace-brick-v1-assets',brickPins),enabled:true});attachSurveyCreamV79(group,{enabled:true});await attachSurveyCreamWarmPCW1(group,{enabled:true,mode:'dusk'});
const pcfMaps=makeMaps(pcfPath,pcfPins),pcf=await bindPalaceCeramicFasciaV1(group,pcfMaps,{enabled:true});group.userData.setNanjingHotelMode('dusk');

import {preparePalaceHeroExtensionV2} from '../palace-hero-extension-v2.js';


import {applyPalaceCornerPC1Core} from '../palace-corner-pc1.js';
import {palaceSurveyHeightV76 as H} from '../palace-survey-v76.js';
import {preparePeaceRetailV86} from '../peace-retail-v86.js';
import {preparePalaceLowerV94} from '../palace-lower-v94.js';
import {preparePeaceLowerReliefV1} from '../peace-lower-relief-v1.js';
import {preparePHB2ClayRelativeV1} from '../palace-phb2-clay-relative-v1.js';
import {addNanjingWestFacades,NANJING_WEST_FACADE_IDS} from '../nanjing-west-facades-v1.js';
import {addNanjingSouthFacades,NANJING_SOUTH_FACADE_IDS} from '../nanjing-south-facades-v1.js';
import {addJialingFacade} from '../jialing-facade-v1.js';
import {attachNo61RetailV1,NO61_SIGN_PIN} from '../no61-retail-v1.js';
import heritageSource from '../.slice-hn1/reference/bund-heritage-source.json' with {type:'json'};
import rootFrame from '../reference/bund-frame.json' with {type:'json'};
const core=applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade,h:H(28.7).y});
const prv=preparePeaceRetailV86({heritageGroup:group,parent:scene,worldEN,enabled:true,mode:'dusk'});
const lower=preparePalaceLowerV94({heritageGroup:group,parent:scene,enabled:false,mode:'dusk'});
const plr=preparePeaceLowerReliefV1({heritageGroup:group,parent:scene,worldEN,enabled:false});
const hero=await preparePalaceHeroExtensionV2(group,{enabled:true});
const pcr=await preparePHB2ClayRelativeV1(hero);pcr.setEnabled(true);
lower.setEnabled(true);plr.setEnabled(true);
const mineral={map:clean.color,normalMap:clean.normal,roughnessMap:clean.roughness};
const terrainPlan={landGrade:()=>0};
const north=addNanjingWestFacades(scene,{terrainPlan,enabled:true,mineralMaps:mineral});
const south=addNanjingSouthFacades(scene,{terrainPlan,enabled:true,mineralMaps:mineral});
const jialing=addJialingFacade(scene,{terrainPlan,enabled:true,mineralMaps:mineral,plinthMaps:mineral});
const sign=tex(NO61_SIGN_PIN.path);sign.colorSpace=T.SRGBColorSpace;
const no61=attachNo61RetailV1(south,{terrainPlan,signTexture:sign});no61.setEnabled(true);
for(let f of [group.userData.setV9Mode,group.userData.setCustomsMode,group.userData.setNanjingHotelMode,north.setMode,south.setMode,jialing.setMode,no61.setMode,lower.setMode,prv.setMode])f?.('dusk');
scene.updateMatrixWorld(true);
const [out]=process.argv.slice(2);if(!out)throw Error('usage output-directory (run from exact native runtime cwd)');fs.mkdirSync(path.join(out,'geometry'),{recursive:true});
const ids=[...heritageSource.buildings.map(x=>String(x.id)),...NANJING_WEST_FACADE_IDS.map(String),...NANJING_SOUTH_FACADE_IDS.map(String),'1196704492'];
const unique=[...new Set(ids)],materials=[],meshes=[],matIds=new Map();
const [ae,as]=rootFrame.frame.anchorEN;let westMap=new Map(rootFrame.context.filter(x=>x.bank==='west').map(x=>[String(x.id),x]));if(unique.some(id=>!westMap.has(id)))console.warn('Missing old root context ID',unique.filter(id=>!westMap.has(id)));
const NM=new T.Matrix3(),P=new T.Vector3(),Q=new T.Vector3();let roots=[group,prv.group,lower.group,plr.group,north.group,south.group,jialing.group];
function visible(o){for(let q=o;q;q=q.parent)if(!q.visible)return false;return true;}
function nativeMap(t){if(!t)return null; t.updateMatrix?.();let source=t.image?.sourcePath??null;return {source,channel:t.channel??0,colorSpace:t.colorSpace,wrap:[t.wrapS,t.wrapT],matrix:t.matrix.toArray(),flipY:t.flipY!==false,missing:t.image?.missing??null};}
function addMat(m){if(matIds.has(m))return matIds.get(m);let id=materials.length;matIds.set(m,id);materials.push({id,name:m.name||'',type:m.type,key:m.customProgramCacheKey?.()??'',color:m.color?.toArray()??[1,1,1],roughness:m.roughness??1,metalness:m.metalness??0,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,side:m.side,emissive:m.emissive?.toArray()??[0,0,0],emissiveIntensity:m.emissiveIntensity??0,normalScale:m.normalScale?.toArray()??[1,1],clearcoat:m.clearcoat??0,clearcoatRoughness:m.clearcoatRoughness??0,transmission:m.transmission??0,ior:m.ior??1.5,maps:Object.fromEntries(['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','aoMap','lightMap'].map(k=>[k,nativeMap(m[k])]))});return id;}
function save(id,k,a){let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);let file='geometry/'+id+'-'+k+'.bin';fs.writeFileSync(path.join(out,file),b);return {file,bytes:b.byteLength,sha256:sha(b)};}
let total=0;
for(let root of roots){if(!root)continue;root.traverse(o=>{if(!o.isMesh||!visible(o))return;let g=o.geometry,A=g.attributes,idx=g.index?.array;if(Array.isArray(o.material))throw Error('unexpected multi-material source');if(!A.position||!A.normal)throw Error('missing source vertex attributes '+o.name);const N=A.position.count,tri=(idx?.length??N)/3;if(!Number.isInteger(tri))throw Error('native triangles malformed');let id=meshes.length,p=new Float32Array(N*3),n=new Float32Array(N*3);
 NM.getNormalMatrix(o.matrixWorld);
 for(let i=0;i<N;i++){P.fromBufferAttribute(A.position,i).applyMatrix4(o.matrixWorld);Q.fromBufferAttribute(A.normal,i).applyMatrix3(NM).normalize();p.set([ae-P.x,P.y,as-320-P.z],i*3);n.set([-Q.x,Q.y,-Q.z],i*3);}
 const uv={};for(let k of Object.keys(A).filter(x=>/^uv[0-9]*$/.test(x))){let q=A[k];if(q.itemSize!==2)throw Error('invalid source UV');uv[k]=save(id,k,new Float32Array(q.array));}
 let index=idx?save(id,'index',new Uint32Array(idx)):null;
 meshes.push({id,name:o.name||'heritage native batch',root:root.name,material:addMat(o.material),triangles:tri,vertices:N,position:save(id,'position',p),normal:save(id,'normal',n),index,uv});total+=tri;
 });}
const data={schema:1,sourceRoot:'V99 selected native source architecture (no pavement/crowds/vehicles)',axis:'absolute glTF E/up/S; Blender E/N/up on import',origin:heritageSource.origin,anchorEN:[ae,as],sourceIds:unique,sourceBuildings:unique.map(id=>({id,ring:westMap.get(id)?.ring??null,sourceGrade:westMap.has(id)?profile.grade(westMap.get(id).center[1]):null,exportGrade:0})),triangles:total,materials,meshes,sourceAudit:{core,phb2:hero.audit(),pcr:pcr.audit(),palaceLower:lower.audit(),peaceRetail:prv.audit(),peaceRelief:plr.audit(),north:north.stats,south:south.stats,jialing:jialing.stats,no61:no61.audit() },limitations:'Exact active native geometry with per-building rigid vertical datum normalization to the Phase2 flat mapped land zero (preserving all horizontal and relative vertical geometry), including all source heritage footprints and selected near neighbors. Base material coefficients and UVs exported; custom shader radiance/lightmaps not baked; GLB material conversion separate rights gate.'};
fs.writeFileSync(path.join(out,'native-scene.json'),JSON.stringify(data,null,2));console.log(JSON.stringify({triangles:total,meshes:meshes.length,materialCount:materials.length,sourceIds:unique,missing:[...missing]}));
