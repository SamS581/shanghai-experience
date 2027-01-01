// CPU inventory of actual existing east construction and material phase code.
// Root files read-only, real shaders/hooks and geometry; private images not
// decoded, placeholder Texture objects preserve distinct loader/source identity.
// Never merge based on source name, atlas reuse, or shader cache key alone.
import fs from 'node:fs/promises';import crypto from 'node:crypto';import path from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
const [rootArg,asset,out]=process.argv.slice(2),root=path.resolve(rootArg),imp=n=>import(pathToFileURL(path.join(root,n)).href);
const T=await imp('node_modules/three/build/three.module.js'),{GLTFLoader}=await imp('node_modules/three/examples/jsm/loaders/GLTFLoader.js'),{MeshoptDecoder}=await imp('node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'),{bundFrame:b,toWorld}=await imp('bund-frame.js');
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});globalThis.ProgressEvent=class ProgressEvent extends Event{constructor(t,p){super(t);Object.assign(this,p)}};
const {removeMappedDongchangProxy}=await imp('skyline-dongchang-remediator.js'),{suppressStaleContext}=await imp('pudong-stale-context.js'),{createContextArchitecture}=await imp('pudong-context-architecture.js'),{createBankLife,attachBankWash}=await imp('pudong-bank-life.js'),{addWaterfrontQuality}=await imp('.slice-components-waterfront-v3/pudong-waterfront-quality.js'),{addVentTowerV4}=await imp('.slice-components-waterfront-v4/pudong-vent-tower-v4.js'),{addSuperBrandMallV5}=await imp('.slice-components-waterfront-v7/pudong-superbrand-mall-v5.js'),{addAdjacentPodiumV6}=await imp('.slice-components-waterfront-v6/pudong-adjacent-podium-v6.js'),{addRiverWingV8}=await imp('.slice-components-waterfront-v81/pudong-riverwing-hotel-v8.js');
const {nightMaterial}=await imp('pudong-night-materials.js'),{architecturalGlazing}=await imp('pudong-architectural-glazing.js'),{attachBlueGlassCity,attachBlueGlassTower}=await imp('pudong-blueglass-v2.js'),{loadLocalPhotoLight,attachLocalPhotoLight}=await imp('pudong-local-photo-light.js'),{cficSurface}=await imp('pudong-cfic-study.js');
// Root browser bundler accepts historical bare JSON imports. Adapt only
// import syntax/path into temporary local Node modules; source unchanged.
async function adaptRootJsonModule(name,ref){
 const text=await fs.readFile(path.join(root,name),'utf8'),sourceHash=crypto.createHash('sha256').update(text).digest('hex');
 const adapted=text.replace("from 'three'","from '"+pathToFileURL(path.join(root,'node_modules/three/build/three.module.js')).href+"'").replace("from './reference/"+ref+"'","from '"+pathToFileURL(path.join(root,'reference',ref)).href+"' with {type:'json'}");
 const adaptedPath=path.join(path.dirname(path.resolve(out)),name.replace('.js','-node-adapter.mjs'));await fs.writeFile(adaptedPath,adapted);return {module:await import(pathToFileURL(adaptedPath).href),sourceHash};
}
const dayAdapt=await adaptRootJsonModule('pudong-day-color-balance.js','pudong-day-appearance.json'),blueAdapt=await adaptRootJsonModule('pudong-bluehour-study.js','pudong-twilight-appearance.json');const {applyDayColorBalance}=dayAdapt.module,{attachBlueHourLights,attachBlueHourShanghaiTower}=blueAdapt.module;
const dayBalanceSourceSHA=dayAdapt.sourceHash,blueHourSourceSHA=blueAdapt.sourceHash;
const origLoader=T.TextureLoader.prototype.loadAsync,origFetch=globalThis.fetch;let textureLoads=0;T.TextureLoader.prototype.loadAsync=async function(url){const t=new T.Texture({width:1,height:1});t.name=String(url);textureLoads++;return t;};
globalThis.fetch=async url=>{const s=String(url);if(!s.startsWith('./private-assets/')||!s.endsWith('.json'))throw Error('CPU material inventory tried unsupported fetch '+s);const j=await fs.readFile(path.join(root,s),'utf8');return{ok:true,json:async()=>JSON.parse(j)}};
const raw=await fs.readFile(asset),sha=crypto.createHash('sha256').update(raw).digest('hex');assert.equal(sha,'274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9');
const group=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')).scene;group.rotation.y=Math.PI;group.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);const scene=new T.Scene();scene.add(group);group.updateMatrixWorld(true);
const rem=removeMappedDongchangProxy(group,T,{apply:true,sourceSHA256:sha,allowAtlasProxy:true}),stale=suppressStaleContext(group);
const ifc=await new T.TextureLoader().loadAsync('./private-assets/ifc-night-panels-trial.jpg'),observed=await new T.TextureLoader().loadAsync('./private-assets/pudong-night-panels.jpg');ifc.colorSpace=observed.colorSpace=T.SRGBColorSpace;ifc.anisotropy=observed.anisotropy=4;
const localPhoto=await loadLocalPhotoLight('./private-assets/',true),phase={value:0},blueHour={value:0},pairs=[];
group.traverse(o=>{if(!o.isMesh)return;let m=o.material;if(m.name==='Dusk bays 965004738'){o.material=cficSurface(m.clone(),phase);return;}
 if(m.name==='Shanghai Tower parametric curtain wall'){o.material=attachLocalPhotoLight(architecturalGlazing(m,phase,!!ifc),m.name,localPhoto,phase);applyDayColorBalance(o.material,m.name,phase);attachBlueHourShanghaiTower(o.material,blueHour);attachBlueGlassTower(o.material,blueHour);return;}
 if(m.name.startsWith('Dusk planting'))o.visible=false;
 if(m.name==='Distant unobserved bays'){// Root private contextMaterial is not exported; conservatively mark custom, never infer equivalent to other material.
  m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=> 'inferred-context-grid-v1';m.needsUpdate=true;
 }
 if(m.userData.observedTint){m.color.fromArray(m.userData.observedTint);m.emissive.fromArray(m.userData.observedTint);m.emissiveIntensity=.25}
 const n=nightMaterial(m,null,observed,true,ifc);attachBlueHourLights(n,m.name,blueHour);attachBlueGlassCity(n,m.name,blueHour);attachBankWash(n,m.name);applyDayColorBalance(m,m.name,phase);pairs.push([o,m,attachLocalPhotoLight(n,m.name,localPhoto,n.userData.neonPhase)]);
});
const context=createContextArchitecture(scene,group),bankLife=createBankLife(scene,group),waterfront=await addWaterfrontQuality(scene,group,{atlasURL:'./private-assets/pudong-waterfront-globes-v3.png'}),vent=await addVentTowerV4(scene,group),mall=await addSuperBrandMallV5(scene,group,{darkMedia:true}),adjacent=addAdjacentPodiumV6(scene,group),riverWing=await addRiverWingV8(scene,group,{coherent:true});
T.TextureLoader.prototype.loadAsync=origLoader;globalThis.fetch=origFetch;
scene.updateMatrixWorld(true);const all=[];scene.traverse(o=>{if(o.isMesh)all.push(o);});
const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;},objs=all.filter(visible);
const per={};
function phaseMode(mode){phase.value=mode==='night'?1:mode==='dusk'?.48:0;blueHour.value=mode==='dusk'?1:0;for(const x of [context,bankLife,waterfront,vent,mall,adjacent,riverWing])x.setMode?.(mode);
 for(const [o,m,n] of pairs){const dusk=mode==='dusk';o.material=mode==='day'?m:n;n.userData.neonPhase.value=dusk?(n.userData.nightStyle===1?.36:.52):1;n.color.copy(m.color).multiplyScalar(dusk?.84:.55);}
}
// Material equivalence includes texture identity/sampler transforms and all scalar
// own render-state values; custom hooks disqualify distinct identity equivalence.
function plainHook(m){return m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey&&m.onBeforeRender===T.Material.prototype.onBeforeRender;}
function state(m){
 const q={type:m.type,defaultHooks:plainHook(m)};for(const [k,v] of Object.entries(m)){
  if(['id','uuid','name','version','userData','_listeners','defines'].includes(k))continue;
  if(v===null||typeof v==='string'||typeof v==='number'||typeof v==='boolean')q[k]=v;
  else if(v?.isColor||v?.isVector2||v?.isVector3||v?.isVector4||v?.isEuler)q[k]=v.toArray();
  else if(v?.isTexture)q[k]={id:v.id,source:v.source?.id,colorSpace:v.colorSpace,mapping:v.mapping,wrapS:v.wrapS,wrapT:v.wrapT,minFilter:v.minFilter,magFilter:v.magFilter,anisotropy:v.anisotropy,flipY:v.flipY,format:v.format,type:v.type,repeat:v.repeat.toArray(),offset:v.offset.toArray(),center:v.center.toArray(),rotation:v.rotation,channel:v.channel,matrixAutoUpdate:v.matrixAutoUpdate,matrix:v.matrix.toArray(),generateMipmaps:v.generateMipmaps};
 }
 return JSON.stringify(q);
}
function geomSig(o){const g=o.geometry;return JSON.stringify({attrs:Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,[a.array.constructor.name,a.itemSize,a.normalized,a.isInterleavedBufferAttribute?a.data.stride:null,a.isInterleavedBufferAttribute?a.offset:null]])),index:g.index?.array.constructor.name??'none',groups:g.groups.length,drawRange:g.drawRange});}
function staticOK(o){const m=o.material,g=o.geometry;return !o.isInstancedMesh&&!o.isSkinnedMesh&&!o.isBatchedMesh&&o.children.length===0&&!Array.isArray(m)&&m&&!m.transparent&&m.depthTest&&m.depthWrite&&!m.wireframe&&!(m.transmission>0)&&!m.displacementMap&&!g.groups.length&&!Object.keys(g.morphAttributes??{}).length&&o.onBeforeRender===T.Object3D.prototype.onBeforeRender&&o.onBeforeShadow===T.Object3D.prototype.onBeforeShadow;}
function transformSig(o){return JSON.stringify({parent:o.parent.uuid,matrix:o.matrixWorld.elements,renderOrder:o.renderOrder,castShadow:o.castShadow,receiveShadow:o.receiveShadow,layers:o.layers.mask,frustumCulled:o.frustumCulled,attributes:geomSig(o)});}
const info=new Map();for(const o of objs){if(Array.isArray(o.material))continue;info.set(o,{name:o.name||'(unnamed)',parent:o.parent?.name??'',triangles:(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1),static:staticOK(o),transform:transformSig(o),modes:[]});}
for(const mode of ['day','dusk','night']){phaseMode(mode);for(const [o,z] of info){const m=o.material;z.modes.push({mode,id:m.id,name:m.name,plain:plainHook(m),signature:state(m),programKey:m.customProgramCacheKey()});}}
function groups(key){const map=new Map();for(const [o,z] of info){if(!z.static)continue;const k=key(z);if(k===null)continue;const a=map.get(k)??[];a.push(o);map.set(k,a);}return [...map.values()].filter(a=>a.length>1);}
const identical=groups(z=>z.modes.map(m=>m.id).join('/')),sameTransform=groups(z=>z.modes.map(m=>m.id).join('/')+'|'+z.transform),
 stateEquivalent=groups(z=>z.modes.every(m=>m.plain)?z.modes.map(m=>m.signature).join('/')+'|'+z.transform:null).filter(a=>new Set(a.map(o=>info.get(o).modes.map(m=>m.id).join('/'))).size>1);
