import {prepareFerryCabinPhysical} from './ferry-cabin-physical-v1.js';
import {prepareFerryCabinPhysical as prepareFerryCabinPhysicalV2} from './ferry-cabin-physical-v2.js';
import {prepareFerryCabinLookdev} from './ferry-cabin-lookdev-v1.js';
import {prepareFerryLowerUpholstery} from './ferry-lower-upholstery-v1.js';
import {prepareFerryUpperSkylight} from './ferry-upper-skylight-v1.js';
import {preparePeaceRetailV86} from './peace-retail-v86.js';
import {attachStreetCanyonLightV1} from './street-canyon-light-v1.js';
let streetCanyon=null,streetCanyonError=null;
import surveyDenoisedPins from './reference/palace-survey-light-v85-pins.json' with {type:'json'};
import {prepareFerryCentralMuseum} from './ferry-central-museum-v1.js';
import {prepareFerryRingRail} from './ferry-ring-rail-v1.js';
import {preparePalaceSurveyLightV80} from './palace-survey-light-v80.js';
import surveyLightPins from './reference/palace-survey-light-v80-pins.json' with {type:'json'};
import {attachSurveyCreamWarmPCW1} from './palace-survey-cream-warm-v1.js';
import surveyCreamPins from './reference/palace-survey-v76-cream-pins.json' with {type:'json'};
import {attachSurveyCreamV79} from './palace-survey-cream-v79.js';
import {installSourceDepthRange} from './source-depth-range-v1.js';
import {addNativeStreetLifeV74} from './heritage-people-v74.js';
import {addNativeStreetLifeV79} from './heritage-people-v79.js';
import {v74TexturePin,v74ProjectedHeightPx} from './heritage-people-v74-texture-tier.js';
import {v79TexturePin} from './heritage-people-v79-texture-tier.js';
import {preparePeaceCentralVestibule} from './peace-central-vestibule-v75.js';
import {preparePalaceGrazingV1} from './palace-grazing-v1.js';
import {palaceSurveyHeightV76} from './palace-survey-v76.js';
import {preparePalaceRetailDisplayV1} from './palace-retail-display-v1.js';
import {createPeaceLowerProbe,peaceLowerProbeAnchor} from './peace-lower-probe-v70.js';
import {preparePalaceRetailTransomV1} from './palace-retail-transom-v1.js';
import {attachNanjingContinuationLightrowV71} from './nanjing-continuation-lightrow-v71.js';
import {JIALING_FACADE_IDS,addJialingFacade} from './jialing-facade-v1.js';
import {attachNo61RetailV1,loadNo61SignV1} from './no61-retail-v1.js';
import {attachWestDuskPaletteV66} from './west-dusk-palette-v66.js';
import {addStreetLifeV61} from './heritage-people-v70.js';
import v64IndexPin from './reference/heritage-far-v64-pins.json' with {type:'json'};
import {addNanjingSouthFacades,NANJING_SOUTH_FACADE_IDS} from './nanjing-south-facades-v1.js';
import {addNanjingWestFacades,NANJING_WEST_FACADE_IDS} from './nanjing-west-facades-v1.js';
import {addWestTerminusV1,WEST_TERMINUS_IDS} from './west-terminus-v1.js';
import {addWestTerminusWithLOD} from './west-terminus-lod.js';
import {fetchWestTerminusAtlas,WEST_TERMINUS_ATLAS_PIN} from './west-terminus-lod-atlas.js';
import {prepareNanjingInlandContext} from './nanjing-inland-context-v1.js';
import {loadInlandLODAssets,prepareNanjingInlandContextLOD} from './nanjing-inland-context-lod-v1.js';
import {preparePalaceCupola} from './palace-cupola-v1.js';
import cupolaPins from './reference/palace-cupola-v1-native-pins.json' with {type:'json'};
import {patchNanjingFinish56} from './nanjing-paving-v56.js';
import {preparePalaceBrick} from './palace-brick-v1.js';
import brickPins from './reference/palace-brick-v1-pins.json' with {type:'json'};
import {preparePalaceUpperLight} from './palace-upper-light-v2.js';
import palacePins from './reference/palace-upper-light-v2-pins.json' with {type:'json'};
import {preparePeaceUpperLight} from './peace-upper-light-v2.js';
import peacePins from './reference/peace-upper-light-v4-pins.json' with {type:'json'};
import {patchWetFilm47} from './nanjing-wet-film-v47.js';
import {reverseSeamCrossing,reverseTurnIntent,reverseTurnGate} from './tools/reverse-seam-crossing.js';
import {installStaticRangeCull} from './tools/act34-static-range-cull.js';
import {createExactBankPlantingChunks} from './tools/act34-bank-planting-chunks.js';
import {createDeferredModeResources,createModeSwitchGate} from './tools/deferred-mode-resources.js';
import {createPinnedWireTexturePool} from './pinned-wire-texture-pool.js';
import wireSourceManifest from './wire-source-manifest-v43.json' with {type:'json'};
import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import {addNanjingApproachV40} from './nanjing-approach-v40.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {createPeaceHotelHR2B} from './peace-hotel-reflection-hr2b.js';
import {getStaticLoaders} from './tools/static-loaders.js';
import {verifyTextureAssets,createImmutableTexturePool} from './texture-source-sharing.js';
import textureSourceManifest from './reference/texture-source-sharing-v1-verified.json' with {type:'json'};
import {addNanjingPavingV33} from './nanjing-paving-v33.js';
import {addNanjingPavingV35} from './nanjing-paving-v35.js';
import {addNanjingReflectionV70} from './nanjing-reflection-v70.js';
import {addHeroCanopyV16} from './.slice-v16/heritage-canopy-v16.js';
import {addStaticContextBatches} from './.slice-context-batch/static-context-batches.js';
import {createHeritage as createHN1Heritage} from './.slice-hn1/heritage-geometry-hn1.js';
import {createNanjingHotelApproach} from './.slice-hn1/nanjing-hotel-approach.js';
import {addHeritageStreet as addV15bStreet} from './.slice-v15b/heritage-street-v15.js';
import {addHeroCanopyV15} from './.slice-v15b/heritage-canopy-v15.js';
import {loadF10Textures,installF10WaterV2} from './.slice-f10/ferry-water-f10-v2.js';
import {addBundRailV28} from './bund-rail-v28.js'
import {customs13} from './.slice-c13/customs13.js'
import {customsLight} from './.slice-c13/customs13-light.js'
import {installF09WakeV2} from './.slice-components-f09/ferry-wake-f09-v2.js'
// Pinned, independent diagnostic integration of the three workstreams.
// No route teleport/continuous locomotion claim. Actual same coordinate frame,
// source-derived east-bank details and west-frontage geometry, moving F01 ferry.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld,fromWorld,bundFrame} from './bund-frame.js'
import {createHeritage as createBaselineHeritage,worldEN} from './.slice-components/heritage-geometry.js'
import {createHeritage as createV6Heritage,worldEN as v6WorldEN} from './.slice-components-v6/heritage-geometry.js'
import {createHeritage as createV7Heritage} from './.slice-components-v7/heritage-geometry.js'
import {createHeritage as createV9Heritage} from './.slice-components-v9/heritage-geometry.js'
import {createHeritage as createV10Heritage} from './.slice-c13/heritage-geometry.js'
import {bankWash} from './.slice-bank12/bank12-wash.js'
import {addHeritageLightV10} from './.slice-components-v11/heritage-light-v10.js'
import {addHeritagePeopleV11} from './.slice-components-v11/heritage-people-v11.js'
import {addHeritageWetStoneV12} from './.slice-components-v12/heritage-wetstone-v12.js'
import {buildSouthernContextF03C,SOUTHERN_CONTEXT_EXCLUDE_IDS} from './.slice-components-f03c/southern-context.js'
import {addHeritageStreet as addV9HeritageStreet} from './.slice-components-v9/heritage-street.js'
import {addHeritageTrafficV9} from './.slice-components-v9/heritage-traffic-v9.js'
import {createHeritageGround as createBaselineGround} from './.slice-components/heritage-ground.js'
import {createHeritageGround as createV6Ground} from './.slice-components-v6/heritage-ground.js'
import {createStreetProfile,addHeritageStreet} from './.slice-components-v6/heritage-street.js'
import {addCapturedPlazaFeature} from './.slice-components-v6/heritage-plaza.js'
import {boundedProfile,createJoinedTerrainPlan,cutWestLandFromWater,levelRoadReflectionGeometry} from './joined-terrain.js'
import {addWestContextV3} from './act34-west-context-v3.js'
import {addStaticContextChunks} from './static-context-chunks.js'
import {createRoamController,headingVector,EYE_HEIGHT_M} from './unified-roam-v25.js'
import {addNanjingApproach} from './nanjing-approach-v1.js'
import {buildCrossing,crossing} from './.slice-components/ferry.js'
import {buildContemporaryF04} from './.slice-components-f05/ferry-contemporary-f04.js'
import {applyF06Appearance} from './.slice-components-f06/ferry-appearance-f06.js'
import {buildF07Passengers} from './.slice-components-f07/ferry-passengers-f07.js'
import {createF08Traffic} from './.slice-components-f08/ferry-traffic-f08.js'
import {createF04Wake} from './.slice-components-f05/ferry-f04-wake.js'
import {navFloor} from './.slice-components-f05/ferry-f04-domain.js'
import {buildTerminalF05} from './.slice-components-f05/ferry-side-berth-f05.js'
import {crossingF05,makeF05Traversal,sampleF05,dockedSide,berthFrame,f05MapAudit} from './.slice-components-f05/ferry-side-berth-f05-domain.js'
import {removeMappedDongchangProxy} from './skyline-dongchang-remediator.js'
import {buildTerminalF02} from './.slice-components-f02/ferry-terminal.js'
import {sampleTerminal,routeLength,makeTerminalTraversal,crossingUnitEN as terminalCrossingUnit} from './.slice-components-f02/terminal-route.js'
import {connectorSample,CONNECTOR_LENGTH,rootConnectorStart,makeConnectorTraversal,connectorToTerminalJoin} from './.slice-components-f03b/connector-route.js'
import {buildConnectorF03} from './.slice-components-f03b/connector-world.js'
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'}
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'}
import heritageSource from './.slice-components-v6/reference/bund-heritage-source.json' with {type:'json'}
const query=new URLSearchParams(location.search),useV6=query.get('west')!=='baseline',eastNew=query.get('east')!=='baseline';
const eastEnhanced=eastNew&&query.get('east')!=='previous';
const useF03=query.get('connector')==='f03'||query.get('connector')==='f03b';
const useSouthern=useF03&&query.get('connector')==='f03b';
const modern=query.get('vessel')==='f04';
const useSouthernContext=useSouthern&&query.get('southerncontext')==='f03c';
const useF02=query.get('terminals')==='f02'||useF03||modern;
const useStagedSkyline=eastNew&&query.get('skylineLOD')==='2048';
window.PUDONG_STAGED_SKYLINE=useStagedSkyline;
const tide=0; // F05 nominal test, not a dated tide or real 19:15 service.
if(useF02&&query.get('terminalFix')!=='off'){if(!eastNew)throw Error('Terminal remediation requires the exact architectural native GLB');window.PUDONG_CITY_REMEDIATOR=(city,sha)=>removeMappedDongchangProxy(city,T,{apply:true,sourceSHA256:sha,allowAtlasProxy:useStagedSkyline});}
const controls=await (await fetch('./private-assets/heritage-v6/v4-sources/street-controls.json')).json();
const v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite));
const profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
// Existing east skyline module renders actual model; this diagnostic uses the
// exact same trial flags. No changes to the earlier stand-alone default.
window.PUDONG_CONTEXT_TRIAL=true;window.PUDONG_RIVER_HEROES=true;window.PUDONG_ATMOSPHERE=true;
window.PUDONG_ARCHITECTURAL_VARIANT=eastNew;window.PUDONG_IFC_LIGHT_TRIAL=eastNew;window.PUDONG_LOCAL_LIGHT_TRIAL=eastNew;window.PUDONG_MULTICHART_TRIAL=eastNew;window.PUDONG_SKY_STUDY=eastNew;window.PUDONG_WATER_STUDY=eastNew;window.PUDONG_DAY_BALANCE=eastNew;window.PUDONG_BLUEHOUR_STUDY=eastNew&&query.get("bluehour")!=="old";
window.PUDONG_CONTEXT_ARCHITECTURE=eastEnhanced;window.PUDONG_CFIC_TRIAL=eastEnhanced;
window.PUDONG_RIVER_CHOP=eastEnhanced;window.PUDONG_BANK_LIFE=eastEnhanced;
window.PUDONG_CONTEXT_FALLBACK=eastEnhanced&&query.has('contextfallback');window.PUDONG_RIVER_HERO2=eastEnhanced&&query.get('riverhero')!=='old';
window.PUDONG_PRIVATE_GLB_URL=eastNew?'./private-assets/pudong-architectural-heroes-meshopt.glb':'./private-assets/pudong-CP1424-web-meshopt.glb';
window.PUDONG_NIGHT_PANELS_URL='./private-assets/pudong-night-panels.jpg';
window.PUDONG_BANK_PLANTING_URL='./private-assets/bank-tree-components.json';
window.PUDONG_STATIC_CODECS_V31=true;window.PUDONG_SELECTIVE_BLOOM_V31=query.get('lighting30')!=='legacy';
window.act34BootTrace=['before preview import']; await import('./pudong-preview-v49-smaa.js'); window.act34BootTrace.push('preview imported');
const R=window.pudongReview,scene=R.scene;
const westDuskSky=query.get('westDuskSky')==='review'?attachWestDuskPaletteV66(scene.getObjectByName('infinite world-direction sky background'),{amount:.84,exposure:1.08}):null;
const skylineStage=R.stagedSkyline;
const nearSkyline=name=>name.startsWith('ferry')||name.startsWith('terminal');
function permitSkyline(){if(!skylineStage||skylineStage.permit())return true;return false;}
function requireSkyline(){if(!permitSkyline())throw Error('Full skyline detail is not yet ready; await act34Review.prepareSkyline() before direct ferry/terminal review');}
function prefetchSkyline(){if(skylineStage)void skylineStage.request();}

const useWireTextures=query.get('wiretextures')==='v1';
let texturePool=null,uninstallTexturePool=null,texturePoolError=null,wireTexturePool=null;
if(useWireTextures){
 try{
  wireTexturePool=createPinnedWireTexturePool(wireSourceManifest,{base:location.href,renderer:R.renderer,managerOnly:T.DefaultLoadingManager});
  uninstallTexturePool=wireTexturePool.install(T.TextureLoader);
  texturePool=wireTexturePool;
  addEventListener('pagehide',e=>{if(!e.persisted)wireTexturePool.release()});
 }catch(e){wireTexturePool?.release();wireTexturePool=null;texturePoolError=String(e);console.warn('Exact lazy wire initialization failed; original TextureLoader retained',e);}
}
if(!wireTexturePool&&['v1','review'].includes(query.get('textureshare'))){
 try{
  const verified=await verifyTextureAssets(textureSourceManifest,{base:location.href});
  texturePool=createImmutableTexturePool(verified,{renderer:R.renderer,base:location.href,enabled:query.get('textureshare')==='v1'});
  uninstallTexturePool=texturePool.install(T.TextureLoader);
 }catch(e){texturePoolError=String(e);console.warn('Texture Source verification failed; original loader retained',e);}
}

const frontage7=useV6&&new URLSearchParams(location.search).get('frontage')!=='v6';
const textures=frontage7?'./private-assets/heritage-v7/texture':useV6?'./private-assets/heritage-v6/texture':'./private-assets/heritage/texture';

