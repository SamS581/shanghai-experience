import {createSmaaReview} from './tools/smaa-review-v1.js';
import {loadPinnedCity,createStagedSkyline} from './skyline-staged-v39.js';
import {auditResourceBudget} from './resource-budget-v31.js';
import {getStaticLoaders} from './tools/static-loaders.js';
import {installSkyBloomMaskV30} from './sky-bloom-mask-v30.js';
import {setupPhysicalLightingV30} from './physical-lighting-v30.js';
import {setupPhysicalLightingV45} from './physical-lighting-v45-shared.js';
import {installSkyBloomMaskV29} from './sky-bloom-mask-v29.js';
import {attachObservedBluehourV29} from './observed-bluehour-v29.js';
import {attachInfiniteSky} from './sky-infinite-projection.js'
// Standalone diagnostic of the private, source-derived metric model. Not a tour chapter.
import {buildEastSkyGlassIBL} from './east-sky-ibl-v1.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {bundFrame as b,toWorld} from './bund-frame.js'
import {architecturalGlazing} from './pudong-architectural-glazing.js'
import {addBankPlanting} from './pudong-bank-planting.js'
import {addRiverHeroes} from './pudong-river-heroes.js'
import {nightMaterial,nightPalette} from './pudong-night-materials.js'
import {loadLocalPhotoLight,attachLocalPhotoLight} from './pudong-local-photo-light.js'
import {applyObservedSky,applyDirectionalWater} from './pudong-atmospheric-study.js'
import {applyDayColorBalance} from './pudong-day-color-balance.js'
import {setBlueHourSky,attachBlueHourLights,attachBlueHourShanghaiTower} from './pudong-bluehour-study.js'
import {attachBlueGlassTower,attachBlueGlassCity} from './pudong-blueglass-v2.js'
import {suppressStaleContext} from './pudong-stale-context.js'
import {attachPhotographicSkyV1} from './pudong-photographic-sky.js'
import {applyRiverReflV4} from './pudong-river-refl-v4.js'
import {addWaterfrontQuality} from './.slice-components-waterfront-v3/pudong-waterfront-quality.js'
import {addVentTowerV4} from './.slice-components-waterfront-v4/pudong-vent-tower-v4.js'
import {addSuperBrandMallV5} from './.slice-components-waterfront-v7/pudong-superbrand-mall-v5.js'
import {addAdjacentPodiumV6} from './.slice-components-waterfront-v6/pudong-adjacent-podium-v6.js'
import {addRiverWingV8} from './.slice-components-waterfront-v81/pudong-riverwing-hotel-v8.js'
import {attachContextFallback} from './pudong-context-fallback.js';
import {attachBankWash,createBankLife} from './pudong-bank-life.js';
import {applyRiverChop} from './pudong-river-chop.js';
import {createContextArchitecture} from './pudong-context-architecture.js';
import {cficSurface} from './pudong-cfic-study.js';
const params=new URLSearchParams(location.search);const bankLifeTrial=params.has('banklife')||window.PUDONG_BANK_LIFE===true;const fallbackTrial=params.has('contextfallback')||window.PUDONG_CONTEXT_FALLBACK===true;const cficTrial=params.has('cfic')||window.PUDONG_CFIC_TRIAL===true;const contextVariant=params.has('context')||window.PUDONG_CONTEXT_TRIAL===true;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;document.body.appendChild(r.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.08,18000)
const blueGlassTrial=params.get('blueglass')==='1';
const blueHourTrial=params.has('bluehour')||window.PUDONG_BLUEHOUR_STUDY===true,blueHourPhase={value:0};
const atmosphereTrial=params.has('atmosphere')||window.PUDONG_ATMOSPHERE===true;const skyStudy=params.has('skyfit')||window.PUDONG_SKY_STUDY===true,waterStudy=params.has('waterstudy')||window.PUDONG_WATER_STUDY===true,dayBalance=params.has('daybalance')||window.PUDONG_DAY_BALANCE===true;
let composer=null,bloom=null,renderPass=null,outputPass=null;if(atmosphereTrial){composer=new EffectComposer(r);renderPass=new RenderPass(scene,camera);composer.addPass(renderPass);bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.32,.68,.52);composer.addPass(bloom);outputPass=new OutputPass();composer.addPass(outputPass);}
// Directional gradients sampled from the owner's previously rendered CP1424 sky.
// This is an appearance match to that study, not measured sky radiance.
const sky=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{low:{value:new T.Color()},mid:{value:new T.Color()},zenith:{value:new T.Color()},right:{value:new T.Color()},day:{value:1}},vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;uniform vec3 low,mid,zenith,right;uniform float day;void main(){vec3 d=normalize(v);float e=clamp(asin(max(0.,d.y))/.55,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.42,e));c=mix(c,zenith,smoothstep(.35,1.,e));float az=atan(-d.x,d.z);float k=smoothstep(.55,2.1,az);c=mix(c,right,k*day*.75);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }));scene.add(sky);if(skyStudy)applyObservedSky(sky);
const pureSky=params.has('puresky')?await attachPhotographicSkyV1(sky,{variant:params.get('puresky')==='clear'?'clear':'overcast'}):null;
const observedSky29=params.get('observedsky')==='v29'?attachObservedBluehourV29(sky,{composer:!!composer,exposure:1.08}):null;
const sharedLighting45=params.get('lighting45')==='review';
const selective31=!sharedLighting45&&window.PUDONG_SELECTIVE_BLOOM_V31===true&&(!params.has('lighting30')||params.get('lighting30')==='selected');
const v29BloomMask=observedSky29&&composer&&!['review','v30'].includes(params.get('lighting30'))&&!selective31?installSkyBloomMaskV29(composer,bloom):null;
const bloomMask31=selective31&&composer?installSkyBloomMaskV30(composer,bloom):null;
const infiniteSky=params.get('infiniteSky')==='1'?attachInfiniteSky(sky):null;
const sun=new T.DirectionalLight(0xffe6cf,1.8);scene.add(sun)
const hemi=new T.HemisphereLight(0xc8dfff,0x64605a,2.1);scene.add(hemi)
scene.fog=new T.FogExp2(0x9eb7c9,.00025)
const physicalLighting30=sharedLighting45?setupPhysicalLightingV45(r,scene,camera,composer,renderPass,bloom,outputPass,sun,{enabled:false,observedSky:observedSky29}):['review','v30'].includes(params.get('lighting30'))?setupPhysicalLightingV30(r,scene,camera,composer,renderPass,bloom,outputPass,sun,{enabled:params.get('lighting30')==='v30',observedSky:observedSky29}):null;
const smaaReview=params.get('smaa')==='review'?await createSmaaReview({composer,outputPass,renderer:r,enabled:false}):null;
// SwiftShader produced black PBR surfaces from a Sky-derived PMREM. Use lights until a validated envmap is available.
const normalData=new Uint8Array(256*256*4);const waves=[];let seed=211;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}for(let k=0;k<30;k++){let a=Math.round(3+rand()*24),b=Math.round(2+rand()*20);if(rand()>.5)b=-b;waves.push([a,b,rand()*6.283,.20/Math.sqrt(a*a+b*b)]);}
for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x/256*2*Math.PI,v=y/256*2*Math.PI;let dx=.25*Math.sin(11*u+3*v)+.19*Math.sin(19*u-7*v)+.1*Math.cos(23*u+17*v),dy=.16*Math.cos(5*u+13*v)+.2*Math.sin(10*v-7*u);if(atmosphereTrial){dx=0;dy=0;for(const [a,b,ph,amp] of waves){const z=Math.cos(a*u+b*v+ph)*amp;dx+=a*z;dy+=b*z;}dx=dx*.37+.13*Math.sin(11*u+3*v);dy=dy*.37+.08*Math.sin(10*v-7*u);}
const k=(y*256+x)*4;normalData.set([127+dx*120,127+dy*120,245,255],k)}
const n=new T.DataTexture(normalData,256,256);n.wrapS=n.wrapT=T.RepeatWrapping;n.minFilter=T.LinearFilter;n.magFilter=T.LinearFilter;n.needsUpdate=true
const water=new Water(new T.PlaneGeometry(6500,6500),{textureWidth:1024,textureHeight:512,waterNormals:n,waterColor:0x283a3a,distortionScale:2.1,sunDirection:new T.Vector3(-.2,.3,.9),fog:true});water.position.set(-600,-3.63,-500);water.rotation.x=-Math.PI/2;scene.add(water)
// Spread the specular lobe slightly; damp mirror-perfect city reflections in turbid water.
water.material.fragmentShader=water.material.fragmentShader.replace('vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );',`vec2 refUV=mirrorCoord.xy/mirrorCoord.w+distortion;
vec3 reflectionSample=texture2D(mirrorSampler,refUV).rgb*.40;
reflectionSample+=.15*(texture2D(mirrorSampler,refUV+vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV-vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV+vec2(0.,.0028)).rgb+texture2D(mirrorSampler,refUV-vec2(0.,.0028)).rgb);
reflectionSample=mix(reflectionSample,waterColor,.23);`);
water.material.uniforms.size.value=contextVariant?6.0:2.3;if(atmosphereTrial)water.material.fragmentShader=water.material.fragmentShader.replace('waterColor,.23','waterColor,.09');
if(contextVariant){water.material.fragmentShader=water.material.fragmentShader.replace('8907.0','631.0').replace('9803.0','711.0');water.material.uniforms.distortionScale.value=1.15;}
if(waterStudy){applyDirectionalWater(water);if(params.has('riverchop')||window.PUDONG_RIVER_CHOP===true)applyRiverChop(water);}
const waterV4=params.has('waterv4')?applyRiverReflV4(water,{gain:params.get('waterv4')==='strong'?3.4:2.7}):null;
const architectureTrial=params.has('architecture')||window.PUDONG_ARCHITECTURAL_VARIANT===true;const heroPhase={value:0};
const asset=architectureTrial?'pudong-architectural-heroes-meshopt.glb':params.has('meshopt')?'pudong-CP1424-web-meshopt.glb':'pudong-CP1424-web-candidate.glb';
const assetURL=window.PUDONG_PRIVATE_GLB_URL||'./private-assets/'+asset;
const gltfLoader=window.PUDONG_STATIC_CODECS_V31===true?getStaticLoaders(r).gltf:new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
let g,citySHA=null,cityRemediation=null,cityStage=null;
const stageController=new AbortController();let stagedSkyline=null;
addEventListener('pagehide',e=>{if(!e.persisted){stageController.abort();stagedSkyline?.dispose();}},{once:false});
if(window.PUDONG_STAGED_SKYLINE===true){
 cityStage=await loadPinnedCity({base:location.href,loader:gltfLoader,signal:stageController.signal,validate:(gltf,sha)=>{const city=gltf.scene;city.rotation.y=Math.PI;city.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);return window.PUDONG_CITY_REMEDIATOR?window.PUDONG_CITY_REMEDIATOR(city,sha):null;}});
 g=cityStage.gltf;citySHA=cityStage.sha256;cityRemediation=cityStage.validation;
}else if(window.PUDONG_CITY_REMEDIATOR){
 const response=await fetch(assetURL);if(!response.ok)throw Error('Missing native city');
 const bytes=await response.arrayBuffer();
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 citySHA=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('');
 g=await gltfLoader.parseAsync(bytes,new URL('.',new URL(assetURL,location.href)).href);
}else g=await gltfLoader.loadAsync(assetURL);
const group=g.scene;group.rotation.y=Math.PI;group.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);scene.add(group);
if(window.PUDONG_CITY_REMEDIATOR&&!cityStage)cityRemediation=window.PUDONG_CITY_REMEDIATOR(group,citySHA);
const staleContext=params.get('stalecontext')==='1'?suppressStaleContext(group):null;

