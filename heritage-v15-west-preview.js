// Scoped west-only comparison. Exact V10/V6/V12 western source geometry and metric route. East GLB, water, ferry, rail absent: no whole-city rendering/equivalence claim.
import * as T from 'three';
import {toWorld,bundFrame} from './bund-frame.js';
import {createHeritage as createV10Heritage} from './.slice-components-v10/heritage-geometry.js';
import {addHeritageLightV10} from './.slice-components-v10/heritage-light-v10.js';
import {createHeritageGround as createV6Ground} from './.slice-components-v6/heritage-ground.js';
import {createStreetProfile,addHeritageStreet} from './.slice-components-v15canopy/heritage-street-v15.js';
import {addHeroCanopyV14} from './.slice-components-v15canopy/heritage-canopy-v14.js';
import {addHeroCanopyV15} from './.slice-components-v15canopy/heritage-canopy-v15.js';
import {addHeritageTrafficV9} from './.slice-components-v9/heritage-traffic-v9.js';
import {addHeritageWetStoneV12} from './.slice-components-v12stone/heritage-wetstone-v12.js';
import {boundedProfile,createJoinedTerrainPlan,levelRoadReflectionGeometry} from './joined-terrain.js';
import {addWestContext} from './act34-west-context.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'};
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
const controls=await (await fetch('./private-assets/heritage-v6/v4-sources/street-controls.json')).json();
const rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),base=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),rows),terrain=createJoinedTerrainPlan(profile,rows,base,controls);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;document.body.appendChild(r.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,2600);scene.background=new T.Color(0x7d99af);scene.fog=new T.FogExp2(0x40516e,.00022);scene.environment=null;scene.environmentIntensity=0;
// Match the V14 joined blue-hour directional/hemisphere settings. West-only sky background and reflection probe are approximate scoped lighting, held identical for comparisons.
const sun=new T.DirectionalLight(0xffe6cf,.08),hemi=new T.HemisphereLight(0xc0d4e4,0x64605a,.95);scene.add(sun,hemi);const az=265*Math.PI/180,el=-3*Math.PI/180;sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);
const ready=new Promise(resolve=>T.DefaultLoadingManager.onLoad=resolve);let failed=null;T.DefaultLoadingManager.onError=x=>failed=x;
const textures='./private-assets/heritage-v7/texture',context=addWestContext(scene,{terrainPlan:terrain}),buildings=createV10Heritage(scene,{texturePath:textures,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s)}),ground=createV6Ground(scene,textures,{wet:true,block3:true,street:profile}),planting=addHeritageStreet(scene,textures,controls,profile,{canopy9:true,heroSplit:true,amberSplit:true});
const v14=addHeroCanopyV14(planting,controls,profile,terrain),v15=addHeroCanopyV15(planting,controls,profile,terrain),traffic=addHeritageTrafficV9(scene,terrain.rows,profile,{enabled:true});
const lightRecords=[];planting.group.traverse(o=>{if(o.isPointLight)lightRecords.push([o,o.intensity*.70]);if(o.isMesh&&o.material?.emissiveIntensity>1)o.material.emissiveIntensity*=.58;});
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');const light=addHeritageLightV10(r,scene,buildings,new T.Vector3(...toWorld(-57,-40,14)),{hidden:[mirror,traffic.group],ground,planting:planting.group,enabled:true});const wetStone=addHeritageWetStoneV12(ground,mirror,{enabled:true});const recovery=levelRoadReflectionGeometry(ground,mirror),old=mirror.geometry;mirror.geometry=mergeGeometries([old,recovery.geometry],false);old.dispose();recovery.geometry.dispose();
function mode(m){context.setMode(m);buildings.userData.setV9Mode?.(m);traffic.update(0,m);for(const [l,p] of lightRecords)l.intensity=m==='day'?0:m==='dusk'?p*.8:p;v14.setMode(m);v15.setMode(m);wetStone.setMode(m);}
function choose(v){if(v==='v15'||v==='v15b'){v14.setEnabled(false);v15.setPalette(v==='v15b'?'moderate':'source-full');v15.setEnabled(true);}else{v15.setEnabled(false);v14.setEnabled(v==='v14');}}
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function floor(e,s){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects([ground],true)[0]?.point.y;}
function pose(s){const [e,z]=terrain.center(s),y=floor(e,z);if(!Number.isFinite(y))throw Error('Missing floor at '+s);return [e,z,y+1.65];}
const stations={centralWest:pose(7),centralWestShift:pose(12)};
function audit(){let n=0,maxY=0,minMargin=Infinity;for(const p of terrain.path()){for(const d of [-.6,0,.6]){let y=floor(p.e+d,p.s);if(!Number.isFinite(y))throw Error('Missing route ground support '+p.s);maxY=Math.max(maxY,Math.abs(y));n++;}minMargin=Math.min(minMargin,p.marginM);}return {routeProbes:n,maxUpperFloorOffsetM:maxY,minProposedWalkMarginM:minMargin,sourceClearance:terrain.clearance(stations.centralWest[0],stations.centralWest[1]),shoreSeamMapErrorM:terrain.shoreErrorM,scope:'Exact western geometry, root-probe/collision only, no east/water/ferry.'};}
function render(n,variant){if(!stations[n])throw Error('Unknown station '+n);const [e,s,y]=stations[n];choose(variant);mode('dusk');camera.position.set(...toWorld(e,s,y));camera.lookAt(camera.position.clone().add(new T.Vector3(1,Math.tan(7*Math.PI/180),0)));v14.update(camera);v15.update(camera);r.info.autoReset=false;r.info.reset();r.render(scene,camera);return {station:n,variant,eyeHeight:y-floor(e,s),cameraENY:[e,s,y],cameraXYZ:camera.position.toArray(),bearingDeg:270,elevationDeg:7,fovDeg:51,triangles:r.info.render.triangles,calls:r.info.render.calls,v14:v14.audit(),v15:v15.audit(),scope:'west-only, identical state'};}
await ready;if(failed)throw Error('Missing asset '+failed);scene.updateMatrixWorld(true);choose('original');mode('dusk');light.capture('dusk');window.heritageV15={stations,render,audit,lightAudit:light.audit,renderer:r};window.heritageV15Initial=render('centralWest','v14');