// Verify common coordinate conversion is exact rather than silently scaling.
for(const [e,s] of [[12.550708,-132.59435],[470,305.6],[0,0]])if(worldEN(e,s,1.65).distanceTo(new T.Vector3(...toWorld(e,s,1.65)))>1e-8||v6WorldEN(e,s,1.65).distanceTo(new T.Vector3(...toWorld(e,s,1.65)))>1e-8)throw Error('workstreams disagree on metric frame')
const frontage9=frontage7&&query.get('frontage')!=='v7';
const frontage10=frontage9&&query.get('frontage')==='v10';
const useHR2B=frontage10&&query.get('hotel')==='hr2b';
const useHN1=frontage10&&['hn1','hr2b'].includes(query.get('hotel'));
let hr2b=null,hr2bError=null,hr2bCodec=null,palaceControl=null,palaceEnvCount=0,palaceHdrResources=null;
const usePalaceV37=useHR2B&&query.get('palace')==='v39';
const useUpperHR3=usePalaceV37&&query.get('upper')==='hr3';
const useCornerPC1=usePalaceV37&&query.get('corner')==='pc1';
if(useHR2B){
 const cleanTextures={}; const names=['color','normal','roughness'];
 async function loadHR2BTextures(ext,loader){
  for(const slot of names){const tex=await loader.loadAsync('./hr2-materials/hr2-granite-'+slot+'.'+ext);tex.colorSpace=slot==='color'?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;cleanTextures[slot]=tex;}
 }
 try{if(query.get('hr2codec')==='png'){await loadHR2BTextures('png',new T.TextureLoader());hr2bCodec='png';}else{try{await loadHR2BTextures('ktx2',getStaticLoaders(R.renderer,'./decoders/').ktx2);hr2bCodec='ktx2';}catch(e){for(const key of Object.keys(cleanTextures)){cleanTextures[key].dispose();delete cleanTextures[key];}await loadHR2BTextures('png',new T.TextureLoader());hr2bCodec='png-fallback';}}
  // Use root shared environment, not a second full scene cubemap. Matched
  // scoped agent local-probe variant is separate; root proof required.
  if(usePalaceV37){
    const palaceMaps={},loader=new T.TextureLoader();
    for(const slot of ['cream','clay','normal','roughness']){
      const tex=await loader.loadAsync('./palace-v37-assets/'+slot+'.webp');tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=['cream','clay'].includes(slot)?T.SRGBColorSpace:T.NoColorSpace;tex.anisotropy=8;palaceMaps[slot]=tex;
    }
    palaceControl=preparePalaceV37({enabled:true,textures:palaceMaps,cleanMineral:cleanTextures});
    let externalEnvironments=null;
    if(query.get('palaceProbe')!=='0'){
      if(query.get('hdrStream')==='v1'){
        palaceHdrResources=createDeferredModeResources({load:async mode=>{
          let source=null,pmrem=null;try{source=await new HDRLoader().loadAsync('./private-assets/lighting-v30/derived/'+mode+'-relative.hdr');source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;pmrem=new T.PMREMGenerator(R.renderer);return pmrem.fromEquirectangular(source);}
          finally{source?.dispose();pmrem?.dispose();}
        }});
        externalEnvironments=palaceHdrResources.ready;await palaceHdrResources.prepare('dusk');
      }else{
        const pmrem=new T.PMREMGenerator(R.renderer);externalEnvironments={};
        try{for(const mode of ['day','dusk','night']){const source=await new HDRLoader().loadAsync('./private-assets/lighting-v30/derived/'+mode+'-relative.hdr');source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;externalEnvironments[mode]=pmrem.fromEquirectangular(source);source.dispose();}}finally{pmrem.dispose();}
      }
      palaceEnvCount=Object.keys(externalEnvironments).length;
    }
    hr2b=createPeaceHotelV42({scene,useLocalProbe:false,cleanTextures,palaceControl,externalEnvironments,upperHR3:useUpperHR3,palaceRetailV41:query.get('retail')==='v41',cornerPC1:useCornerPC1,palaceSurveyV76:query.get('palaceSurvey')==='v76'});
  }else hr2b=createPeaceHotelHR2B({scene,useLocalProbe:false,cleanTextures});
 }catch(e){palaceHdrResources?.dispose();palaceHdrResources=null;for(const t of Object.values(cleanTextures))t.dispose();hr2bError=String(e);console.warn('HR2B fallback HN1 retained',e);}
}

const manager=T.DefaultLoadingManager;let materialError=null,idleResolvers=[],unmatchedEnds=0;
const ownPending=new Map();
const originalStart=manager.itemStart.bind(manager),originalEnd=manager.itemEnd.bind(manager);
manager.onError=url=>{materialError=url};
manager.itemStart=url=>{ownPending.set(url,(ownPending.get(url)||0)+1);return originalStart(url);};
manager.itemEnd=url=>{const count=ownPending.get(url)||0;if(count===1)ownPending.delete(url);else if(count>1)ownPending.set(url,count-1);else unmatchedEnds++;const out=originalEnd(url);if(ownPending.size===0){const a=idleResolvers;idleResolvers=[];for(const f of a)f();}return out;};
window.act34PendingMaterials=()=>({pending:[...ownPending],unmatchedEnds,materialError});
const materialsReady=()=>ownPending.size===0?Promise.resolve():new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Native material readiness timeout '+JSON.stringify(window.act34PendingMaterials()))),60000);idleResolvers.push(()=>{clearTimeout(t);resolve();});});
const context=addWestContextV3(scene,{terrainPlan:useV6?terrainPlan:null,reviewIds:[...(query.get('westFacades')==='review'?NANJING_WEST_FACADE_IDS:[]),...(query.get('southFacades')==='review'?NANJING_SOUTH_FACADE_IDS:[]),...(query.get('jialing')==='review'?JIALING_FACADE_IDS:[])],excludeIds:[...(frontage7&&query.get('frontage')==='v10'&&query.get('customs13')==='1'?['178407330','178407333']:[]),...(useF03?['440730276',...(useSouthern?['178410323','178410325']:[]),...(useSouthernContext?SOUTHERN_CONTEXT_EXCLUDE_IDS:[])]:[])]});
const wgroup=frontage10?(useHN1?createHN1Heritage:createV10Heritage)(scene,{texturePath:textures,bankRelief:query.get('bank12')==='1',bankStonePath:'./bank12-stone',customsStudy:query.get('customs13')==='1'?customs13:null,nanjingHotelStudy:useHN1?(hr2b?.factory??createNanjingHotelApproach):null,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),palaceSurveyV76:useHN1&&query.get('palaceSurvey')==='v76'}):frontage9?createV9Heritage(scene,{texturePath:textures,detail:true,block3:true,frontage9:true,groundElevation:s=>profile.grade(s)}):frontage7?createV7Heritage(scene,{texturePath:textures,detail:true,block3:true,frontage7:true,groundElevation:s=>profile.grade(s)}):useV6?createV6Heritage(scene,{texturePath:textures,detail:true,block3:true,groundElevation:s=>profile.grade(s)}):createBaselineHeritage(scene,{texturePath:textures,detail:true});
const cornerPC1Core=useCornerPC1&&hr2b?applyPalaceCornerPC1Core(wgroup,{worldEN,grade:wgroup.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade,h:query.get('palaceSurvey')==='v76'?palaceSurveyHeightV76(28.65).y+.05:28.7}):null;
const peaceRetailRequested=query.get('peaceRetail')==='review';let peaceRetail=null,peaceRetailError=null;if(peaceRetailRequested){try{if(query.get('peaceVestibule')==='review'||query.get('peaceLowerProbe')==='review'||query.get('sourceDepth')==='review')throw Error('PRV86 competing source geometry/probe review');peaceRetail=preparePeaceRetailV86({heritageGroup:wgroup,parent:scene,worldEN,enabled:false,mode:'dusk'});}catch(e){peaceRetailError=String(e);}}
const ground=useV6?createV6Ground(scene,textures,{wet:true,block3:true,street:profile}):createBaselineGround(scene,textures,{wet:true});
const useV16=frontage9&&query.get('canopy')==='v16';
const useV15b=frontage9&&['v15b','v16'].includes(query.get('canopy'));
const planting=frontage9?(useV15b?addV15bStreet:addV9HeritageStreet)(scene,textures,controls,profile,{canopy9:query.get('canopy')!=='0',heroSplit:useV15b,amberSplit:useV15b}):useV6?addHeritageStreet(scene,textures,controls,profile):null;
const heroV15b=useV15b?(useV16?addHeroCanopyV16:addHeroCanopyV15)(planting,controls,profile,terrainPlan,{enabled:true,duskPalette:'moderate'}):null;
const traffic=addHeritageTrafficV9(scene,terrainPlan.rows,profile,{enabled:frontage9&&query.get('traffic')!=='0'});
const plantLights=[];planting?.group.traverse(o=>{if(o.isPointLight)plantLights.push([o,o.intensity*(frontage10?.70:1)]);if(frontage10&&o.isMesh&&o.material?.emissiveIntensity>1)o.material.emissiveIntensity*=.58;});
let plaza=null;
if(useV6&&query.get('captureEra')==='1'){
 const c=await (await fetch('./private-assets/heritage-v6/v6-sources/plaza-controls.json')).json();plaza=addCapturedPlazaFeature(scene,c,profile,{enabled:true});
}
const waterClip=useV6?cutWestLandFromWater(R.water,terrainPlan):null;
// Real simultaneous river and pavement render targets need recursion protection.
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');
const people=await addHeritagePeopleV11(scene,terrainPlan,{enabled:frontage10&&query.get('people')==='1',path:'./heritage-v11-assets'});
const heritageLight=addHeritageLightV10(R.renderer,scene,wgroup,new T.Vector3(...toWorld(-57,-40,14)),{hidden:[R.water,mirror,traffic.group,people.group],ground,planting:planting?.group,people:people.group,enabled:frontage10&&query.get('probe')!=='0'});
const wetStone=useV6?addHeritageWetStoneV12(ground,mirror,{enabled:query.get('wetstone')==='1',path:'./heritage-v12-assets'}):null;
const setBankWash=frontage10&&query.get('bank12')==='1'&&query.get('wash12')==='1'?bankWash(wgroup):()=>{}
const setC13=customsLight(wgroup)
let peaceLocalProbe=null,peaceLocalProbeError=null,peaceLocalProbeCurrentMode=null;
let peaceVestibule=null,peaceVestibuleError=null;
function drawWithProbe(...args){ferryCabinLookdev?.setMode(args[5]);ferryPhysical?.syncMaterials();streetCanyon?.setMode(args[5]);peaceRetail?.setMode(args[5]);if(distinctPeople?.group.visible)distinctPeople.update(args[7]??0,{position:new T.Vector3(...toWorld(args[0],args[1],args[2])),bearing:args[3],elevation:args[4],verticalFOV:args[6]??42,aspect:R.camera.aspect,viewportHeight:R.renderer.domElement.height});surveyWarm?.setMode(args[5]);palaceGrazing?.setMode(args[5]);palaceDisplay?.setMode(args[5]);peaceLocalProbeCurrentMode=args[5];peaceLocalProbe?.setMode(args[5]);palaceTransom?.setMode(args[5]);westDuskSky?.setMode(args[5]);if(streetLife?.group.visible)streetLife.update(args[7]??0,{position:new T.Vector3(...toWorld(args[0],args[1],args[2])),bearing:args[3],elevation:args[4],verticalFOV:args[6]??42,aspect:R.camera.aspect,viewportHeight:R.renderer.domElement.height,shadowCastActive:false});cupola?.setMode(args[5]);inland?.setMode(args[5]);if(inlandAuto&&inland?.update)inland.update(new T.Vector3(...toWorld(args[0],args[1],args[2])),{height:R.renderer.domElement.height,fov:args[6]??42});northFront?.setMode(args[5]);southFront?.setMode(args[5]);jialingFacade?.setMode(args[5]);no61Retail?.setMode(args[5]);terminusContext?.setMode(args[5]);palaceHdrResources?.requireMode(args[5]);setC13(args[5]);wgroup.userData.setNanjingHotelMode?.(args[5]);peaceVestibule?.setMode(args[5]);heroV15b?.setMode(args[5]);heroV15b?.update({position:new T.Vector3(...toWorld(args[0],args[1],args[2]))});if(f10){f10.setMode(args[5]);f10.setEnabled(args[5]==='dusk');}setBankWash(args[5]);nanjing?.setMode(args[5]);continuationLamps?.setMode(args[5]);nanjingPaving33?.setMode(args[5]);nanjingReflection35?.update(args[0],args[1],args[5]);if(riverTraffic){riverTraffic.group.visible=riverTrafficActive;if(riverTrafficActive)riverTraffic.update(riverTrafficProgress*82,R.water.position.y,new T.Vector3(...toWorld(args[0],args[1],args[2])));}syncWake();ferryPassengers?.update(args[7]??0);wetStone?.setMode(args[5]);let out=R.drawPose(...args);const mode=args[5];if(heritageLight.needsCapture(mode)){heritageLight.capture(mode);out=R.drawPose(...args);}return out;}
let levelWetRoad=null;
if(useV6&&mirror){
 const recovery=levelRoadReflectionGeometry(ground,mirror),old=mirror.geometry;
 mirror.geometry=mergeGeometries([old,recovery.geometry],false);if(!mirror.geometry)throw Error('Single wet reflector merge failed');
 old.dispose();recovery.geometry.dispose();levelWetRoad={triangles:recovery.levelRoadTriangles,totalRoadTriangles:recovery.totalAsphaltTriangles};
 if(levelWetRoad.triangles<=0||levelWetRoad.triangles>=levelWetRoad.totalRoadTriangles)throw Error('Level wet road eligibility failed');
}

