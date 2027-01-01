import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'};import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';import {createHeritageGround} from './.slice-components-v6/heritage-ground.js';
import {boundedProfile,createJoinedTerrainPlan,cutWestLandFromWater,levelRoadReflectionGeometry} from './joined-terrain.js';
import {addNanjingApproachV40} from './nanjing-approach-v40.js';import {addNanjingReflectionV35} from './nanjing-reflection-v35.js';
import {crossingF05} from './.slice-components-f05/ferry-side-berth-f05-domain.js';
import {makeExactReflectionReceivers} from './pin_reflection_shaders_v1.mjs';import {installReflectionFootprintCull} from './reflection-footprint-v1.js';
const exact=await makeExactReflectionReceivers(),scene=new T.Scene(),water=exact.water;scene.add(water);water.name='actual root Water V44';
const controls=JSON.parse(await readFile('./private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite));
const profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
const texLoad=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture(); // geometry-only source fixture; no browser asset decode.
let ground,mirror,nanjing,reflection,waterClip,ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function groundHit(e,s){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects([ground],true)[0]??null;}
try{
 ground=createHeritageGround(scene,'./private-assets/heritage-v7/texture',{wet:true,block3:true,street:profile});
 waterClip=cutWestLandFromWater(water,terrainPlan);mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');
 const recovery=levelRoadReflectionGeometry(ground,mirror),old=mirror.geometry;mirror.geometry=mergeGeometries([old,recovery.geometry],false);old.dispose();recovery.geometry.dispose();
 scene.updateMatrixWorld(true);nanjing=addNanjingApproachV40(scene,ground,(e,s)=>groundHit(e,s)?.point.y);scene.updateMatrixWorld(true);
 reflection=addNanjingReflectionV35(nanjing,mirror,{enabled:true});
}finally{T.TextureLoader.prototype.load=texLoad}
const camera=new T.PerspectiveCamera(51,640/410,.08,18000);
const reportRaw=await readFile('./private-review/v42-full/report.json','utf8'),report=JSON.parse(reportRaw);
const result=[];
function setPose(e,s,y,bearing,elevation){camera.position.set(...toWorld(e,s,y));const az=bearing*Math.PI/180,el=elevation*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.updateMatrixWorld(true);scene.updateMatrixWorld(true)}
function routePose(s,bearing,elevation){const [e,z]=terrainPlan.center(s);return [e,z,groundHit(e,z).point.y+1.65,bearing,elevation]}
const views=[];
for(const f of report.frames){const v=f.view;views.push({name:v.name,mode:v.mode,pose:[...v.worldEN,v.name==='nanjingMid'?80:78,4],source:'exact V42 whole-root fixed camera'});}
const mid=views.find(v=>v.name==='nanjingMid'&&v.mode==='dusk');
for(const [heading,pitch] of [[270,4],[0,4],[180,4],[80,-30],[80,30]])views.push({name:'nanjingMid free-look '+heading+'/'+pitch,mode:'dusk',pose:[...mid.pose.slice(0,3),heading,pitch],source:'exact same walking eye, alternate authored heading'});
for(const [name,s,b,p]of [['reveal',terrainPlan.routeStart,95,6],['centralWest',7,270,7],['centralEast',7,95,5]])views.push({name,mode:'dusk',pose:routePose(s,b,p),source:'root exact terrain center and native floor ray'});
const vessel=crossingF05(.57),p=new T.Vector3(4.42,1.65,3.8).applyAxisAngle(new T.Vector3(0,1,0),vessel.yaw).add(new T.Vector3(vessel.x,-.13,vessel.z));views.push({name:'ferryEast',mode:'dusk',pose:[...fromWorld(...p.toArray()),80,5],source:'exact current F05 crossing pose upper-deck local eye'});
let target=null,renderCalls=0;const r={isWebGLRenderer:true,autoClear:true,xr:{enabled:false},shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){}}},viewport(){}},getRenderTarget(){return target},setRenderTarget(t){target=t},clear(){},renderBufferDirect(){},render(){renderCalls++;}};
const h=await installReflectionFootprintCull(r,scene,camera,[{receiver:water,profile:'waterV44'},{receiver:mirror,profile:'wetV35'}],{enabled:true,hash:async s=>createHash('sha256').update(s).digest('hex')});
for(const v of views){const [e,s,y,b,el]=v.pose;setPose(e,s,y,b,el);reflection.update(e,s,v.mode);water.material.uniforms.distortionScale.value=v.mode==='night'?1.05:1.04;water.material.uniforms.riverV4Phase.value=v.mode==='night'?1:0;water.material.uniforms.f10Enabled.value=v.mode==='dusk'?1:0;
 h.reset();renderCalls=0;water.onBeforeRender(r,scene,camera);mirror.onBeforeRender(r,scene,camera);const a=h.audit();result.push({...v,waterGeoTriangles:water.geometry.index.count/3,mirrorGeoTriangles:(mirror.geometry.index?.count??mirror.geometry.attributes.position.count)/3,mirrorState:reflection.audit(),mockNestedCalls:renderCalls,proof:a});}
h.dispose();
console.log(JSON.stringify({profile:'exact V44 receiver geometry and shader native projection audit; mocked no-op renderer, no full city draw or pixel claim',sourceV42ReportSHA256:createHash('sha256').update(reportRaw).digest('hex'),waterClip,nanjingFloor:nanjing.audit(),views:result},null,2));

