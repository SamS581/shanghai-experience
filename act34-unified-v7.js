// Pinned, independent diagnostic integration of the three workstreams.
// No route teleport/continuous locomotion claim. Actual same coordinate frame,
// source-derived east-bank details and west-frontage geometry, moving F01 ferry.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld,fromWorld,bundFrame} from './bund-frame.js'
import {createHeritage as createBaselineHeritage,worldEN} from './.slice-components/heritage-geometry.js'
import {createHeritage as createV6Heritage,worldEN as v6WorldEN} from './.slice-components-v6/heritage-geometry.js'
import {createHeritageGround as createBaselineGround} from './.slice-components/heritage-ground.js'
import {createHeritageGround as createV6Ground} from './.slice-components-v6/heritage-ground.js'
import {createStreetProfile,addHeritageStreet} from './.slice-components-v6/heritage-street.js'
import {addCapturedPlazaFeature} from './.slice-components-v6/heritage-plaza.js'
import {boundedProfile,createJoinedTerrainPlan,cutWestLandFromWater,levelRoadReflectionGeometry} from './joined-terrain.js'
import {addWestContext} from './act34-west-context.js'
import {buildCrossing,crossing} from './.slice-components/ferry.js'
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'}
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'}
import heritageSource from './.slice-components-v6/reference/bund-heritage-source.json' with {type:'json'}
const query=new URLSearchParams(location.search),useV6=query.get('west')!=='baseline',eastNew=query.get('east')!=='baseline';
const controls=await (await fetch('./private-assets/heritage-v6/v4-sources/street-controls.json')).json();
const v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite));
const profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
// Existing east skyline module renders actual model; this diagnostic uses the
// exact same trial flags. No changes to the earlier stand-alone default.
window.PUDONG_CONTEXT_TRIAL=true;window.PUDONG_RIVER_HEROES=true;window.PUDONG_ATMOSPHERE=true;
window.PUDONG_ARCHITECTURAL_VARIANT=eastNew;window.PUDONG_IFC_LIGHT_TRIAL=eastNew;window.PUDONG_LOCAL_LIGHT_TRIAL=eastNew;window.PUDONG_MULTICHART_TRIAL=eastNew;window.PUDONG_SKY_STUDY=eastNew;window.PUDONG_WATER_STUDY=eastNew;window.PUDONG_DAY_BALANCE=eastNew;
window.PUDONG_PRIVATE_GLB_URL=eastNew?'./private-assets/pudong-architectural-heroes-meshopt.glb':'./private-assets/pudong-CP1424-web-meshopt.glb';
window.PUDONG_NIGHT_PANELS_URL='./private-assets/pudong-night-panels.jpg';
window.PUDONG_BANK_PLANTING_URL='./private-assets/bank-tree-components.json';
await import('./pudong-preview.js');
const R=window.pudongReview,scene=R.scene;
const textures=useV6?'./private-assets/heritage-v6/texture':'./private-assets/heritage/texture';
let resolveMaterials;const materialsReady=new Promise(r=>resolveMaterials=r);let materialError=null;T.DefaultLoadingManager.onError=(url)=>{materialError=url};T.DefaultLoadingManager.onLoad=()=>resolveMaterials();
// Verify common coordinate conversion is exact rather than silently scaling.
for(const [e,s] of [[12.550708,-132.59435],[470,305.6],[0,0]])if(worldEN(e,s,1.65).distanceTo(new T.Vector3(...toWorld(e,s,1.65)))>1e-8||v6WorldEN(e,s,1.65).distanceTo(new T.Vector3(...toWorld(e,s,1.65)))>1e-8)throw Error('workstreams disagree on metric frame')
const context=addWestContext(scene,{terrainPlan:useV6?terrainPlan:null});
const wgroup=useV6?createV6Heritage(scene,{texturePath:textures,detail:true,block3:true,groundElevation:s=>profile.grade(s)}):createBaselineHeritage(scene,{texturePath:textures,detail:true});
const ground=useV6?createV6Ground(scene,textures,{wet:true,block3:true,street:profile}):createBaselineGround(scene,textures,{wet:true});
const planting=useV6?addHeritageStreet(scene,textures,controls,profile):null;
const plantLights=[];planting?.group.traverse(o=>{if(o.isPointLight)plantLights.push([o,o.intensity]);});
let plaza=null;
if(useV6&&query.get('captureEra')==='1'){
 const c=await (await fetch('./private-assets/heritage-v6/v6-sources/plaza-controls.json')).json();plaza=addCapturedPlazaFeature(scene,c,profile,{enabled:true});
}
const waterClip=useV6?cutWestLandFromWater(R.water,terrainPlan):null;
// Real simultaneous river and pavement render targets need recursion protection.
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');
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
for(let i=0;i<rows.length-1;i++){const a=rows[i][0],b=rows[i+1][0];pole(railPoint(a,1.28),railPoint(b,1.28),.061,steel);for(let z=0;z<8;z++)pole(railPoint(a,.34+z*.113),railPoint(b,.34+z*.113),.012,steel)
 const e=(edgeAt(a)+edgeAt(b))/2;const A=railPoint(a,-1.82,-.06),B=railPoint(b,-1.82,-.06),d=B.clone().sub(A);const gg=new T.BoxGeometry(d.length(),3.62,.38);gg.rotateY(-Math.atan2(d.z,d.x));gg.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(stone,gg)
 const C=railPoint(a,.11,.21),D=railPoint(b,.11,.21),d2=D.clone().sub(C);const g=new T.BoxGeometry(d2.length(),.22,.42);g.rotateY(-Math.atan2(d2.z,d2.x));g.translate(...C.clone().add(D).multiplyScalar(.5).toArray());add(stone,g);
}
for(let s=rows[0][0];s<rows.at(-1)[0];s+=1.75){pole(railPoint(s,.18,.27),railPoint(s,1.25,.17),.042,iron)}
const bankLights=[];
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
for(const [m,g] of batches){rail.add(new T.Mesh(mergeGeometries(g),m));g.forEach(x=>x.dispose())}
// Ship deck at provisional 3.5 m above current water plane. Previous F01
// authored deck height belonged to the folded river; do not carry it over.
const ferry=buildCrossing(),deckY=R.water.position.y+3.5;scene.add(ferry.vessel);ferry.vessel.traverse(o=>{if(o.isPointLight)o.intensity*=.42;if(o.isMesh&&o.material.isMeshStandardMaterial&&o.material.emissiveIntensity>1.5)o.material.emissiveIntensity=1.2;});
const makePier=(child,t)=>{const pose=crossing(t),g=new T.Group();g.add(child);g.position.set(pose.x,deckY,pose.z);g.rotation.y=pose.yaw;scene.add(g);return g};const west=makePier(ferry.west,0),east=makePier(ferry.east,1);
function ferryAt(t){const pose=crossing(t);ferry.vessel.position.set(pose.x,deckY,pose.z);ferry.vessel.rotation.y=pose.yaw;ferry.update(t);return pose}
const wash=[];for(const s of [-152,-160,-171,-187,-195,-203]){const light=new T.SpotLight(0xffc692,1500,100,Math.PI/5.5,.9,2);light.position.copy(P(-66,s,.7));light.target.position.copy(P(-80,s,20));scene.add(light,light.target);wash.push(light)}
// Diagnose exactly the actual mapped endpoint-to-reveal crossing and
// 160m shore-offset part of the authored pocket. The distant ferry terminal
// is not folded into this path. Every comparison uses the same fixed EN station.
scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function groundHit(e,s,objects=[ground]){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects(objects,true)[0]||null;}
const routeStart=terrainPlan.routeStart,routeEnd=terrainPlan.routeEnd;
const routePose=(s,bearing,elevation)=>{const [e,z]=terrainPlan.center(s);const h=groundHit(e,z);if(!h)throw Error('Missing model support at '+e+' '+s);return [e,z,h.point.y+1.65,bearing,elevation];}
const mouth=bundFrame.nanjingPedestrianEndEN,reveal=bundFrame.frame.anchorEN;
const approach=(e,bearing,elevation)=>{let hit=groundHit(e,mouth[1]);if(!hit)throw Error('No crossing support '+e);return [e,mouth[1],hit.point.y+1.65,bearing,elevation];};
const landStations={
 streetApproach:approach(mouth[0]+7,90,4),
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
function select(name,mode='dusk',progress=.35,look=null){
 context.setMode(mode);for(const [l,p] of plantLights)l.intensity=mode==='day'?0:mode==='dusk'?p*.8:p;lamplight.color.setHex(mode==='day'?0xbebdb2:mode==='dusk'?0xe9d5b5:0xffe3b2);for(const l of bankLights)l.intensity=mode==='day'?0:mode==='dusk'?38:55;for(const l of wash)l.intensity=mode==='day'?0:mode==='dusk'?1800:2400;
 const pose=ferryAt(progress);let coords=landStations[name], vesselEye=false;
 if(name.startsWith('ferry')){
  // F01 cabin and deck have fixed local support at Y=0. Look from an unobstructed
  // open end, 2.5 m toward the bow, not through the roof or outside vessel.
  const local=new T.Vector3(1.8,1.65,name==='ferryWest'?9.6:-9.6);if(name==='ferryWest')local.x=-1.8;
  ferry.vessel.updateMatrixWorld(true);const P=ferry.vessel.localToWorld(local);const en=fromWorld(P.x,P.y,P.z);
  coords=[en[0],en[1],en[2],name==='ferryWest'?270:name==='ferryEast'?80:330,5];vesselEye=true;
 }
 if(!coords)throw Error(name);
 const x=R.drawPose(...coords.slice(0,3),...(look||coords.slice(3)),mode,51);
 const floor=vesselEye?deckY:groundHit(coords[0],coords[1])?.point.y;return {...x,name,mode,progress,deckY,eyeHeight:coords[2]-floor,worldEN:coords.slice(0,3),vesselPose:pose,variant:useV6?'v6':'baseline'}
}
await materialsReady;if(materialError)throw Error('Missing local material: '+materialError);
window.act34Review={select,landStations,deckY,auditJoinedRoute,variant:useV6?'v6':'baseline',eastVariant:eastNew?'source-light':'baseline'};select('reveal','dusk');
document.querySelector('#hint').textContent='Act 3–4 · unified V7 inspection candidate';
addEventListener('keydown',e=>{const names={'1':'reveal','2':'heritage','3':'streetApproach','4':'ferryWest','5':'ferryEast','6':'centralWest','7':'centralEast','8':'end'};if(names[e.key])select(names[e.key]);});