if(mirror){const riverBefore=R.water.onBeforeRender,wetBefore=mirror.onBeforeRender;R.water.onBeforeRender=function(...a){const visible=mirror.visible;mirror.visible=false;try{return riverBefore.apply(this,a)}finally{mirror.visible=visible}};mirror.onBeforeRender=function(...a){const visible=R.water.visible;R.water.visible=false;try{return wetBefore.apply(this,a)}finally{R.water.visible=visible}};}
const rows=useV6?v6Rows:baseRows;
const derived=[];function edgeAt(s){let i=rows.findIndex(r=>r[0]>=s);if(i<1)return rows[i<0?rows.length-1:0][4];const a=rows[i-1],b=rows[i];return a[4]+(b[4]-a[4])*(s-a[0])/(b[0]-a[0]);}
function walkAt(s,delta=0){let i=rows.findIndex(r=>r[0]>=s);if(i<1)i=1;const a=rows[i-1],b=rows[i],t=(s-a[0])/(b[0]-a[0]);const lower=a[3]+(b[3]-a[3])*t,upper=a[4]+(b[4]-a[4])*t;return [Math.max(lower+.6,Math.min(upper-1.2,(lower+upper)/2+delta)),s];}
// Rail morphology from the owner's previously verified near-shore structural
// model. The inherited north rail and the new map deck disagreed by up to 7.8 m,
// so do not import absolute old rail placement. The new rail is a model on the
// shared OSM deck edge, not measured current fence or navigation validation.
const rail=new T.Group();rail.name='mapped-edge provisional river rail';scene.add(rail)
const steel=new T.MeshStandardMaterial({color:0x9ba9a6,roughness:.32,metalness:.76});
const iron=new T.MeshStandardMaterial({color:0x354047,roughness:.61,metalness:.42});
const stone=new T.MeshStandardMaterial({color:0xb8b4ac,roughness:.79});
const stoneLoader=new T.TextureLoader();for(const [key,ext] of [['map','color'],['normalMap','normal'],['roughnessMap','roughness']]){const tex=stoneLoader.load(textures+'/granite_tile_04_'+ext+'.webp');tex.wrapS=tex.wrapT=T.RepeatWrapping;if(key==='map')tex.colorSpace=T.SRGBColorSpace;stone[key]=tex;}stone.normalScale.set(.27,.27);
const lamplight=new T.MeshBasicMaterial({color:0xe9d5a5});
const batches=new Map();const up=new T.Vector3(0,1,0);function P(e,s,y){return new T.Vector3(...toWorld(e,s,y))}
function add(m,g){if(m===stone){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){if(Math.abs(n.getY(i))>.65)uv.setXY(i,p.getX(i)/1.4,p.getZ(i)/1.4);else uv.setXY(i,(Math.abs(n.getX(i))>Math.abs(n.getZ(i))?p.getZ(i):p.getX(i))/1.4,p.getY(i)/1.4)}}let a=batches.get(m)||[];if(g.index){const h=g.toNonIndexed();g.dispose();g=h;}a.push(g);batches.set(m,a)}
function pole(a,b,r,m){const d=b.clone().sub(a);const g=new T.CylinderGeometry(r,r,d.length(),8);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());add(m,g)}
function box(x,y,z,c,m){const g=new RoundedBoxGeometry(x,y,z,1,Math.min(x,y,z)*.12);g.translate(c.x,c.y,c.z);add(m,g)}
function railPoint(s,y,offset=.20){return P(edgeAt(s)-offset,s,y)}
const bankLights=[];let rail28Metrics=null;if(query.get('rail')==='v28'){rail28Metrics=addBundRailV28({rows,scene,railPoint,stone,steel,iron,lamplight,bankLights,add,pole,box})}else{
for(let i=0;i<rows.length-1;i++){const a=rows[i][0],b=rows[i+1][0];pole(railPoint(a,1.28),railPoint(b,1.28),.061,steel);for(let z=0;z<8;z++)pole(railPoint(a,.34+z*.113),railPoint(b,.34+z*.113),.012,steel)
 const e=(edgeAt(a)+edgeAt(b))/2;const A=railPoint(a,-1.82,-.06),B=railPoint(b,-1.82,-.06),d=B.clone().sub(A);const gg=new T.BoxGeometry(d.length(),3.62,.38);gg.rotateY(-Math.atan2(d.z,d.x));gg.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(stone,gg)
 const C=railPoint(a,.11,.21),D=railPoint(b,.11,.21),d2=D.clone().sub(C);const g=new T.BoxGeometry(d2.length(),.22,.42);g.rotateY(-Math.atan2(d2.z,d2.x));g.translate(...C.clone().add(D).multiplyScalar(.5).toArray());add(stone,g);
}
for(let s=rows[0][0];s<rows.at(-1)[0];s+=1.75){pole(railPoint(s,.18,.27),railPoint(s,1.25,.17),.042,iron)}

for(let s=rows[0][0]+2;s<rows.at(-1)[0];s+=13){
 box(.61,1.26,.78,railPoint(s,.63,.24),stone);box(.77,.10,.9,railPoint(s,1.29,.24),stone);
 // Existing owner prior model uses ~4m poles and faceted .4m lantern envelopes.
 // Placement here follows provisional map-edge pier spacing, not measured poles.
 const base=railPoint(s,1.34,.24),top=railPoint(s,3.83,.24);pole(base,top,.048,iron);
 const body=new T.CylinderGeometry(.19,.16,.50,8);body.translate(...railPoint(s,4.11,.24).toArray());add(lamplight,body);
 const crown=new T.ConeGeometry(.24,.18,8);crown.translate(...railPoint(s,4.45,.24).toArray());add(iron,crown);
 const ring=new T.CylinderGeometry(.205,.205,.05,8);ring.translate(...railPoint(s,3.86,.24).toArray());add(iron,ring);
 if(Math.abs(s+132.6)<50){const l=new T.PointLight(0xffdfb1,80,11,2);l.position.copy(railPoint(s,4.05,.45));scene.add(l);bankLights.push(l)}
}

}
for(const [m,g] of batches){rail.add(new T.Mesh(mergeGeometries(g),m));g.forEach(x=>x.dispose())}
// Ship deck at provisional 3.5 m above current water plane. Previous F01
// authored deck height belonged to the folded river; do not carry it over.
const ferry=modern?buildContemporaryF04():buildCrossing(),deckY=R.water.position.y+3.5;scene.add(ferry.vessel);ferry.vessel.traverse(o=>{if(o.isPointLight)o.intensity*=.42;if(o.isMesh&&o.material.isMeshStandardMaterial&&o.material.emissiveIntensity>1.5)o.material.emissiveIntensity=1.2;});
// Preserve original material-name metadata used by established geometry audits.
// This does not change replaced physical material parameters or geometry.
if(modern&&query.get('ferryappearance')==='f06'){
 const names=new Map();ferry.vessel.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material))names.set(o,o.material.name)});
 applyF06Appearance(ferry);const named=new Map();
 for(const [o,n] of names){let m=o.material;if(!m||m.name===n)continue;let byName=named.get(m);if(!byName){byName=new Map();named.set(m,byName);}if(!byName.has(n)){const clone=m.clone();clone.name=n;byName.set(n,clone);}o.material=byName.get(n);}
}
const ferryUpholsteryRequested=modern&&query.get('ferryUpholstery')==='review',ferrySkylightRequested=modern&&query.get('ferrySkylight')==='review';let ferryUpholstery=null,ferrySkylight=null,ferryUpholsteryError=null,ferrySkylightError=null;
if(ferryUpholsteryRequested)try{ferryUpholstery=prepareFerryLowerUpholstery(ferry,{enabled:false});}catch(e){ferryUpholsteryError=String(e);}
if(ferrySkylightRequested)try{ferrySkylight=prepareFerryUpperSkylight(ferry,{enabled:false});}catch(e){ferrySkylightError=String(e);}
const ferryMuseumRequested=modern&&query.get('ferryMuseum')==='review',ferryRingRequested=modern&&query.get('ferryRing')==='review';let ferryMuseum=null,ferryRing=null,ferryMuseumError=null,ferryRingError=null;
if(ferryMuseumRequested)try{ferryMuseum=prepareFerryCentralMuseum(ferry,{enabled:false});}catch(e){ferryMuseumError=String(e);}
if(ferryRingRequested)try{ferryRing=prepareFerryRingRail(ferry,{enabled:false});}catch(e){ferryRingError=String(e);}
const ferryCabinRequested=modern&&query.get('ferryCabin')==='review';let ferryCabinLookdev=null,ferryCabinError=null;
async function prepareCabinLookdev(museum=false){if(ferryPhysical?.audit().selectedTrimPartition&&ferryPhysical.audit().enabled)throw Error('Disable FPD2 before preparing original native FCV1');if(!ferryCabinRequested)throw Error('FCV1 review not requested');if(ferryCabinLookdev)throw Error('Dispose FCV1 before preparing another source variant');try{ferryCabinLookdev=await prepareFerryCabinLookdev(ferry,{museum:!!museum,enabled:false});ferryCabinError=null;return ferryCabinLookdev.audit();}catch(e){ferryCabinError=String(e);throw e;}}
function captureCabinLookdev(deck='upper'){if(!ferryCabinLookdev?.audit().enabled)throw Error('FCV1 not active');const hidden=new Set([R.water]);R.scene.traverseVisible(o=>{if(o.isWater||o.isReflector||o.isRefractor)hidden.add(o);});ferryPhysical?.syncMaterials();const result=ferryCabinLookdev.capture({renderer:R.renderer,scene:R.scene,deck,size:64,far:1400,hidden:[...hidden].filter(Boolean)});ferryPhysical?.syncMaterials();return result;}
function blockCabinUpstream(){if(ferryPhysical?.audit().enabled)throw Error('Disable physical variant before changing source');if(ferryCabinLookdev)throw Error('Dispose FCV1 before changing source cabin geometry/material reviews');}
const ferryPhysicalRequested=modern&&query.get('ferryPhysical')==='review';let ferryPhysical=null,ferryPhysicalError=null;
function preparePhysicalReview(version=1){if(![1,2].includes(version))throw Error('Unknown physical review version');if(!ferryPhysicalRequested)throw Error('FPD1 review not requested');if(ferryPhysical)throw Error('Dispose FPD1 before reprepare');try{ferryPhysical=(version===2?prepareFerryCabinPhysicalV2:prepareFerryCabinPhysical)(ferry,{enabled:false});ferryPhysicalError=null;return ferryPhysical.audit();}catch(e){ferryPhysicalError=String(e);throw e;}}
const ferryPassengers=await buildF07Passengers(ferry,{enabled:modern&&query.get('ferryappearance')==='f06'&&query.get('ferrypassengers')==='f07',path:'./heritage-v11-assets'});
const makePier=(child,t)=>{const pose=crossing(t),g=new T.Group();g.add(child);g.position.set(pose.x,deckY,pose.z);g.rotation.y=pose.yaw;scene.add(g);return g};const terminals=modern?buildTerminalF05(scene,{deckY,tide,includeEastBridge:false,includeShore:false}):useF02?buildTerminalF02(scene,{deckY,includeEastBridge:true,includePierEnvelopes:true}):null;
const modernWake=modern?createF04Wake():null;if(modernWake)scene.add(modernWake.group);
const riverTraffic=modern&&query.get('rivertraffic')==='f08'?createF08Traffic({enabled:true}):null;let riverTrafficActive=false,riverTrafficProgress=0;if(riverTraffic){scene.add(riverTraffic.group);riverTraffic.group.visible=false;}
const f09=modern&&query.get('wake')==='f09v2'?installF09WakeV2(R.water,{enabled:false,traffic:!!riverTraffic}):null;
const f10=query.get('water')==='f10v2'?installF10WaterV2(R.water,{textures:await loadF10Textures(),enabled:false}):null;
function syncWake(){if(!f09)return;const active=riverTrafficActive;f09.setEnabled(active);f09.update(riverTrafficProgress*82,{traffic:active&&!!riverTraffic?.group.visible});modernWake.group.visible=!active&&riverTrafficProgress>.001&&riverTrafficProgress<.999;if(riverTraffic)for(const ship of riverTraffic.ships)for(const w of ship.w)w.m.visible=!active;}
const west=useF02?terminals.west:makePier(ferry.west,0),east=useF02?terminals.east:makePier(ferry.east,1);
function ferryAt(t){riverTrafficProgress=Math.max(0,Math.min(1,t));const pose=modern?crossingF05(t):crossing(t);ferry.vessel.position.set(pose.x,deckY+tide,pose.z);ferry.vessel.rotation.y=pose.yaw;if(modern){ferry.update(t,dockedSide(t));modernWake.update(t,pose,R.water.position.y);}else ferry.update(t);ferry.vessel.updateMatrixWorld(true);ferryCabinLookdev?.update();terminals?.setProgress(t);return pose}
function terminalLengthActive(bank){return modern?terminals.routes[bank].at(-1).arc:routeLength(bank);}
function terminalSampleActive(bank,arc,lateral){if(!modern)return sampleTerminal(bank,arc,lateral,deckY);const p=sampleF05(bank,arc,lateral,deckY,tide,terminals.routes);return {...p,floor:p.y};}
function modernDeckFloor(level,x,z){const y=navFloor(level,x,z),p=ferry.vessel.localToWorld(new T.Vector3(x,y,z));ray.set(new T.Vector3(p.x,p.y+.135,p.z),down);const hit=ray.intersectObjects([ferry.decks,ferry.steps],true).find(h=>Math.abs(h.point.y-p.y)<.13);return {p,hit,valid:!!hit};}
const wash=[];for(const s of [-152,-160,-171,-187,-195,-203]){const light=new T.SpotLight(0xffc692,1500,100,Math.PI/5.5,.9,2);light.position.copy(P(-66,s,.7));light.target.position.copy(P(-80,s,20));scene.add(light,light.target);wash.push(light)}
// Diagnose exactly the actual mapped endpoint-to-reveal crossing and
// 160m shore-offset part of the authored pocket. The distant ferry terminal
// is not folded into this path. Every comparison uses the same fixed EN station.
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function groundHit(e,s,objects=[ground]){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects(objects,true)[0]||null;}
const nanjing=query.get('nanjing')==='v1'?(query.get('lightrow')==='v40'?addNanjingApproachV40:addNanjingApproach)(scene,ground,(e,s)=>groundHit(e,s)?.point.y):null;
const pavingMode=query.get('paving');
const nanjingPaving33=nanjing&&['v33','review','v35','review35'].includes(pavingMode)?(['v35','review35'].includes(pavingMode)?addNanjingPavingV35:addNanjingPavingV33)(nanjing,{enabled:['v33','v35'].includes(pavingMode)}):null;
const nanjingReflection35=nanjing&&mirror&&['v35','review'].includes(query.get('nanjingreflect'))?addNanjingReflectionV70(nanjing,mirror,{enabled:query.get('nanjingreflect')==='v35'}):null;
const wetFilm47=query.get('wetfilm47')==='review'&&nanjingPaving33&&nanjingReflection35?patchWetFilm47(nanjing.floor,mirror,{enabled:false}):null;
const finish56=query.get('finish56')==='review'?(()=>{
 if(wetFilm47||pavingMode!=='v35'||query.get('nanjingreflect')!=='v35'||!nanjing||!nanjingPaving33||!nanjingReflection35)throw Error('V56 expects exact active V35 and no V47 patch');
 return patchNanjingFinish56(nanjing.floor,mirror,{enabled:false});
})():null;