// Inferred distant context only: make previously flat backup faces legible, with
// restrained floor/bay structure based on metre-space rather than stretched photos.
// This does not claim surveyed fenestration. Source-observed materials stay unchanged.
function contextMaterial(m){
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vContextWorld;varying vec3 vContextNormal;').replace('#include <project_vertex>','#include <project_vertex>\nvContextWorld=(modelMatrix*vec4(transformed,1.)).xyz;vContextNormal=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vContextWorld;varying vec3 vContextNormal;float chash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }').replace('#include <color_fragment>',`#include <color_fragment>
      vec3 an=abs(normalize(vContextNormal));float h=an.x>an.z?vContextWorld.z:vContextWorld.x;
      vec2 uv=vec2(h/2.5,vContextWorld.y/3.65);vec2 f=fract(uv),q=floor(uv);float rnd=chash(q);
      float wx=smoothstep(.13-fwidth(uv.x),.13+fwidth(uv.x),f.x)*(1.-smoothstep(.88-fwidth(uv.x),.88+fwidth(uv.x),f.x));
      float wy=smoothstep(.17-fwidth(uv.y),.17+fwidth(uv.y),f.y)*(1.-smoothstep(.77-fwidth(uv.y),.77+fwidth(uv.y),f.y));
      float glazing=wx*wy*(1.-smoothstep(.72,.93,an.y));
      float field=chash(floor(vContextWorld.xz/30.));
      vec3 wall=mix(vec3(.085,.102,.107),vec3(.20,.20,.184),field);vec3 glass=mix(vec3(.035,.058,.075),vec3(.10,.145,.17),rnd);
      diffuseColor.rgb=mix(wall,glass,glazing);`);
  };m.customProgramCacheKey=()=> 'inferred-context-grid-v1';m.needsUpdate=true;
}
let citiPanel=null;if(params.has('citiface')||window.PUDONG_CITI_ATLAS_URL){citiPanel=await new T.TextureLoader().loadAsync(window.PUDONG_CITI_ATLAS_URL||'./private-assets/citi-night-panel.jpg');citiPanel.colorSpace=T.SRGBColorSpace;citiPanel.anisotropy=4;}
let ifcPanels=null;if(params.has("ifcpanels")||window.PUDONG_IFC_LIGHT_TRIAL===true){ifcPanels=await new T.TextureLoader().loadAsync("./private-assets/ifc-night-panels-trial.jpg");ifcPanels.colorSpace=T.SRGBColorSpace;ifcPanels.anisotropy=4;}
let observedPanels=null;if(params.has("nightpanels")||window.PUDONG_NIGHT_PANELS_URL){observedPanels=await new T.TextureLoader().loadAsync(window.PUDONG_NIGHT_PANELS_URL||"./private-assets/pudong-night-panels.jpg");observedPanels.colorSpace=T.SRGBColorSpace;observedPanels.anisotropy=4;}
const plantingTrial=params.has('planting')||window.PUDONG_BANK_PLANTING_URL;let planting=null;if(plantingTrial){const components=await (await fetch(window.PUDONG_BANK_PLANTING_URL||'./private-assets/bank-tree-components.json')).json();planting=addBankPlanting(scene,components);}
const localPhoto=(params.has("projectedcharts")||window.PUDONG_LOCAL_LIGHT_TRIAL===true)?await loadLocalPhotoLight("./private-assets/",params.has("multicharts")||window.PUDONG_MULTICHART_TRIAL===true):null;
let mats=[],materialPairs=[],heroMeshes=[];group.traverse(o=>{if(o.isMesh){let m=o.material;if(cficTrial&&m.name==='Dusk bays 965004738'){o.material=cficSurface(m.clone(),heroPhase);heroMeshes.push(o);return;}if(architectureTrial&&m.name==='Shanghai Tower parametric curtain wall'){o.material=attachLocalPhotoLight(architecturalGlazing(m,heroPhase,!!ifcPanels),m.name,localPhoto,heroPhase);if(dayBalance)applyDayColorBalance(o.material,m.name,heroPhase);if(blueHourTrial)attachBlueHourShanghaiTower(o.material,blueHourPhase);if(blueGlassTrial)attachBlueGlassTower(o.material,blueHourPhase);heroMeshes.push(o);return;}if(planting&&m.name.startsWith('Dusk planting'))o.visible=false;if(contextVariant&&m.name==='Distant unobserved bays')contextMaterial(m);if(m.userData.observedTint){m.color.fromArray(m.userData.observedTint);m.emissive.fromArray(m.userData.observedTint);m.emissiveIntensity=.25}mats.push(m);const night=nightMaterial(m,citiPanel,observedPanels,architectureTrial,ifcPanels);if(blueHourTrial)attachBlueHourLights(night,m.name,blueHourPhase);if(blueGlassTrial)attachBlueGlassCity(night,m.name,blueHourPhase);if(bankLifeTrial)attachBankWash(night,m.name);if(dayBalance)applyDayColorBalance(m,m.name,heroPhase);if(fallbackTrial){attachContextFallback(m,m.name,heroPhase);attachContextFallback(night,m.name,heroPhase);}materialPairs.push([o,m,attachLocalPhotoLight(night,m.name,localPhoto,night.userData.neonPhase)])}})
const contextArchitecture=(params.has('contextarchitecture')||window.PUDONG_CONTEXT_ARCHITECTURE===true)?createContextArchitecture(scene,group):null;
const bankLife=bankLifeTrial?createBankLife(scene,group):null;
const waterfrontQualityTrial=params.get('waterfront')==='v3';
const riverHeroes=waterfrontQualityTrial?await addWaterfrontQuality(scene,group,{atlasURL:'./private-assets/pudong-waterfront-globes-v3.png'}):(params.has('riverheroes')||window.PUDONG_RIVER_HEROES===true)?addRiverHeroes(scene,{architecture2:params.has('riverhero2')||window.PUDONG_RIVER_HERO2===true}):null;
const ventTower=params.get('venttower')==='v4'?await addVentTowerV4(scene,group):null;
const mallV5=params.get('mall')==='v5'?await addSuperBrandMallV5(scene,group,{darkMedia:params.get('darkmedia')==='v7'}):null;
const adjacentV6=mallV5&&params.get('adjacent')==='v6'?addAdjacentPodiumV6(scene,group):null;
const riverWing=params.get('riverwing')==='v81'&&adjacentV6?await addRiverWingV8(scene,group,{coherent:true}):null;
const rows=b.shoreline.filter(q=>q[0]>-620&&q[0]<650);const lamps=new T.InstancedMesh(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:new T.Color().setRGB(2.6,2.0,1.3)}),rows.length*3);let ni=0;const node=new T.Object3D();for(let i=0;i<rows.length-1;i++){const a=rows[i],c=rows[i+1];for(let j=0;j<3;j++){const f=j/3;node.position.set(...toWorld(a[2]+2+(c[2]-a[2])*f,a[0]+(c[0]-a[0])*f,-.5));node.updateMatrix();lamps.setMatrixAt(ni++,node.matrix)}}lamps.count=ni;lamps.visible=false;scene.add(lamps);
const eastIBLNarrow=params.get('eastiblprofile')==='narrow';const eastSkyIBL=params.has('eastibl')?await buildEastSkyGlassIBL(r,materialPairs,{enabled:params.get('eastibl')==='v1'||params.get('eastibl')==='v2',intensity:eastIBLNarrow?.16:.72,profile:eastIBLNarrow?'narrow':'all'}):null;
const modes={day:{angle:16,azimuth:260,color:0x9eb7c9,density:.00024,light:3,hemi:3,exp:1.1},dusk:{angle:-3,azimuth:265,color:0x687d9f,density:.00029,light:.45,hemi:1.15,exp:1.08},night:{angle:-12,azimuth:265,color:0x493f3b,density:.00020,light:.12,hemi:.46,exp:1.10}}
if(cityStage){
 const collectMaterials=()=>{const out=new Set();scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material||[]))out.add(m)});for(const [,source,night] of materialPairs){out.add(source);out.add(night);}return [...out]};
 stagedSkyline=createStagedSkyline({kind:cityStage.kind,base:location.href,renderer:r,proxyTexture:cityStage.kind==='proxy'?await g.parser.getDependency('texture',3):null,materials:collectMaterials});
}
let lastMode=null
function setMode(mode){if(lastMode===mode)return;lastMode=mode;blueHourPhase.value=blueHourTrial&&mode==='dusk'?1:0;heroPhase.value=mode==='night'?1:mode==='dusk'?.48:0;riverHeroes?.setMode(mode);ventTower?.setMode(mode);mallV5?.setMode(mode);adjacentV6?.setMode(mode);riverWing?.setMode(mode);planting?.setMode(mode);contextArchitecture?.setMode(mode);bankLife?.setMode(mode);for(const [o,source,night] of materialPairs){const stylizedDusk=mode==='dusk'&&atmosphereTrial&&!!observedPanels;o.material=(mode==='night'||stylizedDusk)?night:source;night.userData.neonPhase.value=stylizedDusk?(night.userData.nightStyle===1?.36:.52):1;night.color.copy(source.color).multiplyScalar(stylizedDusk?.84:.55);}lamps.visible=!bankLife&&(mode==='night'||(mode==='dusk'&&atmosphereTrial));const m=modes[mode],az=m.azimuth*Math.PI/180,el=m.angle*Math.PI/180;const d=new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));const u=sky.material.uniforms; if(mode==='day'){u.low.value.setRGB(160/255,180/255,195/255,T.SRGBColorSpace);u.mid.value.setRGB(129/255,152/255,173/255,T.SRGBColorSpace);u.zenith.value.setRGB(92/255,121/255,150/255,T.SRGBColorSpace);u.right.value.setRGB(195/255,207/255,217/255,T.SRGBColorSpace);u.day.value=1;}else if(mode==='night'){u.low.value.setRGB(105/255,94/255,91/255,T.SRGBColorSpace);u.mid.value.setRGB(83/255,71/255,57/255,T.SRGBColorSpace);u.zenith.value.setRGB(48/255,48/255,47/255,T.SRGBColorSpace);u.right.value.copy(u.mid.value);u.day.value=0;}else{u.low.value.setRGB(...(atmosphereTrial?[.34,.40,.47]:[208/255,203/255,213/255]),T.SRGBColorSpace);u.mid.value.setRGB(...(atmosphereTrial?[.38,.43,.48]:[224/255,210/255,217/255]),T.SRGBColorSpace);u.zenith.value.setRGB(...(atmosphereTrial?[.36,.43,.49]:[193/255,205/255,231/255]),T.SRGBColorSpace);u.right.value.copy(u.mid.value);u.day.value=0;}sun.position.copy(d).multiplyScalar(700);sun.intensity=contextVariant?m.light*.76:m.light;hemi.intensity=contextVariant?m.hemi*.78:m.hemi;r.toneMappingExposure=m.exp;observedSky29?.setMode(mode,m.exp);v29BloomMask?.setEnabled(mode==='dusk');scene.fog.color.setHex(mode==='dusk'&&atmosphereTrial?0x40516e:m.color);scene.fog.density=mode==='dusk'&&atmosphereTrial?.00022:m.density;water.material.uniforms.sunDirection.value.copy(d);water.material.uniforms.waterColor.value.setHex(mode==='day'?0x586365:mode==='night'?0x282522:0x465269);water.material.uniforms.sunColor.value.setHex(mode==='day'?0xfff0d7:mode==='night'?0x252326:0x856d69);if(atmosphereTrial){water.material.uniforms.size.value=mode==='night'?7.:5.5;water.material.uniforms.distortionScale.value=mode==='night'?.9:1.04;if(mode==='night')water.material.uniforms.waterColor.value.setHex(0x55514c);if(bloom){bloom.strength=mode==='night'?.27:mode==='dusk'?.14:.04;}}if(skyStudy)sky.material.uniforms.skyStudy.value=mode==='night'?1.:0.;if(blueHourPhase.value){setBlueHourSky(sky);sun.intensity=.08;hemi.intensity=.95;hemi.color.setHex(0xc0d4e4);water.material.uniforms.waterColor.value.setHex(0x374b56);water.material.uniforms.sunColor.value.setHex(0x51616d);}else hemi.color.setHex(0xc8dfff);if(waterStudy){water.material.uniforms.riverOvercast.value=(dayBalance&&mode==='day')?1.:0.;if(mode==='night'){water.material.uniforms.distortionScale.value=1.05;water.material.uniforms.waterColor.value.setHex(0x4e5053);}else if(dayBalance&&mode==='day'){water.material.uniforms.waterColor.value.setHex(0x7e8682);water.material.uniforms.sunColor.value.setHex(0xd0d5d9);}}if(waterV4)waterV4.setMode(mode);if(pureSky){pureSky.setMode(mode);if(mode==='dusk'&&params.get('skyhaze')==='1'){scene.fog.color.setHex(0x687d8f);scene.fog.density=.00034;}}eastSkyIBL?.setMode(mode);scene.environment=null;scene.environmentIntensity=0;if(bloomMask31){bloomMask31.setEnabled(true);bloom.enabled=mode!=='day';bloom.threshold=1.12;bloom.strength=mode==='night'?.27:.14;}}
const stations={reveal:[...b.stations.reveal,1.65,95,9],south:[...b.stations.south_walk,1.65,89,9],ferry:[...b.stations.ferry_midpoint,3.8,43,9],arrival:[...b.stations.dongchang_terminal,3.5,26,12],native:[52.4,208,1.6462579679,79.131,5.664],citi:[470.0,305.6,3.8,85,13]}
function drawPose(x,z,h,bearing,elevation,mode='day',fov=42,waterTime=4.2){setMode(mode);physicalLighting30?.setMode(mode);camera.position.set(...toWorld(x,z,h));camera.fov=fov;camera.updateProjectionMatrix();const az=bearing*Math.PI/180,el=elevation*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));water.material.uniforms.time.value=waterTime;bankLife?.setTime(waterTime);if(composer){r.info.autoReset=false;r.info.reset();composer.render();}else r.render(scene,camera);return {triangles:r.info.render.triangles,calls:r.info.render.calls,camera:camera.position.toArray()}}
function draw(name='reveal',mode='day',look=null,waterTime=4.2){const [x,z,h,bearing,elevation]=stations[name];return drawPose(x,z,h,...(look||[bearing,elevation]),mode,name==='native'?2*Math.atan(Math.tan(1.2110893726/2)/camera.aspect)*180/Math.PI:42,waterTime);}
function drawPhysicalCamera(config,mode='night'){
  setMode(mode);physicalLighting30?.setMode(mode);
  const c=config.cameraSourceENY, R=config.rotationWorldToCamera;
  camera.position.set(...toWorld(c[0],c[2],c[1]+1.97));
  const conv=a=>new T.Vector3(-a[0],a[1],-a[2]);const basis=new T.Matrix4().makeBasis(conv(R[0]),conv(R[1]).negate(),conv(R[2]).negate());
  camera.quaternion.setFromRotationMatrix(basis);camera.fov=2*Math.atan(config.height/(2*config.focal))*180/Math.PI;camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]=1-2*config.centre[0]/config.width;
  camera.projectionMatrix.elements[9]=2*config.centre[1]/config.height-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  water.material.uniforms.time.value=4.2;bankLife?.setTime(4.2);
  if(composer){r.info.autoReset=false;r.info.reset();composer.render();}else r.render(scene,camera);
  return {triangles:r.info.render.triangles,camera:camera.position.toArray(),quaternion:camera.quaternion.toArray(),fov:camera.fov};
}
// Engineering diagnostic only: depth-test exact native geometry by observed material group.
const photoGroups=[
 ['Limestone','IFC photographic upper glass trial.002','Blue metal','Dome ribs'],
 ['BOC upper glazing','BOC steel','BOC silver'],
 ['BOCOM steel glass','BOCOM silver ribs'],
 ['Northern bank observed surfaces','Slate roof glass','Tower steel'],
 ['IFC photographic upper glass trial'],
 ['Shanghai Tower parametric curtain wall','Shanghai Tower 144-panel architectural glazing'],
 ['SWFC blue silver glass','SWFC recessed mullions'],
 ['Jin Mao stainless steel','Crown silver'],
 ['Aurora curved gold glass','Aurora shadow return'],
 ['East corner silver glazing','Dark bronze cladding'],
 ['Mirae curved glass upper trial'],
 ['River hotel bays']
];
function photoCoverage(config,extra=false){
 drawPhysicalCamera(config,'day');
 const scratch=new T.Scene();scratch.background=new T.Color(0);
 const proxy=group.clone(true);scratch.add(proxy);
 const groups=extra?photoGroups:photoGroups.slice(0,8);const ids=Array.from({length:groups.length+1},(_,i)=>new T.MeshBasicMaterial({color:new T.Color().setRGB(i/255,0,0),side:T.DoubleSide,toneMapped:false}));
 proxy.traverse(o=>{if(o.isMesh){const k=groups.findIndex(ls=>ls.includes(o.material.name));o.material=ids[k+1];}});
 const oldTone=r.toneMapping,oldColor=r.outputColorSpace;
 r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.render(scratch,camera);
 r.toneMapping=oldTone;r.outputColorSpace=oldColor;
}
function photoDepth(config){
 drawPhysicalCamera(config,'day');
 const scratch=new T.Scene();scratch.background=new T.Color(0);
 const proxy=group.clone(true);scratch.add(proxy);
 const depth=new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,
 vertexShader:`varying float vDepth;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vDepth=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying float vDepth;void main(){float v=floor(clamp(vDepth,0.,4095.)*16.+.5);gl_FragColor=vec4(floor(v/256.)/255.,mod(v,256.)/255.,1.,1.);}`});
 proxy.traverse(o=>{if(o.isMesh)o.material=depth;});
 const oldTone=r.toneMapping,oldColor=r.outputColorSpace;
 r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace;r.render(scratch,camera);
 r.toneMapping=oldTone;r.outputColorSpace=oldColor;
}
window.pudongReview={smaaAudit:()=>smaaReview?.audit()??null,setSmaa:on=>{if(!smaaReview)throw Error('SMAA review not enabled');return smaaReview.setEnabled(on);},stagedSkyline,stagedSkylineBoot:cityStage?{kind:cityStage.kind,sha256:cityStage.sha256,proxyError:cityStage.proxyError}:null,resourceBudgetAudit:()=>auditResourceBudget(scene,r),physicalLighting30,selectiveBloom31Audit:()=>bloomMask31?{...bloomMask31.audit(),threshold:bloom.threshold,enabled:bloom.enabled,strength:bloom.strength}:null,staticCodecs31:window.PUDONG_STATIC_CODECS_V31===true,observedSky29Audit:()=>observedSky29?.audit()??null,v29BloomAudit:()=>v29BloomMask?.audit()??null,infiniteSkyAudit:()=>infiniteSky?.audit()??null,riverWingMetrics:riverWing?.metrics??null,eastSkyIBLAudit:()=>eastSkyIBL?.audit()??null,setEastSkyIBL:on=>{if(!eastSkyIBL)throw Error('IBL review not enabled');eastSkyIBL.setEnabled(on);return eastSkyIBL.audit();},adjacentMetrics:adjacentV6?.metrics??null,mallMetrics:mallV5?.metrics??null,ventTowerMetrics:ventTower?.metrics??null,cityRemediation,staleContext,pureSky,waterV4,waterfrontMetrics:waterfrontQualityTrial?riverHeroes.metrics:null,bankLife,contextArchitecture,photoCoverage,photoDepth,draw,drawPose,drawPhysicalCamera,stations,water,composer,heroMeshes,renderer:r,scene,camera,model:group,atPixel(x,y){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);const hit=ray.intersectObject(group,true)[0];if(!hit)return null;return {object:hit.object.name,material:hit.object.material.name,uv:hit.uv?.toArray(),position:hit.point.toArray(),face:hit.faceIndex,color:hit.object.material.color.toArray(),map:!!hit.object.material.map,normal:hit.normal?.toArray()}}};draw();
const text=document.querySelector('#hint');text.textContent='Private geographic skyline candidate · diagnostic only';
addEventListener('keydown',e=>{const code={'1':'reveal','2':'south','3':'ferry','4':'arrival'}[e.key];if(code)draw(code,lastMode);if(e.key==='n')draw('reveal',lastMode==='day'?'dusk':lastMode==='dusk'?'night':'day')});
