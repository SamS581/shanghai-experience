import * as T from 'three';
import manifest from './reference/texture-source-sharing-v1-verified.json' with {type:'json'};
import {createImmutableTexturePool,verifyTextureAssets,gpuTextureKey,ordinaryImageTexture,normalizedAssetURL} from './texture-source-sharing.js';
import {createHeritage} from './.slice-components-v10/heritage-geometry.js';
import {createHeritageGround} from './.slice-components-v6/heritage-ground.js';
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';
import {createJoinedTerrainPlan,boundedProfile} from './joined-terrain.js';
import {buildSouthernContextF03C} from './.slice-components-f03c/southern-context.js';
import {addWestContext} from './act34-west-context.js';
import {buildConnectorF03} from './.slice-components-f03b/connector-world.js';
import {centerAtSouthing} from './.slice-components-f03b/connector-route.js';
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'};
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {toWorld} from './bund-frame.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(renderer.domElement);
const base=location.href,verified=await verifyTextureAssets(manifest,{base}),textures='./private-assets/heritage-v7/texture';
const controls=await (await fetch('./private-assets/heritage-v6/v4-sources/street-controls.json')).json(),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite));
const profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
function collect(scene){let mats=new Set(),tex=new Set(),geo=new Set(),meshes=0,triangles=0;scene.traverse(o=>{if(o.isMesh){meshes++;geo.add(o.geometry);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;for(const m of [].concat(o.material||[])){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v);for(const u of Object.values(m.uniforms??{}))if(u?.value?.isTexture)tex.add(u.value);}}});return {mats,tex,geo,meshes,triangles};}
function auditRefs(refs){
 let textureSources=new Map(),eligibleGpu=new Set(),eligibleBytes=new Map(),allGpu=new Set(),active=0,activeEligible=0,eligible=0;
 for(const t of refs.tex){
  const p=renderer.properties.get(t),gpu=p.__webglTexture;if(gpu){allGpu.add(gpu);active++;}
  if(!ordinaryImageTexture(t))continue;const u=normalizedAssetURL(t.image.currentSrc||t.image.src,base);if(!verified.has(u))continue;eligible++;let keys=textureSources.get(t.source);if(!keys)textureSources.set(t.source,keys=new Set());keys.add(gpuTextureKey(t));if(gpu){eligibleGpu.add(gpu);activeEligible++;const w=t.image.naturalWidth,h=t.image.naturalHeight;let bytes=t.type===T.FloatType?16:t.type===T.HalfFloatType?8:4;eligibleBytes.set(gpu,Math.ceil(w*h*bytes*(t.generateMipmaps?4/3:1)));}
 }
 return {referencedTextureObjects:refs.tex.size,eligibleTextureObjects:eligible,eligibleSourceObjects:textureSources.size,eligibleSourceGPUKeys:[...textureSources.values()].reduce((n,k)=>n+k.size,0),uploadedTextureObjects:active,actualUniqueReferencedWebGLTextures:allGpu.size,uploadedEligibleTextureObjects:activeEligible,actualUniqueEligibleWebGLTextures:eligibleGpu.size,estimatedEligibleUploadedRGBABytes:[...eligibleBytes.values()].reduce((a,b)=>a+b,0),rendererAllocations:renderer.info.memory.textures};
}
const camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.05,3000),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let current=null;
async function build(enabled){
 if(current)throw Error('Dispose prior scoped scene before building next');
 const pool=createImmutableTexturePool(verified,{renderer,base,enabled});const uninstall=pool.install(T.TextureLoader);
 const scene=new T.Scene();scene.background=new T.Color(0x687d98);scene.fog=new T.FogExp2(0x687d98,.0007);
 const south=await buildSouthernContextF03C(scene,{mode:'dusk'});const west=addWestContext(scene,{terrainPlan,excludeIds:south.rootExcludeIds});
 const heritage=createHeritage(scene,{texturePath:textures,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s)});heritage.userData.setV9Mode?.('dusk');
 const ground=createHeritageGround(scene,textures,{wet:true,block3:true,street:profile});
 const connector=await buildConnectorF03(scene,{includeContext:false,includeTower:true,includeRail:true,includeDeck:true,startAtSouthing:270,includeSouthernHeroes:true});
 const sky=new T.HemisphereLight(0xc0d5ed,0x535151,1.65);scene.add(sky);const sun=new T.DirectionalLight(0xffdfb8,2.4);sun.position.set(-75,150,-65);scene.add(sun);
 const refs=collect(scene);const end=performance.now()+90000;
 while([...refs.tex].some(t=>t.image==null||(t.image instanceof HTMLImageElement&&!t.image.complete))){if(performance.now()>end)throw Error('Scoped material load timeout');await new Promise(r=>setTimeout(r,25));}
 if([...refs.tex].some(t=>t.image instanceof HTMLImageElement&&!t.image.naturalWidth))throw Error('Image decode failed');
 uninstall();scene.updateMatrixWorld(true);current={scene,ground,connector,refs,pool,enabled};return {enabled,geometry:{meshes:refs.meshes,triangles:refs.triangles,uniqueGeometries:refs.geo.size,materials:refs.mats.size},before:auditRefs(refs),pool:pool.audit()};
}
function draw(station){if(!current)throw Error('Build first');const {scene,ground,connector,refs,pool}=current;let en,bearing,elevation,floors;
 if(station==='heritage'){en=terrainPlan.center(7);bearing=270;elevation=7;floors=[ground];}else{const s=station==='southwest'?430:540;const p=centerAtSouthing(s);en=p.en;bearing=station==='southwest'?270:20;elevation=-3;floors=connector.floors;}
 ray.set(new T.Vector3(...toWorld(...en,8)),down);const hit=ray.intersectObjects(floors,true)[0];if(!hit)throw Error('Missing native floor');const eye=hit.point.y+1.65;camera.position.set(...toWorld(...en,eye));let a=bearing*Math.PI/180,e=elevation*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))));renderer.render(scene,camera);renderer.getContext().finish();return {station,worldEN:[...en,eye],nativeEyeHeight:1.65,bearing,elevation,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,inventory:auditRefs(refs)};
}
function dispose(){const {scene,refs,pool}=current,targets=new Set();scene.traverse(o=>{if(o.isReflector)targets.add(o.getRenderTarget());});const before=renderer.info.memory.textures;for(const t of refs.tex)if(!t.isRenderTargetTexture)t.dispose();const afterStatic=renderer.info.memory.textures,liveStatic=[...refs.tex].filter(t=>!t.isRenderTargetTexture&&renderer.properties.get(t).__webglTexture).length;for(const target of targets)target.dispose();const afterTargets=renderer.info.memory.textures;for(const m of refs.mats)m.dispose();for(const g of refs.geo)g.dispose();scene.clear();pool.release();renderer.renderLists.dispose();renderer.render(scene,camera);current=null;globalThis.gc?.();return {before,afterStatic,liveStatic,disposedReflectorTargets:targets.size,afterTargets,rendererAllocations:renderer.info.memory.textures,geometries:renderer.info.memory.geometries};}
window.textureScope={ready:true,verified:verified.size,build,draw,dispose};