const inlandLODRequested=query.get('inland')==='review'&&query.get('inlandLOD')==='review';
let inlandAtlas=null,inlandAtlasError=null,inlandAuto=false;
if(inlandLODRequested){try{inlandAtlas=await loadInlandLODAssets('./private-assets/inland-lod-v1/');}catch(e){inlandAtlasError=String(e);}}
const inlandOptions={enabled:false,grade:(e,s)=>terrainPlan.landGrade(e,s),baseFloor:(e,s)=>groundHit(e,s,[ground,...context.group.children.filter(o=>o.name==='joined context land excluding heritage footprint')])?.point.y,existingIds:bundFrame.context.filter(b=>b.bank==='west').map(b=>String(b.id))};
const inland=query.get('inland')==='review'?(inlandAtlas?prepareNanjingInlandContextLOD(scene,nanjing,{...inlandOptions,atlas:inlandAtlas,autoLOD:false}):prepareNanjingInlandContext(scene,nanjing,inlandOptions)):null;
const inlandLODReview=()=>({requested:inlandLODRequested,error:inlandAtlasError,verified:!!inlandAtlas,automatic:inlandAuto,lod:inland?.audit().lod??null});
let continuationReflectionError=null;
const continuationReflectionRequested=query.get('continuationReflect')==='review';
if(continuationReflectionRequested){try{if(!inland||!nanjingReflection35)throw Error('Requires native mapped inland and native Nanjing reflector');nanjingReflection35.prepareContinuation(inland.group.getObjectByName('Visual continuation of native paver surface'));}catch(e){continuationReflectionError=String(e);}}
const continuationReflectionAudit=()=>({requested:continuationReflectionRequested,error:continuationReflectionError,review:nanjingReflection35?.continuationAudit()??null});
let continuationLamps=null,continuationLampsError=null;
const continuationLampsRequested=query.get('continuationLamps')==='review';
if(continuationLampsRequested){try{if(!inland||!nanjing)throw Error('Requires source mapped continuation and native walk');continuationLamps=attachNanjingContinuationLightrowV71(scene,inland,nanjing);}catch(e){continuationLampsError=String(e);}}
const continuationLampsAudit=()=>({requested:continuationLampsRequested,error:continuationLampsError,review:continuationLamps?.audit()??null});
const contextMineral=(()=>{if(query.get('westFacades')!=='review'&&query.get('westTerminus')!=='review'&&query.get('southFacades')!=='review'&&query.get('jialing')!=='review')return null;const t=new T.TextureLoader();let o={};for(const [k,n] of [['map','stone'],['normalMap','normal'],['roughnessMap','rough']]){const tex=t.load('./bank12-stone/'+n+'.webp');tex.colorSpace=k==='map'?T.SRGBColorSpace:T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8;o[k]=tex;}return o})();
const northFront=query.get('westFacades')==='review'?addNanjingWestFacades(scene,{terrainPlan,enabled:false,mineralMaps:contextMineral}):null;
const southFront=query.get('southFacades')==='review'?addNanjingSouthFacades(scene,{terrainPlan,enabled:false,mineralMaps:contextMineral}):null;
southFront?.setEnabled(false);
const jialingFacade=query.get('jialing')==='review'?addJialingFacade(scene,{terrainPlan,enabled:false,mineralMaps:contextMineral,plinthMaps:contextMineral}):null;
const jialingReview=()=>jialingFacade?({enabled:jialingFacade.group.visible,triangles:jialingFacade.stats.triangles,draws:jialingFacade.stats.draws,heights:jialingFacade.stats.heights,levels:jialingFacade.stats.levels,footprintArea:jialingFacade.stats.footprintArea,reviewedIds:JIALING_FACADE_IDS,sourceVisibility:context.reviewVisibility()}):null;
let no61Retail=null,no61RetailError=null;
const no61RetailRequested=query.get('no61Retail')==='review'&&!!southFront;
if(no61RetailRequested){let signTexture=null;try{signTexture=await loadNo61SignV1(location.href);no61Retail=attachNo61RetailV1(southFront,{terrainPlan,signTexture,environmentFor:mode=>palaceHdrResources?.ready[mode]??null});}catch(e){signTexture?.dispose();no61RetailError=String(e);}}
const no61RetailReview=()=>({requested:no61RetailRequested,error:no61RetailError,review:no61Retail?.audit()??null});
let terminusAtlas=null,terminusAtlasError=null;
const terminusLODRequested=query.get('westTerminus')==='review'&&query.get('westTerminusLOD')==='review';
if(terminusLODRequested){try{terminusAtlas=await fetchWestTerminusAtlas({base:location.href});}catch(e){terminusAtlasError=String(e);}}
const terminusOptions={terrainPlan,enabled:false,sandstone:contextMineral,tile:contextMineral,sourceIds:[...bundFrame.context.filter(b=>b.bank==='west').map(b=>String(b.id)),...(inland?.audit().ids||[])]};
const terminusContext=query.get('westTerminus')==='review'?(terminusAtlas?addWestTerminusWithLOD(scene,{...terminusOptions,atlas:terminusAtlas,autoLOD:false}):addWestTerminusV1(scene,terminusOptions)):null;
const terminusLODAudit=()=>({requested:terminusLODRequested,verified:!!terminusAtlas,error:terminusAtlasError,atlas:terminusAtlas?{...WEST_TERMINUS_ATLAS_PIN}:null,review:terminusContext?.audit()??null});
const peaceBake=query.get('peaceBake')==='review'?await preparePeaceUpperLight(wgroup,peacePins,{path:"./peace-light-v4-assets",enabled:false}):null;
const surveyLightRequested=query.get('palaceSurveyBake')==='review'&&query.get('palaceSurvey')==='v76';
const palaceBake=surveyLightRequested?await preparePalaceSurveyLightV80(wgroup,query.get('palaceSurveyDenoise')==='review'?surveyDenoisedPins:surveyLightPins,{path:query.get('palaceSurveyDenoise')==='review'?'./palace-survey-light-v83-denoised-assets':'./palace-survey-light-v80-assets',enabled:false}):query.get('palaceBake')==='review'&&query.get('palaceSurvey')!=='v76'?await preparePalaceUpperLight(wgroup,palacePins,{path:'./palace-light-v2-assets',enabled:false}):null;
const palaceBrick=query.get('palaceBrick')==='review'?await preparePalaceBrick(wgroup,brickPins,query.get('palaceSurvey')==='v76'?surveyCreamPins.target[0]:palacePins.target[0],{enabled:false}):null;
const surveyCreamRequested=query.get('palaceSurveyCream')==='review'&&query.get('palaceSurvey')==='v76';let surveyCream=null,surveyCreamError=null;
if(surveyCreamRequested){try{if(!palaceBrick)throw Error('V79 source metric brick required');surveyCream=attachSurveyCreamV79(wgroup,{enabled:false});}catch(e){surveyCreamError=String(e);}}
const surveyWarmRequested=query.get('surveyWarm')==='review'&&query.get('palaceSurvey')==='v76';let surveyWarm=null,surveyWarmError=null;if(surveyWarmRequested){try{if(!surveyCream)throw Error('PCW1 exact V79 material required');surveyWarm=await attachSurveyCreamWarmPCW1(wgroup,{enabled:false});}catch(e){surveyWarmError=String(e);}}

if(R.physicalLighting30){
 const targets=[wgroup,ground,planting?.group,rail,nanjing?.group,ferry.vessel];
 if(query.get('lighting45')==='review'){
  if(!palaceHdrResources)throw Error('V45 shared lighting requires exact Palace HDR stream (hdrStream=v1&palace=v39)');
  await R.physicalLighting30.register(targets,ground,{sharedEnvironments:palaceHdrResources.ready});R.physicalLighting30.setOptions({ibl:false,ao:false,sun:false,bloom:true});
 }else await R.physicalLighting30.register(targets,ground);
}
const routeStart=terrainPlan.routeStart,routeEnd=terrainPlan.routeEnd;
const rootConnectorY=useF03?groundHit(...rootConnectorStart)?.point.y:null;
if(useF03&&(!useV6||!Number.isFinite(rootConnectorY)||Math.abs(rootConnectorY)>.012))throw Error('Missing verified root F03 floor seam');
const connector=useF03?await buildConnectorF03(scene,{rootY:rootConnectorY,deckY,textureBase:'./private-assets/f03-textures/',includeContext:false,includeTower:true,includeRail:true,includeDeck:true,startAtSouthing:270,includeSouthernHeroes:useSouthern}):null;
const southContext=useSouthernContext?await buildSouthernContextF03C(scene,{rootY:rootConnectorY,deckY,textureBase:'./private-assets/f03-textures/',startS:270}):null;
const longitudinalChunks=query.get('chunkplan')==='longitudinal';
const batchRequested=query.get('contextbatch')==='v1'||query.get('contextbatch')==='review';
if(batchRequested&&query.has('chunks'))throw Error('Use only one context optimization candidate');
const contextBatch=batchRequested?addStaticContextBatches([context.group,southContext?.buildings,southContext?.street],{renderer:R.renderer,enabled:query.get('contextbatch')==='v1',cellM:96,minTriangles:12000,minSpan:110,axis:'xz',exclude:o=>o.name.includes('context land')||o.name.includes('terrain')||o.name.includes('shore')||o.name.includes('seam')}):null;
const chunkTrial=query.has('chunks')?addStaticContextChunks(longitudinalChunks?[southContext?.buildings,southContext?.street]:[context.group,southContext?.buildings,southContext?.street],{enabled:query.get('chunks')==='1',cellM:longitudinalChunks?192:96,axis:longitudinalChunks?'z':'xz',minTriangles:longitudinalChunks?12000:256,exclude:o=>o.name.includes('context land')||o.name.includes('terrain')||o.name.includes('shore')||o.name.includes('seam')}):null;
const connectorWalker=connector?makeConnectorTraversal({rootY:rootConnectorY,deckY}):null;
function connectorFloor(arc,lateral){
 const p=connectorSample(arc,lateral,{rootY:rootConnectorY,deckY});
 const objects=p.en[1]<=270.?[ground,...connector.floors]:connector.floors;
 const h=groundHit(...p.en,objects);return {p,hit:h,valid:!!h&&Math.abs(h.point.y-p.floor)<.08};
}
function auditSouthernClearance(){
 if(!southContext)return {enabled:false};let n=0,fails=[];const testRay=new T.Raycaster();
 const targets=[southContext.ground,southContext.buildings,southContext.street];
 const examine=(e,z,floor,label)=>{n++;testRay.set(new T.Vector3(...toWorld(e,z,160)),down);const hs=testRay.intersectObjects(targets,true);const hit=hs.find(h=>h.point.y>floor+.12&&h.point.y<floor+2.25);if(hit)fails.push({label,e,z,floor,y:hit.point.y,name:hit.object.name||hit.object.material?.name});};
 for(let a=0;a<=CONNECTOR_LENGTH;a+=25)for(const l of [-1,0,1]){const v=connectorFloor(Math.min(a,CONNECTOR_LENGTH),l);examine(...v.p.en,v.p.floor,'connector');}
 for(const bank of ['west','east'])for(let a=0;a<terminalLengthActive(bank);a+=10)for(const l of [-.25,0,.25]){const v=terminalFloor(bank,a,l);examine(...v.p.en,v.p.floor,bank);}
 return {enabled:true,n,failed:fails.length,firstFails:fails.slice(0,8),scope:'Actual root-integrated native F03C surfaces, disjoint context low-body ray checks; normal scene camera is not a full survey.'};
}
function auditConnectorNative(){
 if(!connector)return null;let n=0,fail=[],max=0;
 for(let a=0;a<=CONNECTOR_LENGTH+.3;a+=.50)for(const l of [-1,0,1]){
  const v=connectorFloor(Math.min(a,CONNECTOR_LENGTH),l);n++;
  if(!v.valid)fail.push({arc:a,l,EN:v.p.en,actual:v.hit?.point.y??null,design:v.p.floor});
  else max=Math.max(max,Math.abs(v.hit.point.y-v.p.floor));
 }
 const end=connectorFloor(CONNECTOR_LENGTH,0),west=terminalFloor('west',0,0);
 return {n,failed:fail.length,firstFails:fail.slice(0,8),maxFloorDelta:max,centerSeamM:Math.hypot(end.p.en[0]-west.p.en[0],end.p.en[1]-west.p.en[1]),heightSeamM:Math.abs(end.hit?.point.y-west.hit?.point.y),length:CONNECTOR_LENGTH,firstNewDeckS:270};
}
const routePose=(s,bearing,elevation)=>{const [e,z]=terrainPlan.center(s);const h=groundHit(e,z);if(!h)throw Error('Missing model support at '+e+' '+s);return [e,z,h.point.y+1.65,bearing,elevation];}
const mouth=bundFrame.nanjingPedestrianEndEN,reveal=bundFrame.frame.anchorEN;
const approach=(e,bearing,elevation)=>{let hit=groundHit(e,mouth[1]);if(!hit)throw Error('No crossing support '+e);return [e,mouth[1],hit.point.y+1.65,bearing,elevation];};
const landStations={
 ...(inland?{inlandReviewSichuan:(()=>{const t=[-262,-88.15],h=groundHit(...t,[ground,...inland.group.children[1].children,...context.group.children.filter(o=>o.name==='joined context land excluding heritage footprint')]);if(!h)throw Error('Missing inland view support');return [...t,h.point.y+1.65,250,6];})()}:{}),
 customsFront:[20,114,1.65,267.7,19],customsNorth:[12,90,1.65,261.5,13],customsSouth:[23,138,1.65,285.8,13],
 ...(nanjing?{nanjingStart:[nanjing.path[0].e,nanjing.path[0].s,groundHit(nanjing.path[0].e,nanjing.path[0].s).point.y+1.65,78,4],nanjingMid:[nanjing.path[80].e,nanjing.path[80].s,groundHit(nanjing.path[80].e,nanjing.path[80].s).point.y+1.65,80,4]}:{}),
 streetApproach:nanjing?[nanjing.path[0].e,nanjing.path[0].s,groundHit(nanjing.path[0].e,nanjing.path[0].s).point.y+1.65,78,4]:approach(mouth[0]+7,90,4),
 crossing:approach(-52,90,4),
 reveal:routePose(routeStart,95,6),
 heritage:routePose(routeStart,270,16),
 revealShift:routePose(routeStart+8,95,6),
 centralWest:routePose(7,270,7),
 centralWestShift:routePose(12,270,7),
 centralEast:routePose(7,95,5),
 end:routePose(routeEnd,95,5)
};
// Source footprint collision is a plan-level check, never a current street
// survey. Exclude duplicated heritage mapped IDs; all actual candidate meshes
// use the identical underlying rigid map frame.
const ids=new Set(heritageSource.buildings.map(b=>b.id));
const footprints=[...heritageSource.buildings,...bundFrame.context.filter(b=>b.bank==='west'&&!ids.has(b.id))];
function signedDistance(e,s,ring){
 let inside=false,best=Infinity;
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz;
 const t=n?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dz)/n)):0;best=Math.min(best,Math.hypot(e-a[0]-dx*t,s-a[1]-dz*t));
 if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return inside?-best:best;
}
function mappedMargin(e,s){return Math.min(...footprints.map(x=>signedDistance(e,s,x.ring)));}
const streetLife=query.get('approachPeople')==='v61'?await addStreetLifeV61(scene,nanjing,{enabled:true,groundAt:(e,s)=>groundHit(e,s,[ground,...(inland?inland.group.children[1].children:[])])?.point.y,toWorld,mappedMargin,spatialCull:true,nearContact:true,farNativeCull:query.get('farNativeCull')==='v63',farNativeLOD:query.get('farNativeLOD')==='v64',v64IndexPin,nearDensityV65:query.get('nearDensity')==='v65',nearHumanLookV70:query.get('humanLook')==='v70',midDensityV70:query.get('midLife')==='v70'}):null;
streetLife?.setVisible(false);
const distinctPeopleQuery=query.get('distinctPeople'),distinctTier=query.get('crowdTier')??'source',distinctFlow=query.get('streetFlow')==='v79',expandedFlow=distinctFlow&&query.get('expandedFlow')==='1';
let distinctPeople=null,distinctPeopleError=null;
const distinctPeopleAudit=()=>({requested:distinctPeopleQuery,textureTier:distinctTier,distinctFlow,expandedFlow,error:distinctPeopleError,review:distinctPeople?.audit()??null});
if(distinctPeopleQuery){
 try{
   if(!(distinctFlow?['near','far','all','nearWalking','nearStationary']:['near','far','all']).includes(distinctPeopleQuery)||!nanjing||!inland||!streetLife||query.get('humanLook')!=='v70'||query.get('midLife')!=='v70')throw Error('Distinct cohort requires verified V73 near/mid source layout and mapped native pavers');
   const continuation=inland.group.getObjectByName('Visual continuation of native paver surface');
   if(!continuation?.isMesh)throw Error('Missing source native continuation floor');
   distinctPeople=await (distinctFlow?addNativeStreetLifeV79:addNativeStreetLifeV74)(scene,nanjing,{enabled:true,initialVisible:false,cohort:distinctPeopleQuery,expandedFar:expandedFlow,baseURL:location.href,mappedMargin,toWorld,groundAt:(e,s)=>groundHit(e,s,[nanjing.floor])?.point.y,contextGroundAt:(e,s)=>groundHit(e,s,[continuation])?.point.y,assetPinFor:spec=>(distinctFlow?v79TexturePin:v74TexturePin)(spec,distinctTier),projectedHeightAudit:v74ProjectedHeightPx});
 }catch(e){distinctPeopleError=String(e);console.warn('Distinct optional cohort unavailable; original verified street life preserved',e);}
}