const S=(a)=>a.map(o=>({name:info.get(o).name,parent:info.get(o).parent,triangles:info.get(o).triangles,materials:info.get(o).modes.map(x=>x.name)}));
const viewDefs=[{id:'v42-nanjingStart',en:[-157.1615090275173,-119.60254962969637],az:78,el:4,h:1.5200000047683715,wet:true},{id:'v42-nanjingMid',en:[-118.06163622111475,-128.04055570477962],az:80,el:4,h:1.5380000039935093,wet:true},{id:'reveal',en:b.stations.reveal,az:95,el:6,h:1.65,wet:false},{id:'ferryNorth',en:b.stations.ferry_midpoint,az:5,el:5,h:1.65,wet:false},{id:'ferrySouth',en:b.stations.ferry_midpoint,az:170,el:5,h:1.65,wet:false},{id:'dongchang',en:b.stations.dongchang_terminal,az:35,el:10,h:1.65,wet:false}];
const camera=new T.PerspectiveCamera(51,1280/720,.08,18000),views=[];
for(const v of viewDefs)for(const mode of ['direct','river-reflection',...(v.wet?['wet-stone-reflection']:[])]){
 const plane=mode==='river-reflection'?-3.63:mode==='wet-stone-reflection'?-.109:null;const h=plane===null?v.h:2*plane-v.h,el=plane===null?v.el:-v.el,az=v.az*Math.PI/180,pi=el*Math.PI/180;
 camera.position.set(...toWorld(...v.en,h));camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(pi),Math.sin(pi),Math.cos(az)*Math.cos(pi))));camera.updateMatrixWorld(true);const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const seen=new Set(objs.filter(o=>f.intersectsObject(o)));const savings=gs=>gs.reduce((n,a)=>n+Math.max(0,a.filter(o=>seen.has(o)).length-1),0);
 views.push({view:v.id,pass:mode,visibleMeshDrawEstimate:seen.size,visibleTriangles:[...seen].reduce((n,o)=>n+(info.get(o)?.triangles??0),0),sameMaterialIdentityUpperBoundSavings:savings(identical),sameMaterialSameTransformSavings:savings(sameTransform),distinctPlainEquivalentSameTransformSavings:savings(stateEquivalent)});
}
const report={status:'CPU-only source palette/geometry/draw opportunity diagnostic, not actual GPU draw count or material-equivalence render proof',sourceProxySHA:sha,dayBalanceSourceSHA,blueHourSourceSHA,rootScope:'actual V44 east source, ordered suppressions, actual generated architecture/waterfront/vent/mall/adjacent/riverwing and bank-life. Parent prior-bank planting and west scene not included.',textureLoads,modes:['day','dusk','night'],sourceNativeMeshes:107,visibleAllEastMeshes:objs.length,staticEligible: [...info.values()].filter(z=>z.static).length,materialIdentitiesByMode:['day','dusk','night'].map((m,i)=>({mode:m,count:new Set([...info.values()].map(z=>z.modes[i].id)).size})),customHookMaterialCountByMode:['day','dusk','night'].map((mode,i)=>({mode,count:new Set([...info.values()].map(x=>x.modes[i]).filter(x=>!x.plain).map(x=>x.id)).size})),sameIdentityAcrossModes:identical.map(S),sameIdentitySameTransformAcrossModes:sameTransform.map(S),distinctPlainEquivalentSameTransformAcrossModes:stateEquivalent.map(S),views,limitations:'Texture bytes not decoded; identity and sampler state preserved using same source loader/cache behavior or conservative separate placeholders. Private contextMaterial closure marked custom instead of simulated. Distinct custom hooks never considered equivalent, even if same atlas or program key. Cross-transform groups are theoretical ideal draws only, may use local position/modelMatrix shader and need actual exact visual+ray gate; no merge implemented.'};
await fs.writeFile(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({visible:report.visibleAllEastMeshes,static:report.staticEligible,materials:report.materialIdentitiesByMode,custom:report.customHookMaterialCountByMode,identityGroups:report.sameIdentityAcrossModes,exactGroups:report.sameIdentitySameTransformAcrossModes,plainGroups:report.distinctPlainEquivalentSameTransformAcrossModes,views},null,2));
