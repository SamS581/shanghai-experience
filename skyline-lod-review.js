import * as T from 'three';
import {prepareSkylineAtlasUpgrade,collectAtlasBindings,FULL_ATLAS} from './skyline-atlas-upgrade.js';
const params=new URLSearchParams(location.search),variant=params.get('lod')??'2048';
const pins={original:{url:'./private-assets/pudong-architectural-heroes-meshopt.glb',sha:'71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'},'2048':{url:'./artifacts/skyline-atlas-lod-2048.glb',sha:'274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9'},'3072':{url:'./artifacts/skyline-atlas-lod-3072.glb',sha:'27eaf6625986b4290eb83d7377e15df38140be5b0bbbc9acd8c71ba992f71d3d'}};
const pin=pins[variant];if(!pin)throw Error('Unknown LOD');
Object.assign(window,{PUDONG_PRIVATE_GLB_URL:pin.url,PUDONG_STATIC_CODECS_V31:true,PUDONG_SELECTIVE_BLOOM_V31:true,
PUDONG_CITY_REMEDIATOR:(city,sha)=>{if(sha!==pin.sha)throw Error('Exact skyline candidate SHA mismatch');return {sha,verified:true,scope:'Scoped east proof only; no Dongchang geometry change'};},
PUDONG_CONTEXT_TRIAL:true,PUDONG_RIVER_HEROES:true,PUDONG_ATMOSPHERE:true,PUDONG_ARCHITECTURAL_VARIANT:true,PUDONG_IFC_LIGHT_TRIAL:true,PUDONG_LOCAL_LIGHT_TRIAL:true,PUDONG_MULTICHART_TRIAL:true,PUDONG_SKY_STUDY:true,PUDONG_WATER_STUDY:true,PUDONG_DAY_BALANCE:true,PUDONG_BLUEHOUR_STUDY:true,PUDONG_CONTEXT_ARCHITECTURE:true,PUDONG_CFIC_TRIAL:true,PUDONG_RIVER_CHOP:true,PUDONG_BANK_LIFE:true,PUDONG_RIVER_HERO2:true,PUDONG_NIGHT_PANELS_URL:'./private-assets/pudong-night-panels.jpg',PUDONG_BANK_PLANTING_URL:'./private-assets/bank-tree-components.json'});
await import('./skyline-lod-preview-exact.js');
const R=window.pudongReview,{g,materialPairs}=window.skylineLODInternal;const tex=await g.parser.getDependency('texture',3),mats=new Set();
R.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))mats.add(m);});for(const [o,s,n] of materialPairs){mats.add(o.material);mats.add(s);mats.add(n);}
const bindings=collectAtlasBindings(mats,tex.source);if(bindings.length<13)throw Error('Missing complete native atlas material binding list');
const positions={bund:[14.216666666666669,7,1.65,95,5],south:[144.10447568369855,430,1.65,75,5],midriver:[340,285,1.65,85,7]};
let upgrade=null;
function capture(station,mode){const args=positions[station];if(!args)throw Error('Unknown station');return R.drawPose(...args,mode,51,4.2);}
async function full(){if(variant==='original')return {alreadyFull:true};if(upgrade)throw Error('Already upgraded');const before=R.renderer.info.memory.textures;upgrade=await prepareSkylineAtlasUpgrade({renderer:R.renderer,proxyTexture:tex,materials:[...mats],asset:{...FULL_ATLAS,path:'./artifacts/skyline-atlas-full-exact.jpg'},base:location.href});const staged=R.renderer.info.memory.textures;upgrade.commit();const afterBindings=collectAtlasBindings(mats,tex.source).length;return {before,staged,afterBindings,audit:upgrade.audit()};}
window.skylineLODReview={ready:true,variant,initial:{sha:pin.sha,dimensions:[tex.image.width,tex.image.height],bindings:bindings.length,uniqueTextures:new Set(bindings.map(b=>b.old)).size},capture,full,retire:()=>{if(!upgrade)return null;upgrade.retireProxy({allReferencesReplaced:collectAtlasBindings(mats,tex.source).length===0});return {audit:upgrade.audit(),textures:R.renderer.info.memory.textures};}};