function auditJoinedRoute(){
  // Actual native ray tests, with 0.6m lateral model footprint margin. Water and
  // mirror materials are not considered walking support.
  const path=terrainPlan.path();let support=0,maxFloorOffset=0,minMargin=Infinity,minBuilding=Infinity;
  for(const p of path){if(!p.valid)throw Error('Common route outside modeled boundary '+p.s);minMargin=Math.min(minMargin,p.marginM);
   for(let d of [-.6,0,.6]){let hit=groundHit(p.e+d,p.s);if(!hit)throw Error('Native ground hole at '+p.s+' '+d);support++;maxFloorOffset=Math.max(maxFloorOffset,Math.abs(hit.point.y));if(Math.abs(hit.point.y)>.04)throw Error('Walk upper deck floor displaced '+p.s);}
   minBuilding=Math.min(minBuilding,mappedMargin(p.e,p.s));
  }
  let crossingSupport=0,maxStep=0,minCrossMargin=Infinity,previous=null;
  const n=Math.ceil((reveal[0]-mouth[0])/.5),heightSamples=[];
  for(let i=0;i<=n;i++){const e=mouth[0]+(reveal[0]-mouth[0])*i/n,s=mouth[1];
    let hit=groundHit(e,s);if(!hit)throw Error('No source mapped crossing floor '+e);
    const y=hit.point.y;crossingSupport++;minCrossMargin=Math.min(minCrossMargin,mappedMargin(e,s));if(previous!==null)maxStep=Math.max(maxStep,Math.abs(y-previous));previous=y;heightSamples.push([e,y]);}
  if(minCrossMargin<.6||minBuilding<.6)throw Error('Mapped footprint clearance failed');
  if(maxStep>.18+.005)throw Error('Crossing floor step exceeds modeled threshold '+maxStep);
  let length=0;for(let i=1;i<path.length;i++)length+=Math.hypot(path[i].e-path[i-1].e,path[i].s-path[i-1].s);
  const a={variant:useV6?'v6':'baseline',modeledWalkSamples:path.length,nativeGroundProbes:support,maxUpperFloorOffsetM:maxFloorOffset,minProposedWalkMarginM:minMargin,minFootprintClearanceM:minBuilding,crossingNativeProbes:crossingSupport,crossingLengthM:reveal[0]-mouth[0],maxCrossingFloorStepM:maxStep,minCrossingFootprintClearanceM:minCrossMargin,shorePathLengthM:length,totalProposedPathLengthM:length+reveal[0]-mouth[0],shoreSeamMapErrorM:terrainPlan.shoreErrorM,crossingHeightRangeM:[Math.min(...heightSamples.map(x=>x[1])),Math.max(...heightSamples.map(x=>x[1]))],rootRailGroups:scene.children.filter(x=>x.name==='mapped-edge provisional river rail').length,waterClip,levelWetRoad,limits:'Mapped and inferred terrain/candidate floor support only; not a current street-access or full locomotion/collision approval.'};
  if(a.rootRailGroups!==1)throw Error('duplicate root rail');
  if(useV6){
   const seam=context.group.getObjectByName('joined context land excluding heritage footprint');if(!seam)throw Error('No context seam mesh');
   let max=0,probes=0;for(let s of [-246,-132,-45,-18,0,45,75,148,174,194,228,258,270]){
    const l=groundHit(-249.99,s,[ground]),r=groundHit(-250.01,s,[seam]);if(!l||!r)throw Error('Land seam hole '+s);max=Math.max(max,Math.abs(l.point.y-r.point.y));probes++;
   }
   for(let [s,k] of [[terrainPlan.a,-1],[terrainPlan.b,1]]){
    const e=terrainPlan.east(s)-3,l=groundHit(e,s-k*.002,[ground]),r=groundHit(e,s+k*.002,[seam]);if(!l||!r)throw Error('End seam hole '+s);max=Math.max(max,Math.abs(l.point.y-r.point.y));probes++;
   }
   if(max>.02)throw Error('West/seam y disagreement '+max);
   let roadSupport=0,maxRoadGrade=0;for(let s of [-30,-12,0,12,24,48,72,168,194,216,240,258]){
    let e=terrainPlan.rows.find(r=>r[0]===s)?.[5];if(e===undefined){const R=terrainPlan.rows,j=R.findIndex(r=>r[0]>=s),a=R[j-1],b=R[j],t=(s-a[0])/(b[0]-a[0]);e=a[5]+t*(b[5]-a[5]);}
    let hit=groundHit(e,s);if(!hit)throw Error('Road support missing');let grade=profile.grade(s);maxRoadGrade=Math.max(maxRoadGrade,Math.abs(hit.point.y-grade));roadSupport++;
   }if(maxRoadGrade>.06)throw Error('Lower road grade disagreement '+maxRoadGrade);
   const landWater=groundHit(14.8,209.6,[R.water]),iver=groundHit(440,200,[R.water]),ferryWater=groundHit(...budMidpoint(),[R.water]);
   if(landWater||!iver||!ferryWater)throw Error('Water cutout invalid');
   const modelHit=groundHit(terrainPlan.center(7)[0],7,[R.model]);if(modelHit)throw Error('Unexpected duplicated old model geometry on upper deck');
   Object.assign(a,{seamNativeProbes:probes,maxSeamHeightMismatchM:max,lowerRoadNativeProbes:roadSupport,maxRoadGradeMismatchM:maxRoadGrade,underPlazaWaterAbsent:true,actualRiverWaterY:iver.point.y,ferryMidWaterY:ferryWater.point.y,frozenEastModelNoHitAtCentral:true,planting:planting?.stats,captureEraEnabled:!!plaza});
  }
  return a;
}
function budMidpoint(){return bundFrame.stations.ferry_midpoint;}
let lastSelection={name:'streetApproach',mode:'dusk',progress:.35};
function select(name,mode='dusk',progress=.35,look=null){palaceHdrResources?.requireMode(mode);
 if(nearSkyline(name))requireSkyline();
 lastSelection={name,mode,progress};riverTrafficActive=name.startsWith('ferry')||name.startsWith('terminal');
 context.setMode(mode);southContext?.setMode(mode);wgroup.userData.setV9Mode?.(mode);if(connector){connector.mat.lamp.emissiveIntensity=mode==='day'?0:mode==='dusk'?1.10:1.55;for(const m of connector.mat.leafMaps||[])m.emissiveIntensity=mode==='day'?0:mode==='dusk'?.09:.13;}traffic.update(0,mode);people.update(0);for(const [l,p] of plantLights)l.intensity=mode==='day'?0:mode==='dusk'?p*.8:p;lamplight.color.setHex(rail28Metrics?(mode==='day'?0xc5c8c0:mode==='dusk'?0xfff0cc:0xfff3d9):(mode==='day'?0xbebdb2:mode==='dusk'?0xe9d5b5:0xffe3b2));for(const l of bankLights)l.intensity=mode==='day'?0:mode==='dusk'?38:55;for(const l of wash)l.intensity=mode==='day'?0:frontage10?0:frontage9?(mode==='dusk'?720:1300):(mode==='dusk'?1800:2400);
 if(name.startsWith('terminal')){if(!terminals)throw Error('F02 terminals are opt-in');const bank=name==='terminalWest'?'west':'east',arc=bank==='west'?2:terminalLengthActive('east')-2;const p=terminalSampleActive(bank,arc,0);progress=bank==='west'?0:1;lastSelection.progress=progress;const pose=ferryAt(progress);const native=terminalFloor(bank,arc,0),eyeY=(native.hit?.point.y??p.floor)+EYE_HEIGHT_M;return {...drawWithProbe(p.en[0],p.en[1],eyeY,p.heading,3,mode,51),name,mode,progress,eyeHeight:EYE_HEIGHT_M,worldEN:[...p.en,eyeY],vesselPose:pose,terminal:true,nativeTerminalSupported:native.valid};}
 const pose=ferryAt(progress);let coords=landStations[name], vesselEye=false;
 if(name.startsWith('ferry')){
  // F01 cabin and deck have fixed local support at Y=0. Look from an unobstructed
  // open end, 2.5 m toward the bow, not through the roof or outside vessel.
  const local=modern?new T.Vector3(name==='ferryWest'?-4.42:4.42,1.65,3.8):new T.Vector3(1.8,1.65,name==='ferryWest'?9.6:-9.6);if(!modern&&name==='ferryWest')local.x=-1.8;
  ferry.vessel.updateMatrixWorld(true);const P=ferry.vessel.localToWorld(local);const en=fromWorld(P.x,P.y,P.z);
  coords=[en[0],en[1],en[2],name==='ferryWest'?270:name==='ferryEast'?80:330,5];vesselEye=true;
 }
 if(!coords)throw Error(name);
 const x=drawWithProbe(...coords.slice(0,3),...(look||coords.slice(3)),mode,51);
 const floor=vesselEye?deckY:groundHit(coords[0],coords[1])?.point.y;return {...x,name,mode,progress,deckY,eyeHeight:coords[2]-floor,worldEN:coords.slice(0,3),vesselPose:pose,variant:useV6?'v6':'baseline'}
}
window.act34BootTrace.push('before materialsReady'); await materialsReady();window.act34BootTrace.push('materials ready');uninstallTexturePool?.();manager.itemStart=originalStart;manager.itemEnd=originalEnd;if(materialError)throw Error('Missing local material: '+materialError);
// Provisional continuous first-person controller on the locally verified
// source-aligned walking strip. No teleport from Bund to the distant pier.
const routePath=nanjing?[...nanjing.path]:[];
const crossingN=Math.ceil((reveal[0]-mouth[0])/.5);
for(let i=nanjing?3:0;i<crossingN;i++)routePath.push({e:mouth[0]+(reveal[0]-mouth[0])*i/crossingN,s:mouth[1]});
routePath.push(...terrainPlan.path().map(p=>({e:p.e,s:p.s})));
function nativeDeckSupported(x,z){
 ferry.vessel.updateMatrixWorld(true);
 const origin=ferry.vessel.localToWorld(new T.Vector3(x,.35,z));
 ray.set(origin,down);
 const h=ray.intersectObject(ferry.vessel,true)[0];
 if(!h)return false;const p=ferry.vessel.worldToLocal(h.point.clone());
 return Math.abs(p.y)<.045;
}
const controller=createRoamController({terrainPlan,mouth,reveal,footprintMargin:mappedMargin,groundHeight:(e,s)=>groundHit(e,s)?.point.y,deckSupported:nativeDeckSupported,routePath,extraLandDomain:nanjing?.allowed});
const ropePositions=[],ropeIndices=[];
for(let i=0;i<routePath.length;i++){
 const a=routePath[Math.max(0,i-1)],b=routePath[Math.min(routePath.length-1,i+1)],p=routePath[i],de=b.e-a.e,ds=b.s-a.s,d=Math.hypot(de,ds)||1;
 const h=groundHit(p.e,p.s)?.point.y;if(!Number.isFinite(h))throw Error('Missing Breeze Thread support');
 for(let sign of [-1,1])ropePositions.push(...toWorld(p.e+sign*.085*ds/d,p.s-sign*.085*de/d,h+.025));
 if(i){const k=i*2;ropeIndices.push(k-2,k-1,k,k-1,k+1,k);}
}
const ribbonGeo=new T.BufferGeometry();ribbonGeo.setAttribute('position',new T.Float32BufferAttribute(ropePositions,3));ribbonGeo.setIndex(ropeIndices);
const ribbon=new T.Mesh(ribbonGeo,new T.MeshBasicMaterial({color:0xe9d2a0,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));ribbon.name='on-demand Breeze Thread only';ribbon.visible=false;scene.add(ribbon);
let roaming=false,roamMode='dusk',moveTarget=null,rafId=null,lastT=0,keys=new Set();
const terminalTraversal=modern?makeF05Traversal({deckY,tide,...(ferryMuseum?{advanceDeck:ferryMuseum.advance}:{})}):makeTerminalTraversal();let connectorActive=false,connectorReverseIntent=null,connectorGuide=false,connectorBearing=90,connectorPitch=4,connectorElapsed=0,connectorDistance=0,connectorBlocked=0;
let terminalActive=false,terminalBearing=90,terminalPitch=4,terminalElapsed=0,terminalDistance=0,terminalGuide=false,terminalBlocked=0;
function startLandRoam(station='streetApproach',mode='dusk'){palaceHdrResources?.requireMode(mode);
 connectorActive=false;connectorReverseIntent=null;terminalActive=false;if(!useV6)throw Error('Roam is supported only in the source-aligned V6 west candidate');
 const p=landStations[station];if(!p)throw Error('Unknown land station');roamMode=mode;select(station,mode);controller.startLand(p[0],p[1],p[3],p[4]);prefetchSkyline();roaming=true;moveTarget=null;return {...controller.state};
}
function startDeckRoam(station='ferryEast',progress=0,mode='night'){palaceHdrResources?.requireMode(mode);
 requireSkyline();
 if(modern){connectorActive=false;terminalActive=true;roamMode=mode;select(station,mode,progress);let side=station==='ferryWest'?-1:1;
  terminalTraversal.inspect({stage:'deck',level:'upper',x:side*4.42,z:3.8,progress,riding:false});terminalBearing=station==='ferryWest'?270:80;terminalPitch=5;terminalElapsed=0;terminalDistance=0;terminalBlocked=0;terminalGuide=false;roaming=true;moveTarget=null;return terminalState();}
 connectorActive=false;terminalActive=false;roamMode=mode;select(station,mode,progress);const x=station==='ferryWest'?-1.8:1.8,z=station==='ferryWest'?9.6:-9.6;
 controller.startFerry(x,z,progress,station==='ferryWest'?270:80,5);roaming=true;moveTarget=null;return {...controller.state};
}
function terminalFloor(bank,arc,lateral){
 const p=terminalSampleActive(bank,arc,lateral);
 if(modern){const w=p.world;ray.set(new T.Vector3(w[0],w[1]+.22,w[2]),down);
  const hits=ray.intersectObjects([...terminals[bank].floors.filter(o=>o.visible),ferry.decks,ferry.steps],true);
  const hit=hits.find(x=>Math.abs(x.point.y-w[1])<.075);
  return {p,hit,valid:!!hit};}
 const floors=(bank==='west'?terminals.westRoute:terminals.eastRoute).floors.filter(o=>o.visible);
 ray.set(new T.Vector3(...toWorld(p.en[0],p.en[1],p.floor+1.0)),down);let hit=ray.intersectObjects(floors,true)[0];return {p,hit,valid:!!hit&&Math.abs(hit.point.y-p.floor)<.08};
}
function startTerminalRoam(bank='west',mode='night'){palaceHdrResources?.requireMode(mode);
 requireSkyline();
 if(!terminals)throw Error('Use ?terminals=f02 for experimental terminal walk');connectorActive=false;terminalActive=true;roamMode=mode;terminalElapsed=0;terminalDistance=0;terminalBlocked=0;terminalGuide=false;
 const arc=bank==='west'?2:terminalLengthActive('east')-2,progress=bank==='west'?0:1,p=terminalSampleActive(bank,arc,0);
 terminalTraversal.inspect(modern?{stage:bank,arc,lateral:0,level:'lower',x:0,z:0,progress,riding:false}:{stage:bank,arc,lateral:0,localX:0,localZ:bank==='west'?12.499:-12.499,progress,riding:false});
 terminalBearing=p.heading;terminalPitch=3;select(bank==='west'?'terminalWest':'terminalEast',mode,progress);roaming=true;moveTarget=null;return terminalState();
}
function terminalState(){return {...terminalTraversal.state,area:'terminal',bearing:terminalBearing,pitch:terminalPitch,elapsed:terminalElapsed,distanceM:terminalDistance,guide:terminalGuide,blockedMoves:terminalBlocked};}
function lookRoam(dx,dy){if(connectorActive){connectorBearing=(connectorBearing+dx+360)%360;connectorPitch=Math.max(-85,Math.min(85,connectorPitch+dy));return connectorState();}if(!terminalActive)return controller.look(dx,dy);terminalBearing=(terminalBearing+dx+360)%360;terminalPitch=Math.max(-85,Math.min(85,terminalPitch+dy));return terminalState();}
function drawTerminalRoam(){riverTrafficActive=true;const st=terminalTraversal.state;const pose=ferryAt(st.progress);ribbon.visible=false;traffic.update(terminalElapsed,roamMode);people.update(terminalElapsed);let en,eye,valid;
 if(st.stage==='deck'&&modern){const v=modernDeckFloor(st.level,st.x,st.z);const p=v.p;en=fromWorld(p.x,(v.hit?.point.y??p.y)+EYE_HEIGHT_M,p.z);valid=v.valid;eye=EYE_HEIGHT_M;}else if(st.stage==='deck'){ferry.vessel.updateMatrixWorld(true);const p=ferry.vessel.localToWorld(new T.Vector3(st.localX,EYE_HEIGHT_M,st.localZ));en=fromWorld(...p.toArray());valid=Math.abs(st.localZ)>12.45||nativeDeckSupported(st.localX,st.localZ);eye=EYE_HEIGHT_M;}
 else {const v=terminalFloor(st.stage,st.arc,st.lateral);en=[...v.p.en,(v.hit?.point.y??v.p.floor)+EYE_HEIGHT_M];valid=v.valid;eye=EYE_HEIGHT_M;}
 return {...drawWithProbe(...en,terminalBearing,terminalPitch,roamMode,51,terminalElapsed),state:terminalState(),actualEyeHeight:eye,worldEN:en,nativeTerminalSupported:valid,vesselPose:pose};
}
// Native lower-side contemporary boat/berth traversal. F05 source
// route/dock/level semantics are kept independent of legacy end-gate model.
function advanceModernTerminal(seconds,input={},draw=true){
 for(let left=seconds;left>1e-8;){
  const dt=Math.min(.05,left);left-=dt;const st=terminalTraversal.state;
  const fv=headingVector(terminalBearing),rv=headingVector(terminalBearing+90);let de=(input.forward||0)*fv[0]+(input.right||0)*rv[0],ds=(input.forward||0)*fv[1]+(input.right||0)*rv[1];const len=Math.hypot(de,ds);if(len>1){de/=len;ds/=len;}
  de*=1.28*dt;ds*=1.28*dt;let next,along=0;
  if(st.stage==='deck'){
   const yaw=crossingF05(st.progress).yaw;let localX=-Math.cos(yaw)*de+Math.sin(yaw)*ds,localZ=-Math.sin(yaw)*de-Math.cos(yaw)*ds;
   next=terminalTraversal.deckAdvance(localX,localZ,dt);
  }else{
   const p=terminalSampleActive(st.stage,st.arc,st.lateral),axis=headingVector(p.heading),normal=headingVector(p.heading+90);
   along=terminalGuide&&len<1e-6?1.28*dt:de*axis[0]+ds*axis[1];const lat=de*normal[0]+ds*normal[1];
   next=terminalTraversal.routeAdvance(along,lat);
  }
  ferryAt(next.progress);let ok=next.stage==='deck'?modernDeckFloor(next.level,next.x,next.z).valid:terminalFloor(next.stage,next.arc,next.lateral).valid;
  if(!ok){terminalTraversal.inspect({...st,progress:st.stage==='deck'?next.progress:st.progress,riding:st.stage==='deck'?next.riding:st.riding});terminalBlocked++;}
  else if(st.stage==='deck'&&next.stage==='deck')terminalDistance+=Math.hypot(next.x-st.x,next.z-st.z);
  else if(st.stage===next.stage)terminalDistance+=Math.hypot(next.arc-st.arc,next.lateral-st.lateral);
  terminalElapsed+=dt;
  if(ok&&reverseWestJoin(st,next,along,[de,ds]))return advanceConnector(left,input,draw);
 }
 return draw?drawTerminalRoam():terminalState();
}
function advanceTerminalRoam(seconds,input={},draw=true){
 if(modern)return advanceModernTerminal(seconds,input,draw);
 for(let left=seconds;left>1e-8;){const dt=Math.min(.05,left);left-=dt;let st=terminalTraversal.state,base;
  if(st.stage==='deck'){const u=terminalCrossingUnit();base=Math.atan2(u[0],-u[1])*180/Math.PI;}else base=sampleTerminal(st.stage,st.arc,st.lateral,deckY).heading;
  const fv=headingVector(terminalBearing),rv=headingVector(terminalBearing+90),axis=headingVector(base),side=headingVector(base+90);
  let de=(input.forward||0)*fv[0]+(input.right||0)*rv[0],ds=(input.forward||0)*fv[1]+(input.right||0)*rv[1];const len=Math.hypot(de,ds);if(len>1){de/=len;ds/=len;}
  let along=(de*axis[0]+ds*axis[1])*1.35*dt,lat=(de*side[0]+ds*side[1])*1.35*dt;
  if(terminalGuide&&len<1e-6&&st.stage!=='deck')along=1.35*dt;
  const next=terminalTraversal.advance(along,lat,dt);let ok=true;
  if(next.stage!=='deck'){const v=terminalFloor(next.stage,next.arc,next.lateral);ok=v.valid;}
  // Actual moving deck floor checks for interior; 1 mm source seam
  // has separately verified F02 bridge support at the endpoints.
  if(next.stage==='deck'&&Math.abs(next.localZ)<12.45){ferryAt(next.progress);ok=nativeDeckSupported(next.localX,next.localZ);}
  if(!ok){terminalTraversal.inspect({...st,progress:st.stage==='deck'?next.progress:st.progress,riding:st.stage==='deck'?next.riding:st.riding});terminalBlocked++;}
  else if(st.stage==='deck'&&next.stage==='deck')terminalDistance+=Math.hypot(next.localX-st.localX,next.localZ-st.localZ);
  else if(st.stage===next.stage)terminalDistance+=Math.hypot(next.arc-st.arc,next.lateral-st.lateral);
  terminalElapsed+=dt;
  if(ok&&reverseWestJoin(st,next,along,[de,ds]))return advanceConnector(left,input,draw);
 }
 return draw?drawTerminalRoam():terminalState();
}
function auditTerminalIntegration(){
 if(!terminals)return null;let probes=0,failed=0,maxFloorOffset=0,contextOcclusion=0;const nativeOccluders={};
 for(const bank of ['west','east']){ferryAt(bank==='west'?0:1);const length=terminalLengthActive(bank),arcs=[];for(let a=0;a<length;a+=.25)arcs.push(a);arcs.push(length);for(const arc of arcs){const sample=terminalSampleActive(bank,arc,0);
  for(const x of [-Math.min(.4,sample.halfWidth*.65),0,Math.min(.4,sample.halfWidth*.65)]){const f=terminalFloor(bank,arc,x);probes++;if(!f.valid)failed++;else maxFloorOffset=Math.max(maxFloorOffset,Math.abs(f.hit.point.y-f.p.floor));const h=groundHit(...f.p.en,[R.model]);if(h&&h.point.y>f.p.floor+.12&&h.point.y<f.p.eyeY+3){contextOcclusion++;nativeOccluders[h.object.material.name]=(nativeOccluders[h.object.material.name]||0)+1;}}
 }}
 return {probes,failed,maxFloorOffset,contextOcclusion,nativeOccluders,cityRemediation:R.cityRemediation,westM:terminalLengthActive('west'),eastM:terminalLengthActive('east'),scope:modern?'F05 contemporary lower side berth with F03B connector; nominal tide, authored crossing.':connector?'F03B physically joined native connector; F02 historical upper gate.':'Separate F02 terminal coordinates; connector disabled.'};
}
function connectorState(){return {...connectorWalker.state,area:'connector',reverseTurnHold:!!connectorReverseIntent,bearing:connectorBearing,pitch:connectorPitch,guide:connectorGuide,elapsed:connectorElapsed,distanceM:connectorDistance,blockedMoves:connectorBlocked};}
function startConnectorFromLand(){
 if(!connector)throw Error('F03 disabled');const st=controller.state;
 const d=Math.hypot(st.e-rootConnectorStart[0],st.s-rootConnectorStart[1]);
 if(d>.055||Math.abs(st.y-EYE_HEIGHT_M-rootConnectorY)>.035)return false;
 connectorActive=true;connectorReverseIntent=null;terminalActive=false;connectorBearing=st.bearing;connectorPitch=st.pitch;connectorGuide=st.guide;connectorElapsed=st.elapsed;connectorDistance=st.distanceM;connectorBlocked=st.blockedMoves;
 connectorWalker.inspect({arc:0,lateral:0,stage:'connector'});moveTarget=null;return true;
}
function drawConnectorRoam(){riverTrafficActive=false;
 const st=connectorWalker.state,v=connectorFloor(st.arc,st.lateral);ribbon.visible=false;traffic.update(connectorElapsed,roamMode);people.update(connectorElapsed);
 return {...drawWithProbe(...v.p.en,(v.hit?.point.y??v.p.floor)+EYE_HEIGHT_M,connectorBearing,connectorPitch,roamMode,51,connectorElapsed),state:connectorState(),nativeConnectorSupported:v.valid,worldEN:[...v.p.en,(v.hit?.point.y??v.p.floor)+EYE_HEIGHT_M],actualEyeHeight:EYE_HEIGHT_M};
}
function enterWestFromConnector(){
 if(!permitSkyline())return false;
 const st=connectorWalker.state;
 const projection=connectorToTerminalJoin(st.lateral,{rootY:rootConnectorY,deckY});
 if(!projection.canTransition)return false;
 const a=connectorFloor(CONNECTOR_LENGTH,st.lateral),b=terminalFloor('west',projection.terminal.arc,projection.terminal.lateral);
 if(!a.valid||!b.valid||Math.hypot(a.p.en[0]-b.p.en[0],a.p.en[1]-b.p.en[1])>1e-5||Math.abs(a.hit.point.y-b.hit.point.y)>.045)return false;
 connectorActive=false;connectorReverseIntent=null;terminalActive=true;terminalBearing=connectorBearing;terminalPitch=connectorPitch;terminalGuide=connectorGuide;terminalElapsed=connectorElapsed;terminalDistance=connectorDistance;terminalBlocked=connectorBlocked;
 terminalTraversal.inspect(modern?{stage:'west',arc:projection.terminal.arc,lateral:projection.terminal.lateral,level:'lower',x:0,z:0,progress:0,riding:false}:{stage:'west',arc:projection.terminal.arc,lateral:projection.terminal.lateral,localX:projection.terminal.lateral,localZ:12.499,progress:0,riding:false});ferryAt(0);return true;
}
// Reverse transfer, intersect the actual last connector cross-section, never
// assume two local lateral values refer to one shared world coordinate.
function reverseWestJoin(prev,next,along,intent){
 if(!connector||prev.stage!=='west'||next.stage!=='west'||along>=0||prev.arc>2)return false;
 const opt={rootY:rootConnectorY,deckY};
 const A=connectorSample(CONNECTOR_LENGTH,0,opt).en,B=connectorSample(CONNECTOR_LENGTH-1,0,opt).en,N=connectorSample(CONNECTOR_LENGTH,1,opt).en;
 const p=terminalSampleActive('west',prev.arc,prev.lateral),q=terminalSampleActive('west',next.arc,next.lateral);
 const crossing=reverseSeamCrossing({origin:A,previous:B,lateralOne:N,from:p.en,to:q.en,along});
 if(!crossing)return false;
 const {world,lateral:lat}=crossing;
 const proj=connectorToTerminalJoin(lat,opt);
 if(!proj.canTransition)return false;
 const cp=connectorFloor(CONNECTOR_LENGTH,lat),tp=terminalFloor('west',proj.terminal.arc,proj.terminal.lateral);
 if(!cp.valid||!tp.valid||Math.hypot(cp.p.en[0]-world[0],cp.p.en[1]-world[1])>.015||Math.abs(cp.hit.point.y-tp.hit.point.y)>.045)return false;
 connectorActive=true;connectorReverseIntent=reverseTurnIntent(intent);terminalActive=false;connectorBearing=terminalBearing;connectorPitch=terminalPitch;connectorGuide=false;connectorElapsed=terminalElapsed;connectorDistance=terminalDistance;connectorBlocked=terminalBlocked;
 connectorWalker.inspect({arc:CONNECTOR_LENGTH,lateral:cp.p.lateral,stage:'connector'});moveTarget=null;return true;
}
function auditConnectorProjection(){
 if(!connector)return null;return [-.35,0,.35].map(lateral=>{
 const p=connectorToTerminalJoin(lateral,{rootY:rootConnectorY,deckY});if(!p.canTransition)return {lateral,canTransition:false,reason:p.reason};
 const a=connectorFloor(CONNECTOR_LENGTH,lateral),b=terminalFloor('west',p.terminal.arc,p.terminal.lateral);
 return {lateral,canTransition:a.valid&&b.valid&&Math.abs(a.hit.point.y-b.hit.point.y)<.045,projectedArc:p.projectedArc,projectedLateral:p.projectedLateral,horizontalError:p.horizontalError,nativeHeightDelta:Math.abs(a.hit.point.y-b.hit.point.y)};
 });
}
function advanceConnector(seconds,input={},draw=true){
 for(let left=seconds;left>1e-8;){
  const dt=Math.min(.05,left);left-=dt;const st=connectorWalker.state,base=connectorSample(st.arc,st.lateral,{rootY:rootConnectorY,deckY}).heading;
  const f=headingVector(connectorBearing),r=headingVector(connectorBearing+90),a=headingVector(base),side=headingVector(base+90);
  let de=(input.forward||0)*f[0]+(input.right||0)*r[0],ds=(input.forward||0)*f[1]+(input.right||0)*r[1],l=Math.hypot(de,ds);
  if(l>1){de/=l;ds/=l;}
  let along=(de*a[0]+ds*a[1])*1.35*dt,lat=(de*side[0]+ds*side[1])*1.35*dt;
  if(connectorGuide&&l<1e-6){along=1.35*dt;if(st.arc>CONNECTOR_LENGTH-5)lat=-Math.sign(st.lateral)*Math.min(Math.abs(st.lateral),.35*dt);}
  const turn=reverseTurnGate(connectorReverseIntent,{direction:[de,ds],guide:connectorGuide,along,arc:st.arc,length:CONNECTOR_LENGTH});connectorReverseIntent=turn.intent;
  if(turn.hold){connectorElapsed+=dt;continue;}
  const next=connectorWalker.advance(along,lat);const v=connectorFloor(next.arc,next.lateral);
  if(next.blocked||!v.valid){connectorWalker.inspect(st);connectorBlocked++;}
  else connectorDistance+=Math.hypot(next.arc-st.arc,next.lateral-st.lateral);
  connectorElapsed+=dt;
  if(next.stage==='west-terminal'&&enterWestFromConnector())return advanceTerminalRoam(left,input,draw);
  if(next.arc<=1e-8&&along<0&&Math.abs(next.lateral)<.035){
   const b=connectorFloor(0,next.lateral);if(b.valid&&Math.hypot(...[b.p.en[0]-rootConnectorStart[0],b.p.en[1]-rootConnectorStart[1]])<.036){
    connectorActive=false;controller.startLand(...rootConnectorStart,connectorBearing,connectorPitch);controller.state.elapsed=connectorElapsed;controller.state.distanceM=connectorDistance;controller.state.blockedMoves=connectorBlocked;controller.setGuide(false);return draw?drawRoam():controller.state;
   }
  }
 }
 return draw?drawConnectorRoam():connectorState();
}
function setUnifiedGuide(v){if(connectorActive){connectorGuide=!!v;return connectorState();}if(terminalActive){terminalGuide=!!v;return terminalState();}return controller.setGuide(v);}
function drawRoam(){if(connectorActive)return drawConnectorRoam();if(terminalActive)return drawTerminalRoam();

 const st=controller.state;traffic.update(st.elapsed,roamMode);people.update(st.elapsed);ribbon.visible=st.area==='land'&&st.thread;
 if(st.area==='land')return {...drawWithProbe(st.e,st.s,st.y,st.bearing,st.pitch,roamMode,51,st.elapsed),state:{...st},actualEyeHeight:st.y-groundHit(st.e,st.s).point.y};
 const pose=ferryAt(st.ferryProgress);ferry.vessel.updateMatrixWorld(true);
 const world=ferry.vessel.localToWorld(new T.Vector3(st.x,EYE_HEIGHT_M,st.z)),en=fromWorld(world.x,world.y,world.z);
 return {...drawWithProbe(...en,st.bearing,st.pitch,roamMode,51,st.elapsed),state:{...st},actualEyeHeight:world.y-deckY,worldEN:en,vesselPose:pose,nativeDeckSupported:nativeDeckSupported(st.x,st.z)};
}
function advanceRoam(seconds,input={},draw=true){
 if(!terminalActive&&((input.forward||0)!==0||(input.right||0)!==0||controller.state.guide||connectorGuide))prefetchSkyline();
 if(connectorActive)return advanceConnector(seconds,input,draw);
 if(terminalActive)return advanceTerminalRoam(seconds,input,draw);
 if(!connector||controller.state.area!=='land'){
   const yaw=ferryAt(controller.state.ferryProgress).yaw;
   const next=controller.advance(seconds,input,yaw);if(next.area==='ferry')ferryAt(next.ferryProgress);
   return draw?drawRoam():next;
 }
 for(let left=seconds;left>1e-8;){
  const dt=Math.min(.05,left);left-=dt;const prevGuide=controller.state.guide,bearing=controller.state.bearing;
  const next=controller.advance(dt,input,0);
  const a=headingVector(bearing),b=headingVector(bearing+90),u=headingVector(connectorSample(0,0,{rootY:rootConnectorY,deckY}).heading);
  const de=(input.forward||0)*a[0]+(input.right||0)*b[0],ds=(input.forward||0)*a[1]+(input.right||0)*b[1];
  const toward=de*u[0]+ds*u[1]>.10;
  if(Math.hypot(next.e-rootConnectorStart[0],next.s-rootConnectorStart[1])<.055&&(prevGuide||toward)){
   if(startConnectorFromLand()){connectorGuide=prevGuide;return advanceConnector(left,input,draw);}
  }
 }
 return draw?drawRoam():({...controller.state});
}
function chooseTarget(e,s){if(!terminalActive&&!connectorActive&&controller.state.area==='land'&&controller.landDomain(e,s)){moveTarget=[e,s];controller.setGuide(false);return true;}return false;}
function tick(t){
 if(!roaming){rafId=null;return;}
 const dt=lastT?Math.min(.075,(t-lastT)/1000):0;lastT=t;
 let forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
 let right=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);
 if(forward||right)moveTarget=null;
 if(moveTarget){const st=controller.state,dx=moveTarget[0]-st.e,ds=moveTarget[1]-st.s,l=Math.hypot(dx,ds);
   if(l<.10)moveTarget=null;else {const fv=headingVector(st.bearing),rv=headingVector(st.bearing+90);forward=(dx*fv[0]+ds*fv[1])/l;right=(dx*rv[0]+ds*rv[1])/l;}}
 const old=controller.state.blockedMoves;
 advanceRoam(dt,{forward,right},true);
 if(controller.state.blockedMoves>old)moveTarget=null;
 rafId=requestAnimationFrame(tick);
}
function startLoop(){if(!rafId){lastT=0;rafId=requestAnimationFrame(tick);}}
function endLoop(){roaming=false;moveTarget=null;keys.clear();if(document.pointerLockElement===canvas)document.exitPointerLock?.();if(rafId)cancelAnimationFrame(rafId);rafId=null;ribbon.visible=false;controller.setGuide(false);}
const canvas=R.renderer.domElement;
let pointerDown=null,ignoreLockedMoveUntil=0,ignoreFirstLockedMove=false;
window.addEventListener('keydown',e=>{
 if(!roaming)return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){keys.add(e.code);e.preventDefault();}
 if(e.code==='KeyG'&&connectorActive){connectorGuide=!connectorGuide;moveTarget=null;}else if(e.code==='KeyG'&&terminalActive){terminalGuide=!terminalGuide;moveTarget=null;}else if(e.code==='KeyG') {controller.setGuide(!controller.state.guide);moveTarget=null;}
 if(e.code==='KeyB'&&!terminalActive)controller.setThread(!controller.state.thread);
 if(e.code==='KeyF'&&terminalActive)terminalTraversal.depart();else if(e.code==='KeyF'&&controller.state.area==='ferry')controller.cruise(!controller.state.ferryMoving);
 if(e.code==='Escape'){endLoop();document.querySelector('#hint').textContent='Click to explore · G Guide Me · B Breeze Thread';}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('pointerdown',e=>{pointerDown={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,touch:e.pointerType==='touch'};if(e.pointerType==='touch')canvas.setPointerCapture?.(e.pointerId);});
canvas.addEventListener('pointermove',e=>{
 if(!roaming)return;
 if(document.pointerLockElement===canvas){if(ignoreFirstLockedMove){ignoreFirstLockedMove=false;return;}if(performance.now()<ignoreLockedMoveUntil||Math.abs(e.movementX)>160||Math.abs(e.movementY)>160)return;lookRoam(e.movementX*.12,-e.movementY*.12);return;}
 if(pointerDown){lookRoam((e.clientX-pointerDown.lastX)*.12,-(e.clientY-pointerDown.lastY)*.12);pointerDown.lastX=e.clientX;pointerDown.lastY=e.clientY;}
});
canvas.addEventListener('pointerup',e=>{
 const previous=pointerDown;pointerDown=null;
 if(!roaming){const p=lastSelection;if(p.name.startsWith('terminal'))startTerminalRoam(p.name==='terminalWest'?'west':'east',p.mode);else if(p.name.startsWith('ferry'))startDeckRoam(p.name,p.progress,p.mode);else startLandRoam(p.name,p.mode);startLoop();if(e.pointerType!=='touch'){const lock=canvas.requestPointerLock?.();if(lock?.catch)lock.catch(()=>{});}document.querySelector('#hint').textContent='';return;}
 if(terminalActive||document.pointerLockElement===canvas||!previous||Math.hypot(e.clientX-previous.x,e.clientY-previous.y)>6)return;
 // Click-to-walk fallback uses actual native ground intersection and same domain.
 const rect=canvas.getBoundingClientRect();const ndc=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
 ray.setFromCamera(ndc,R.camera);const hit=ray.intersectObject(ground,true)[0];
 if(hit){const en=fromWorld(hit.point.x,hit.point.y,hit.point.z);chooseTarget(en[0],en[1]);}
});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas){ignoreLockedMoveUntil=performance.now()+150;ignoreFirstLockedMove=true;}else keys.clear();});
window.addEventListener('blur',()=>keys.clear());
canvas.style.touchAction='none';
function auditConnectorOverlap(){
 const root=groundHit(...rootConnectorStart);if(!root)throw Error('Missing connector start floor');const rootY=root.point.y;const rec=[];
 for(let a=0;a<=CONNECTOR_LENGTH+.3;a+=.50){
  const arc=Math.min(CONNECTOR_LENGTH,a);let cell={arc,values:[]};
  for(let lateral of [-1,0,1]){const p=connectorSample(arc,lateral,{rootY,deckY}),h=groundHit(...p.en);cell.values.push({lateral,en:p.en,expected:p.floor,actual:h?.point.y??null,delta:h?h.point.y-p.floor:null,material:h?.object.material.name??null});}
  cell.valid=cell.values.every(x=>x.delta!==null&&Math.abs(x.delta)<.045);
  rec.push(cell);
 }
 return {rootY,rootStart:rootConnectorStart,length:CONNECTOR_LENGTH,routeEnd:terrainPlan.routeEnd,pathEnd:routePath.at(-1),firstGap:rec.find(x=>!x.valid),lastSupport:rec.findLast(x=>x.valid),rec};
}
const palaceTransomRequested=query.get('palaceTransom')==='review'&&query.get('palaceSurvey')!=='v76';let palaceTransom=null,palaceTransomError=null;if(palaceTransomRequested){try{palaceTransom=preparePalaceRetailTransomV1({heritageGroup:wgroup,parent:scene,enabled:false,mode:'dusk',gain:1});}catch(e){palaceTransomError=String(e);}}
const palaceTransomAudit=()=>({requested:palaceTransomRequested,error:palaceTransomError,review:palaceTransom?.audit()??null});
const palaceDisplayRequested=query.get('palaceDisplay')==='review'&&query.get('palaceSurvey')!=='v76';let palaceDisplay=null,palaceDisplayError=null;if(palaceDisplayRequested){try{palaceDisplay=preparePalaceRetailDisplayV1({heritageGroup:wgroup,parent:scene,enabled:false,mode:'dusk',gain:1});}catch(e){palaceDisplayError=String(e);}}
const palaceDisplayAudit=()=>({requested:palaceDisplayRequested,error:palaceDisplayError,review:palaceDisplay?.audit()??null});
const palaceGrazingRequested=query.get('palaceGrazing')==='review'&&query.get('palaceSurvey')!=='v76';let palaceGrazing=null,palaceGrazingError=null;
const palaceGrazingAudit=()=>({requested:palaceGrazingRequested,error:palaceGrazingError,review:palaceGrazing?.audit()??null});
if(palaceGrazingRequested){try{if(!palaceBake||!palaceBrick)throw Error('PGL1 requires prepared exact source V2 bake and Brick V1');palaceGrazing=await preparePalaceGrazingV1({heritageGroup:wgroup,enabled:false,mode:'dusk',gain:1,creamGain:.85,includeGlass:query.get('palaceGrazingGlass')==='review',glassEnabled:false});}catch(e){palaceGrazingError=String(e);}}
const cupola=query.get('cupola')==='review'&&query.get('palaceSurvey')!=='v76'?await preparePalaceCupola(wgroup,cupolaPins,brickPins,{enabled:false}):null;
if(query.get('peaceVestibule')==='review'&&query.get('palaceSurvey')!=='v76'){try{peaceVestibule=preparePeaceCentralVestibule({heritageGroup:wgroup,worldEN,enabled:false,mode:'dusk'});window.addEventListener('beforeunload',()=>peaceVestibule?.dispose(),{once:true});}catch(e){peaceVestibuleError=String(e);console.warn('Optional PCV1 unavailable; source retained',e);}}
const sourceDepthRequested=query.get('sourceDepth')==='review'&&query.get('palaceSurvey')!=='v76';
let sourceDepth=null,sourceDepthError=null;
const sourceDepthAudit=()=>({requested:sourceDepthRequested,error:sourceDepthError,review:sourceDepth?.audit()??null});
const initRange=()=>query.get('rangeCull')==='v1'?installStaticRangeCull(R.renderer,[wgroup,ground,rail],{enabled:true,blockTriangles:1024,minTriangles:8192}):null;
let exactRangeCull=sourceDepthRequested?null:initRange();
async function prepareSourceDepthReview(){
 if(!sourceDepthRequested)throw Error('Source depth review not requested on exact native V75 geometry');if(sourceDepth)return sourceDepthAudit();
 try{
  sourceDepth=await installSourceDepthRange(R.renderer,scene,R.camera,{occluderRoots:[wgroup],targetRoots:[wgroup,southContext?.buildings,southContext?.street,planting?.group],enabled:false,reviewedNativeDefaultDepthPass:true});
  exactRangeCull=initRange();
 }catch(e){sourceDepthError=String(e);if(!exactRangeCull)exactRangeCull=initRange();}
 return sourceDepthAudit();
}

