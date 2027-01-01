import {createLightingEnvironmentBinding} from './tools/shared-mode-environments.js';
import * as T from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { N8AOPass } from 'n8ao';
import { installSkyBloomMaskV30 } from './sky-bloom-mask-v30.js';

const fraction={day:.45,dusk:.45,night:.30};
const nativeHemi=T.ShaderChunk.lights_pars_begin;
function replaceHemiChunk(){
 const first='return irradiance;';
 const second='return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;';
 const start=nativeHemi.indexOf('vec3 getHemisphereLightIrradiance(');
 if(start<0||!nativeHemi.slice(start).includes(first)||!nativeHemi.includes(second))throw Error('Pinned r188 hemispheric shader changed');
 return nativeHemi.slice(0,start)+nativeHemi.slice(start).replace(first,'return irradiance * v30HemiRetain;').replace(second,second.replace(';',' * v30HemiRetain;'));
}
const patchedHemi=replaceHemiChunk();

export function selectPhysicalTargets(scene,roots){
 const candidates=new Set(),selectedMeshes=new Set(),rootByMesh=new Map();
 for(const root of roots.filter(Boolean))root.traverse(o=>{if(o.isMesh){selectedMeshes.add(o);rootByMesh.set(o,root);for(const m of [].concat(o.material??[]))if(m?.isMeshStandardMaterial&&!m.transparent&&!m.alphaTest&&!m.envMap&&!m.lightMap&&!(m.transmission>0)&&!m.userData?.sourceBaked) candidates.add(m);}});
 // A material shared outside the local authored groups is not a safe target.
 scene.traverse(o=>{if(o.isMesh&&!selectedMeshes.has(o))for(const m of [].concat(o.material??[]))candidates.delete(m);});
 const records=[...candidates].map(m=>({m,envMap:m.envMap,envIntensity:m.envMapIntensity,compile:m.onBeforeCompile,cache:m.customProgramCacheKey,retain:{value:1},enabled:false}));
 return {records,selectedMeshes,rootByMesh};
}
function enableRecord(x,env,retain){
 const m=x.m; x.retain.value=retain;
 if(!x.enabled){
  m.onBeforeCompile=function(shader,renderer){
   x.compile?.call(this,shader,renderer);
   if(!shader.fragmentShader.includes('#include <lights_pars_begin>'))throw Error('V30 target native light chunk missing');
   shader.uniforms.v30HemiRetain=x.retain;
   shader.fragmentShader=shader.fragmentShader.replace('#include <lights_pars_begin>','uniform float v30HemiRetain;\n'+patchedHemi);
   // Existing V9 local authored sky-fill term is also replaced proportionally,
   // avoiding duplicate indirect energy. No source-baked material selected.
   shader.fragmentShader=shader.fragmentShader.replace('v9SkyBounce*sky9*RECIPROCAL_PI','v9SkyBounce*sky9*RECIPROCAL_PI*v30HemiRetain');
  };
  m.customProgramCacheKey=function(){return x.cache?.call(this)+';v30-relative-ibl';};
  x.enabled=true;m.envMap=env;m.envMapIntensity=1;m.needsUpdate=true;
 }else if(m.envMap!==env){m.envMap=env;m.needsUpdate=true;}
}
function disableRecord(x){
 if(!x.enabled)return;const m=x.m;
 m.onBeforeCompile=x.compile;m.customProgramCacheKey=x.cache;m.envMap=x.envMap;m.envMapIntensity=x.envIntensity;x.retain.value=1;x.enabled=false;m.needsUpdate=true;
}
async function loadEnvironments(renderer,base){
 const pmrem=new T.PMREMGenerator(renderer),result={};
 try {
  // Only three current scene modes, not future Act 5 dial modes, are resident.
  for(const mode of ['day','dusk','night']){
   const source=await new HDRLoader().loadAsync(base+mode+'-relative.hdr');
   source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;
   const target=pmrem.fromEquirectangular(source);
   result[mode]=target;source.dispose();
  }
 }finally{pmrem.dispose();}
 return result;
}
export function setupPhysicalLightingV45(renderer,scene,camera,composer,renderPass,bloom,outputPass,sun,{enabled=false,observedSky=null}={}){
 if(!composer||!renderPass||!bloom||!outputPass)throw Error('Physical V30 needs native HDR composer');
 const ao=new N8AOPass(scene,camera,renderer.domElement.width,renderer.domElement.height);
 // Native pass replaces, never doubles, RenderPass. Single linear output.
 Object.assign(ao.configuration,{gammaCorrection:false,halfRes:true,aoRadius:.65,aoSamples:12,denoiseSamples:4,denoiseIterations:2,denoiseRadius:7,distanceFalloff:.8,intensity:1.1,accumulate:false,transparencyAware:false,depthMips:true});
 ao.autoDetectTransparency=false;ao.enabled=false;
 composer.insertPass(ao,1);
 const skyMask=installSkyBloomMaskV30(composer,bloom,()=>ao.enabled?ao.beautyRenderTarget.depthTexture:null);
 const physicalSun=new SunLight(sun.color,sun.intensity);physicalSun.visible=false;physicalSun.castShadow=false;
 physicalSun.shadow.mapSize.set(2048,2048);physicalSun.shadow.camera.far=65;physicalSun.shadow.camera.near=.5;physicalSun.shadow.normalBias=.012;physicalSun.shadow.bias=-.00004;physicalSun.shadow.radius=1.5;
 scene.add(physicalSun);
 let selected={ibl:enabled,ao:enabled,sun:enabled,bloom:enabled}, mode='dusk',envs=null,environmentBinding=null,targets=null,shadowRecords=[],lastModeParams=null;
 const previousShadow={enabled:renderer.shadowMap.enabled,type:renderer.shadowMap.type,autoUpdate:renderer.shadowMap.autoUpdate};
 const originalSunVisible=sun.visible;
 const originalBloomThreshold=bloom.threshold;
 function apply(){
  const shadow=selected.sun&&mode==='day';
  renderer.shadowMap.enabled=shadow||previousShadow.enabled;
  renderer.shadowMap.type=shadow?T.PCFShadowMap:previousShadow.type;
  renderer.shadowMap.autoUpdate=shadow||previousShadow.autoUpdate;
  physicalSun.visible=shadow;physicalSun.castShadow=shadow;sun.visible=shadow?false:originalSunVisible;
  physicalSun.position.copy(sun.position);physicalSun.color.copy(sun.color);physicalSun.intensity=sun.intensity;
  for(const x of shadowRecords){
   x.o.castShadow=shadow?x.castCandidate:x.castPrior;
   x.o.receiveShadow=shadow?true:x.receivePrior;
  }
  if(targets&&envs){
   const target=selected.ibl?environmentBinding.requireMode(mode):null;
   for(const x of targets.records)if(selected.ibl)enableRecord(x,target.texture,1-fraction[mode]);else disableRecord(x);
  }
  ao.enabled=!!selected.ao;renderPass.enabled=!ao.enabled;
  if(selected.bloom){
   // Actual swatch validation showed small facade patches are contaminated
   // by nonselective bright surroundings at .52; day needs no bloom.
   bloom.enabled=mode!=='day';bloom.strength=mode==='night'?.27:.14;bloom.threshold=1.12;
  }else if(lastModeParams){
   bloom.enabled=true;bloom.strength=lastModeParams.strength;bloom.threshold=originalBloomThreshold;
  }
  skyMask.setEnabled(!!selected.bloom||!!observedSky&&mode==='dusk');
 }
 return {
  async register(roots,ground,{sharedEnvironments=null}={}){
   if(environmentBinding)throw Error('Physical lighting already registered');
   targets=selectPhysicalTargets(scene,roots);
   shadowRecords=[...targets.selectedMeshes].filter(o=>o.geometry&&!o.material?.transparent).map(o=>({
     o,castPrior:o.castShadow,receivePrior:o.receiveShadow,
     // Ground need not cast into itself; alpha-tested foliage shadow overdraw
     // is intentionally omitted from this first daylight contact study.
     castCandidate:targets.rootByMesh.get(o)!==ground&&!([] .concat(o.material).some(m=>m?.alphaTest>0||m?.transparent))
   }));
   environmentBinding=createLightingEnvironmentBinding(sharedEnvironments?{shared:sharedEnvironments}:{loadOwned:()=>loadEnvironments(renderer,'./private-assets/lighting-v30/derived/')});envs=await environmentBinding.initialize();
   apply();return this.audit();
  },
  setMode(x){if(targets&&envs&&selected.ibl)environmentBinding.requireMode(x);mode=x;lastModeParams={strength:mode==='night'?.27:mode==='dusk'?.14:.04};apply();},
  setOptions(options){const next={...selected,...options};if(targets&&envs&&next.ibl)environmentBinding.requireMode(mode);selected=next;apply();return this.audit();},
  audit(){return {options:{...selected},mode,environmentBinding:environmentBinding?.audit()??null,environmentMaps:envs?Object.fromEntries(Object.entries(envs).map(([k,t])=>[k,{width:t.width,height:t.height,format:t.texture.type}])):{},materials:targets?.records.length??0,activeMaterials:targets?.records.filter(x=>x.enabled).length??0,rootShadowTargets:shadowRecords.length,shadowCasters:shadowRecords.filter(x=>x.o.castShadow).length,shadowMapEnabled:renderer.shadowMap.enabled,sun:physicalSun.visible?{cascades:2,far:physicalSun.shadow.camera.far,mapSize:physicalSun.shadow.mapSize.toArray(),normalBias:physicalSun.shadow.normalBias}:null,ao:ao.enabled?{samples:ao.configuration.aoSamples,halfRes:ao.configuration.halfRes,radius:ao.configuration.aoRadius,intensity:ao.configuration.intensity,gammaCorrection:ao.configuration.gammaCorrection}:null,bloom:{enabled:bloom.enabled,threshold:bloom.threshold,strength:bloom.strength,depthMask:skyMask.audit()},preservedGlobalEnvironment:scene.environment===null};},
  dispose(){selected={ibl:false,ao:false,sun:false,bloom:false};apply();environmentBinding?.dispose();ao.dispose();composer.removePass(ao);physicalSun.dispose();scene.remove(physicalSun);}
 };
}