const bankChunks=query.get('bankChunks')==='v1'?createExactBankPlantingChunks(scene.getObjectByName('Prior-bank planting appearance trial'),{treesPerChunk:12,enabled:true}):null;
const lazyModeGate=palaceHdrResources?createModeSwitchGate(palaceHdrResources,(mode,resource,action)=>action()):null;
if(query.get('peaceLowerProbe')==='review'&&hr2b&&useHR2B){
 try{
   const grade=wgroup.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='peace').grade,region=query.get('peaceProbeRegion')==='all'?'all':'eastRetail',anchor=region==='all'?hr2b.getProbeAnchor():peaceLowerProbeAnchor(worldEN,grade,region);
   peaceLocalProbe=createPeaceLowerProbe({renderer:R.renderer,scene,group:wgroup,worldEN,anchor,grade,region,hidden:[R.water,mirror,traffic.group,people.group,streetLife?.group,ferryPassengers?.group,riverTraffic?.group,modernWake?.group,ribbon,ferry?.vessel]});
   if(peaceLocalProbeCurrentMode)peaceLocalProbe.setMode(peaceLocalProbeCurrentMode);
   window.addEventListener('beforeunload',()=>peaceLocalProbe?.dispose(),{once:true});
 }catch(e){peaceLocalProbeError=String(e);console.warn('Optional lower Peace local reflection unavailable; native fallback preserved',e);}
}
const streetCanyonRequested=query.get('streetCanyon')==='review';function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(!streetCanyonRequested)throw Error('UCF1 review not requested');try{streetCanyon?.dispose();streetCanyon=attachStreetCanyonLightV1({scene,roots:[wgroup,peaceRetail?.group,ground,nanjing?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,terminusContext?.group,context.group],enabled:false,mode:'dusk',gain,replace,floorAmount});streetCanyonError=null;return streetCanyon.audit();}catch(e){streetCanyon=null;streetCanyonError=String(e);throw e;}}
window.act34BootTrace.push('review exposed');window.act34Review={ferryPhysicalAudit:()=>({requested:ferryPhysicalRequested,error:ferryPhysicalError,review:ferryPhysical?.audit()??null}),prepareFerryPhysical:preparePhysicalReview,setFerryPhysical:on=>{if(!ferryPhysical)throw Error('FPD1 not prepared');return ferryPhysical.setEnabled(on);},disposeFerryPhysical:()=>{ferryPhysical?.dispose();ferryPhysical=null;},ferryCabinLookdevAudit:()=>({requested:ferryCabinRequested,error:ferryCabinError,review:ferryCabinLookdev?.audit()??null}),prepareFerryCabinLookdev:prepareCabinLookdev,setFerryCabinLookdev:on=>{if(!ferryCabinLookdev)throw Error('FCV1 not prepared');const active=ferryCabinLookdev.setEnabled(on);ferryPhysical?.syncMaterials();return active;},captureFerryCabinLookdev:captureCabinLookdev,disposeFerryCabinLookdev:()=>{ferryCabinLookdev?.dispose();ferryCabinLookdev=null;ferryPhysical?.syncMaterials();},ferryUpholsteryAudit:()=>({requested:ferryUpholsteryRequested,error:ferryUpholsteryError,review:ferryUpholstery?.audit()??null}),ferrySkylightAudit:()=>({requested:ferrySkylightRequested,error:ferrySkylightError,review:ferrySkylight?.audit()??null}),setFerryUpholstery:on=>{blockCabinUpstream();if(!ferryUpholstery)throw Error('FC1 unavailable');ferryUpholstery.setEnabled(on);return ferryUpholstery.audit();},setFerrySkylight:on=>{blockCabinUpstream();if(!ferrySkylight)throw Error('FRo1 unavailable');ferrySkylight.setEnabled(on);return ferrySkylight.audit();},peaceRetailAudit:()=>({requested:peaceRetailRequested,error:peaceRetailError,review:peaceRetail?.audit()??null}),setPeaceRetail:on=>{if(!peaceRetail)throw Error('PRV86 unavailable');if(streetCanyon)throw Error('Dispose UCF1 before changing source geometry ownership');const a=peaceRetail.setEnabled(on);exactRangeCull?.reset();return a;},streetCanyonAudit:()=>({requested:streetCanyonRequested,error:streetCanyonError,review:streetCanyon?.audit()??null}),prepareStreetCanyon,setStreetCanyon:on=>{if(!streetCanyon)throw Error('UCF1 not prepared');return streetCanyon.setEnabled(on);},setStreetCanyonFloor:value=>{if(!streetCanyon)throw Error('UCF1 not prepared');return streetCanyon.setFloorAmount(value);},setStreetCanyonGain:value=>{if(!streetCanyon)throw Error('UCF1 not prepared');return streetCanyon.setGain(value);},disposeStreetCanyon:()=>{streetCanyon?.dispose();streetCanyon=null;},ferryMuseumAudit:()=>({requested:ferryMuseumRequested,error:ferryMuseumError,review:ferryMuseum?.audit()??null}),ferryRingAudit:()=>({requested:ferryRingRequested,error:ferryRingError,review:ferryRing?.audit()??null}),setFerryMuseum:on=>{blockCabinUpstream();if(!ferryMuseum)throw Error('FM1 unavailable');return ferryMuseum.setEnabled(on,terminalTraversal.state);},setFerryRing:on=>{blockCabinUpstream();if(!ferryRing)throw Error('FR1 unavailable');return ferryRing.setEnabled(on);},inspectFerryMuseum:({level='lower',x=-1.85,z=-7.65,progress=.35,mode='day',target=[0,-4.9],pitch=1}={})=>{if(!ferryMuseum||!modern||!ferryMuseum.canOccupy(level,x,z,dockedSide(progress)))throw Error('Review pose outside legal deck');connectorActive=false;terminalActive=true;roaming=false;roamMode=mode;terminalElapsed=0;terminalDistance=0;terminalBlocked=0;terminalGuide=false;const pose=ferryAt(progress);const floor=modernDeckFloor(level,x,z);if(!floor.valid)throw Error('No native review deck floor');const en=fromWorld(floor.p.x,floor.p.y,floor.p.z),t=ferry.vessel.localToWorld(new T.Vector3(target[0],navFloor(level,x,z),target[1])),te=fromWorld(t.x,t.y,t.z);terminalBearing=(Math.atan2(te[0]-en[0],-(te[1]-en[1]))*180/Math.PI+360)%360;terminalPitch=pitch;terminalTraversal.inspect({stage:'deck',level,x,z,progress,riding:false});return drawTerminalRoam();},surveyWarmAudit:()=>({requested:surveyWarmRequested,error:surveyWarmError,review:surveyWarm?.audit()??null}),setSurveyWarm:on=>{if(!surveyWarm)throw Error('PCW1 unavailable');return surveyWarm.setEnabled(on);},setSurveyWarmCompensation:value=>{if(!surveyWarm)throw Error('PCW1 unavailable');return surveyWarm.setDaylightCompensation(value);},surveyCreamAudit:()=>({requested:surveyCreamRequested,error:surveyCreamError,review:surveyCream?.audit()??null}),setSurveyCream:on=>{if(!surveyCream)throw Error("Survey metric cream unavailable");return surveyCream.setEnabled(on);},distinctPeopleAudit,distinctPeopleSnapshot:()=>distinctPeople?.snapshot()??[],setDistinctPeople:on=>{if(!distinctPeople||distinctPeopleError)throw Error('Verified distinct cohort unavailable');distinctPeople.setVisible(on);return distinctPeopleAudit();},sourceDepthAudit,prepareSourceDepthReview,setSourceDepth:on=>{if(!sourceDepth)throw Error('Source depth review not prepared');sourceDepth.setEnabled(on);return sourceDepthAudit();},resetSourceDepth:()=>sourceDepth?.reset(),peaceVestibuleAudit:()=>({requested:query.get('peaceVestibule')==='review',error:peaceVestibuleError,review:peaceVestibule?.audit()??null}),setPeaceVestibule:on=>{if(!peaceVestibule||peaceVestibuleError)throw Error('Verified PCV1 unavailable');peaceVestibule.setEnabled(on);exactRangeCull?.reset();return peaceVestibule.audit();},palaceGrazingAudit,setPalaceGrazing:on=>{if(!palaceGrazing||palaceGrazingError)throw Error("Verified Palace grazing unavailable");palaceGrazing.setEnabled(on);return palaceGrazingAudit();},setPalaceGrazingGain:g=>palaceGrazing?.setGain(g),setPalaceGrazingGlass:on=>palaceGrazing?.setGlassEnabled(on),palaceDisplayAudit,setPalaceDisplay:on=>{if(!palaceDisplay||palaceDisplayError)throw Error("Verified Palace display unavailable");palaceDisplay.setEnabled(on);exactRangeCull?.reset();return palaceDisplayAudit();},peaceLowerProbeAudit:()=>peaceLocalProbe?.audit()??{active:false,error:peaceLocalProbeError},setPeaceLowerProbe:on=>peaceLocalProbe?.setEnabled(on)??false,capturePeaceLowerProbe:mode=>{if(!peaceLocalProbe||mode!==peaceLocalProbeCurrentMode)throw Error('Actual selected Peace mood must be rendered first');return peaceLocalProbe.capture(mode);},palaceTransomAudit,setPalaceTransom:on=>{if(!palaceTransom||palaceTransomError)throw Error("Verified Palace transom unavailable");palaceTransom.setEnabled(on);return palaceTransomAudit();},continuationLampsAudit,setContinuationLamps:on=>{if(!continuationLamps||continuationLampsError)throw Error('Verified continuation fixture row unavailable');continuationLamps.setEnabled(on);return continuationLampsAudit();},continuationReflectionAudit,setContinuationReflection:on=>{if(!continuationReflectionRequested||continuationReflectionError||!nanjingReflection35)throw Error('Verified continuation reflector unavailable');nanjingReflection35.setContinuationEnabled(on);return continuationReflectionAudit();},jialingAudit:jialingReview,setJialing:on=>{if(!jialingFacade)throw Error('Jialing review not enabled');jialingFacade.setEnabled(on);if(!context.setReviewReplacement(on,JIALING_FACADE_IDS))throw Error('Exact Jialing partition visibility failed');return jialingReview();},no61RetailAudit:no61RetailReview,setNo61Retail:on=>{if(!no61Retail)throw Error('No61 retail review unavailable');no61Retail.setEnabled(on);return no61RetailReview();},setSouthFront:on=>{if(!southFront)throw Error('South review not enabled');southFront.setEnabled(on);if(!context.setReviewReplacement(on,NANJING_SOUTH_FACADE_IDS))throw Error('Exact original south context visibility failed');return {...southFront.stats,enabled:southFront.group.visible};},southFrontAudit:()=>southFront?({...southFront.stats,enabled:southFront.group.visible,reviewedIds:NANJING_SOUTH_FACADE_IDS,sourceVisibility:context.reviewVisibility()}):null,streetLifeAudit:()=>streetLife?.audit()??null,streetLifeSnapshot:()=>streetLife?.snapshot()??null,setStreetLife:on=>{if(!streetLife)throw Error('Street life review not enabled');streetLife.setVisible(on);return streetLife.audit();},setNorthFront:on=>{if(!northFront)throw Error('North review not enabled');northFront.setEnabled(on);if(!context.setReviewReplacement(on,NANJING_WEST_FACADE_IDS))throw Error('Exact original context visibility failed');return {...northFront.stats,enabled:northFront.group.visible};},northFrontAudit:()=>northFront?({...northFront.stats,enabled:northFront.group.visible,reviewedIds:context.reviewedIds}):null,setTerminusContext:on=>{if(!terminusContext)throw Error('Terminus review not enabled');terminusContext.setEnabled(on);return terminusContext.audit();},terminusContextAudit:()=>terminusContext?.audit()??null,westDuskSkyAudit:()=>westDuskSky?.audit()??null,setWestDuskSky:on=>{if(!westDuskSky)throw Error('West dusk sky review not prepared');return westDuskSky.setEnabled(on);},terminusLODAudit,setTerminusLOD:mode=>{if(!terminusAtlas||!terminusContext?.select)throw Error('Verified optional terminus LOD unavailable');if(!['near','far'].includes(mode))throw Error('Unknown terminus review mode');terminusContext.select(mode);return terminusLODAudit();},setInland:on=>{if(!inland)throw Error('Inland review not enabled');return inland.setEnabled(on);},inlandAudit:()=>inland?.audit()??null,inlandLODAudit:inlandLODReview,setInlandLOD:on=>{if(!inlandAtlas||!inland?.setAutomatic||inland.audit().lod?.atlasError)throw Error('Verified optional inland LOD unavailable');inlandAuto=!!on;inland.setAutomatic(inlandAuto);return inlandLODReview();},setCupola:on=>{if(!cupola)throw Error('Cupola review not enabled');const v=cupola.setEnabled(on);exactRangeCull?.reset();return v;},cupolaAudit:()=>cupola?.audit()??null,setFinish56:on=>{if(!finish56)throw Error("V56 review not enabled");return finish56.setEnabled(on);},finish56Audit:()=>finish56?.audit()??null,setPalaceBrick:on=>{if(!palaceBrick)throw Error("Palace brick review not enabled");return palaceBrick.setEnabled(on);},palaceBrickAudit:()=>palaceBrick?.audit()??null,setPalaceBake:on=>{if(!palaceBake)throw Error('Palace bake review not enabled');return palaceBake.setEnabled(on);},setPalaceGain:g=>{if(!palaceBake)throw Error('Palace bake review not enabled');return palaceBake.setGain(g);},palaceBakeAudit:()=>palaceBake?.audit()??null,setPeaceBake:on=>{if(!peaceBake)throw Error('Peace bake review not enabled');return peaceBake.setEnabled(on);},setPeaceGain:g=>{if(!peaceBake)throw Error('Peace bake review not enabled');return peaceBake.setGain(g);},peaceBakeAudit:()=>peaceBake?.audit()??null,setWetFilm47:on=>{if(!wetFilm47)throw Error('Wet-film review not enabled');wetFilm47.setEnabled(on);return wetFilm47.audit();},wetFilm47Audit:()=>wetFilm47?.audit()??null,exactRangeAudit:()=>exactRangeCull?.audit()??null,resetExactRange:()=>exactRangeCull?.reset(),setExactRange:on=>exactRangeCull?.setEnabled(on),bankChunksAudit:()=>bankChunks?.audit()??null,setBankChunks:on=>bankChunks?.setEnabled(on),prepareAppearanceMode:async mode=>{await palaceHdrResources?.prepare(mode);return palaceHdrResources?.audit()??{loaded:['day','dusk','night']};},selectAppearanceAsync:async (station,mode='dusk',progress=.35,look=null)=>lazyModeGate?lazyModeGate.request(mode,()=>select(station,mode,progress,look)):{superseded:false,mode,value:select(station,mode,progress,look)},switchRoamAppearanceAsync:async mode=>{const action=()=>{if(!roaming)throw Error('Roam must be active');roamMode=mode;return drawRoam();};return lazyModeGate?lazyModeGate.request(mode,action):{superseded:false,mode,value:action()};},deferredHdrAudit:()=>palaceHdrResources?.audit()??null,skylineAudit:()=>({requested:useStagedSkyline,boot:R.stagedSkylineBoot,stage:skylineStage?.audit()??null}),prepareSkyline:(retry=false)=>skylineStage?.request({retry})??Promise.resolve(true),wireTextureAudit:()=>({requested:useWireTextures,error:texturePoolError,pool:wireTexturePool?.audit()??null}),hr2bAudit:()=>({requested:useHR2B,enabled:!!hr2b,codec:hr2bCodec,error:hr2bError,sharedRootIBL:false,sourceDirectionalHDRProbeCount:palaceHdrResources?Object.keys(palaceHdrResources.ready).length:palaceEnvCount,palaceV37:palaceControl?.audit()??null,cornerPC1Core,hotel:wgroup.userData.nanjingHotelAudit??null}),nanjingReflection35Audit:()=>nanjingReflection35?.audit()??null,setNanjingReflection35:on=>{if(!nanjingReflection35)throw Error("Reflection review not enabled");nanjingReflection35.setEnabled(on);return nanjingReflection35.audit();},textureShareAudit:()=>({requested:query.get("textureshare"),error:texturePoolError,pool:texturePool?.audit()??null}),paving33Audit:()=>nanjingPaving33?.audit()??null,setPaving33:on=>{if(!nanjingPaving33)throw Error('Paving V33 review not enabled');return nanjingPaving33.setEnabled(on);},contextBatchAudit:()=>contextBatch?.audit()??null,setContextBatch:on=>{if(!contextBatch)throw Error('Batch review not enabled');contextBatch.setEnabled(on);return contextBatch.audit();},canopyVersion:useV16?'V16':useV15b?'V15b':'prior',nanjingHotelAudit:()=>wgroup.userData.nanjingHotelAudit??null,heroV15bAudit:()=>heroV15b?.audit()??null,f10Audit:()=>f10?.audit()??null,rail28Audit:()=>rail28Metrics?{...rail28Metrics,groups:scene.children.filter(x=>x.name==='mapped-edge provisional river rail').length,meshCount:rail.children.length,rootRouteUnchanged:true}:null,customs13Audit:()=>({enabled:frontage10&&query.get("customs13")==="1",modeSetter:!!wgroup.userData.setCustomsMode,meshCount:wgroup.children.length}),wakeAudit:()=>f09?{domain:f09.audit(),active:f09.uniforms.f09Enable.value===1,currentSeconds:f09.uniforms.f09Seconds.value,oldWakeVisible:modernWake.group.visible,cargoOldVisible:riverTraffic?.ships.map(s=>s.w.map(w=>w.m.visible))??[]}:null,nanjingAudit:()=>{if(!nanjing)return null;let n=0,fail=[],minMargin=Infinity,maxStep=0,prev=null;for(const p of nanjing.path){const h=groundHit(p.e,p.s);n++;if(!h||!nanjing.allowed(p.e,p.s)||mappedMargin(p.e,p.s)<.65)fail.push({p,h:!!h});if(h){if(prev!==null)maxStep=Math.max(maxStep,Math.abs(h.point.y-prev));prev=h.point.y;}minMargin=Math.min(minMargin,mappedMargin(p.e,p.s));}return {...nanjing.audit(),n,fail,minMargin,maxStep};},bank12Audit:()=>({enabled:frontage10&&query.get('bank12')==='1',wash:frontage10&&query.get('bank12')==='1'&&query.get('wash12')==='1',heritageMeshes:wgroup.children.length}),riverTrafficAudit:()=>riverTraffic?.audit()??null,riverTrafficPoses:t=>riverTraffic?.poses(t)??[],auditChunks:()=>chunkTrial?.audit()??null,setChunks:on=>{if(!chunkTrial)throw Error('Chunk review not enabled');chunkTrial.setEnabled(on);return chunkTrial.audit()},ferryPassengerAudit:()=>ferryPassengers.audit(),ferryPassengerSnapshot:()=>ferryPassengers.snapshot(),wetStoneAudit:()=>wetStone?.audit()??null,ferryAppearance:ferry.vessel.userData.f06?.stats??null,auditSouthernClearance,auditPeople:()=>people.audit((e,s)=>groundHit(e,s)?.point.y),peopleSnapshot:()=>people.snapshot(),peopleProbe:t=>{people.update(t);const c=landStations[lastSelection.name];return c?R.drawPose(...c.slice(0,3),...c.slice(3),lastSelection.mode,51,t):null;},southContextAudit:()=>southContext?{counts:southContext.counts,rootExcludeIds:southContext.rootExcludeIds,limits:southContext.limits}:null,modern,modernMapAudit:()=>modern?f05MapAudit():null,modernBerth:bank=>modern?berthFrame(bank):null,modernDeckFloor:(level,x,z)=>{if(!modern)return null;const p=modernDeckFloor(level,x,z);return {valid:p.valid,y:p.hit?.point.y};},auditHeritageLight:()=>heritageLight.audit(),auditConnectorProjection,auditConnectorNative,auditConnectorOverlap,auditTerminalIntegration,auditTraffic:()=>traffic.audit(),trafficProbe:seconds=>{traffic.update(seconds,lastSelection.mode);const coords=landStations[lastSelection.name];return coords?drawWithProbe(...coords.slice(0,3),...coords.slice(3),lastSelection.mode,51,seconds):null;},select,landStations,deckY,auditJoinedRoute,variant:useV6?'v6':'baseline',eastVariant:eastEnhanced?'context-architecture-river-life':eastNew?'source-light':'baseline',roam:{startTerminalRoam,terminalState,terminalDepart:()=>terminalTraversal.depart(),startLandRoam,startDeckRoam,drawRoam,advanceRoam,look:lookRoam,setGuide:setUnifiedGuide,setThread:controller.setThread,cruise:controller.cruise,state:()=>connectorActive?connectorState():terminalActive?terminalState():({...controller.state}),chooseTarget,endLoop,nativeDeckSupported,routePath}};if(query.get('bootonly')!=='1'){window.act34BootTrace.push('before initial render');select('streetApproach','dusk');window.act34BootTrace.push('initial render complete');}
document.querySelector('#hint').textContent='Click to explore · G Guide Me · B Breeze Thread';
let skylineSelectionIntent=0;
addEventListener('keydown',e=>{const names={'1':'reveal','2':'heritage','3':'streetApproach','4':'ferryWest','5':'ferryEast','6':'centralWest','7':'centralEast','8':'end',...(terminals?{'9':'terminalWest','0':'terminalEast'}:{})};if(names[e.key]&&!roaming){const name=names[e.key],intent=++skylineSelectionIntent;if(nearSkyline(name)&&skylineStage){void skylineStage.request({retry:true}).then(ok=>{if(ok&&intent===skylineSelectionIntent&&!roaming)select(name);else if(!ok&&intent===skylineSelectionIntent)document.querySelector('#hint').textContent='Detail still loading · try again';});}else select(name);}});
