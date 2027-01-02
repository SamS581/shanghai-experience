import * as T from 'three'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {loadF10Textures,installF10WaterV2} from './ferry-water-f10-v2.js'
import {bundFrame,toWorld} from './bund-frame.js'
import {metricWestRoute} from './metric-walk.js'
import {ferryPreviewPose,upperEye,metricFerrySource} from './metric-ferry.js'
import {dockedCrossing,portPose,terminalJourneySource} from './metric-port-journey.js'
import lanternSource from './reference/metric-lanterns.json' with {type:'json'}
import metricAnchors from './reference/metric-hero-anchors.json' with {type:'json'}
import {metricSource,buildMappedPlane,positionMappedPlane,METRIC_WATER_Y} from './metric-geography.js'

// Development city root: one absolute metric E/up/S world, no second renderer,
// no overlapping folded skyline. Heavy authored GLBs share a single lease in
// the existing pocket coordinator. The old controller route is intentionally
// not claimed calibrated until the complete physical path is commissioned.
export async function createMetricCity(scene,env){
 const legacy=[...scene.children],root=new T.Group();root.name='Shared metric city';root.visible=false;scene.add(root)
 const ground=positionMappedPlane(new T.Mesh(buildMappedPlane(metricSource.river.land),new T.MeshStandardMaterial({color:0x777470,roughness:.88,metalness:0})),0)
 ground.name='OSM / Overture mapped land (inferred datum)';ground.receiveShadow=true;root.add(ground)
 const pierRing=metricWestRoute.pierRingEN;const ring=pierRing[0][0]===pierRing.at(-1)[0]&&pierRing[0][1]===pierRing.at(-1)[1]?pierRing.slice(0,-1):pierRing
 const pier=positionMappedPlane(new T.Mesh(buildMappedPlane([[ring]]),new T.MeshStandardMaterial({color:0x777572,roughness:.83})),.004)
 pier.name='Mapped Jinling pier support (inferred datum; no boarding geometry yet)';pier.receiveShadow=true;root.add(pier)
 const supportMeshes=new Set([ground,pier]),portFloorMeshes=new Set(),nativeSillMeshes=new Set(),portFloorRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.8),supportRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,4)
 function floorAt(x,z){supportRay.ray.origin.set(x,3,z);for(const mesh of supportMeshes)mesh.updateWorldMatrix(true,false);const hit=supportRay.intersectObjects([...supportMeshes],false)[0];return hit?.point.y??null}
 function setWalkPosition(world){ferryReview=null;terminalReview=null;if(handles?.some(h=>h.key==='terminals'))positionDocked(0);else positionFerry(0);const floor=floorAt(world[0],world[2]);if(floor===null)return false;active=true;review={world:[world[0],floor+1.65,world[2]],walking:true};return true}

 const normal=env.water[1].material.uniforms.normalSampler.value
 const water=positionMappedPlane(new Water(buildMappedPlane(metricSource.river.water),{textureWidth:1024,textureHeight:512,waterNormals:normal,waterColor:0x284754,sunDirection:new T.Vector3(.5,.8,.3),distortionScale:.27,fog:true}),METRIC_WATER_Y)
 water.name='Overture Huangpu actual polygon';root.add(water);env.water.push(water)
 const spectrum=installF10WaterV2(water,{textures:await loadF10Textures(),mode:'dusk'})
 let handles=null,active=false,snapshot=null,review=null,heroTops=new Map(),neon=new Set(),lanternMaterials=new Set(),westEmission=new Map()
 const [ae,as]=bundFrame.frame.anchorEN
 const modelRoot=new T.Group();modelRoot.rotation.y=Math.PI;modelRoot.position.set(ae,0,as-320);root.add(modelRoot)
 const ferryRoot=new T.Group();ferryRoot.name='Ferry 11 local metric vessel';root.add(ferryRoot)
 let ferryReview=null,terminalReview=null,terminalNodes=[],gateNodes=[],terminalEmitters=new Map()
 function positionFerry(progress,elapsed=null){const pose=ferryPreviewPose(progress),bob=elapsed===null?0:.026*Math.sin(elapsed*.7),roll=elapsed===null?0:.006*Math.sin(elapsed*.63);ferryRoot.position.set(pose.world[0],pose.world[1]+bob,pose.world[2]);ferryRoot.rotation.set(0,pose.yaw,roll,'YXZ');ferryRoot.updateMatrixWorld(true);return pose}
 positionFerry(0)
 function setDock(bank){for(const node of terminalNodes){const u=node.userData;node.visible=u.terminalState==='plate-open'?u.terminalBank===bank:u.terminalBank!==bank}for(const node of gateNodes){node.visible=node.userData.ferryGateSide!==(bank==='west'?1:bank==='east'?-1:0)}}
 function positionDocked(progress,elapsed=null){const pose=dockedCrossing(progress),moving=elapsed!==null&&progress>0&&progress<1,bob=moving?.026*Math.sin(elapsed*.7):0,roll=moving?.006*Math.sin(elapsed*.63):0;ferryRoot.position.set(pose.world[0],pose.world[1]+bob,pose.world[2]);ferryRoot.rotation.set(0,pose.yaw,roll,'YXZ');ferryRoot.updateMatrixWorld(true);setDock(pose.dock);return pose}
 function actualPortEye(world,state){
  // Native plates overlap the vessel floor at the real modeled transfer lip.
  // Follow the highest *tagged physical support*, not the nominal route Y or
  // an arbitrary object hit at eye level. 0.35m down-probe covers a step/lip.
  const nominal=world[1]-1.65;portFloorRay.ray.origin.set(world[0],nominal+.35,world[2]);
  const dock=state.elapsed===0?'west':state.elapsed>=82?'east':null;const nearOpenSill=!!dock&&(state.stage==='lower'?(Math.abs(state.x)>4.4&&Math.abs(state.z)<.83):(state.stage==='west'?state.arc>=terminalJourneySource.routes.west.at(-1).arc-1:state.arc<=1));
  const visible=[...portFloorMeshes,...(nearOpenSill?nativeSillMeshes:[])].filter(obj=>{for(let p=obj;p&&p!==root;p=p.parent)if(!p.visible)return false;return true});for(const m of visible)m.updateWorldMatrix(true,false);
  const hit=portFloorRay.intersectObjects(visible,false)[0];return hit&&Math.abs(hit.point.y-nominal)<=.10?{world:[world[0],hit.point.y+1.65,world[2]],floorDelta:hit.point.y-nominal,floorMesh:hit.object.name}:{world,floorDelta:0,floorMesh:null}
 }
 function setPortPosition(state){
  const pose=portPose(state);ferryReview=null;terminalReview={stage:state.stage,arc:state.arc,elapsed:state.elapsed,dock:pose.ship.dock,riding:state.riding};positionDocked(state.elapsed/82,state.riding?state.elapsed:null);active=true;
  const world=state.stage==='lower'?ferryRoot.localToWorld(new T.Vector3(state.x,-2.72+1.65,state.z)).toArray():pose.world
  const support=actualPortEye(world,state);review={world:support.world,port:true};terminalReview.floorDelta=support.floorDelta;terminalReview.floorMesh=support.floorMesh;return review
 }
 function setFerryReview(progress,x,z,elapsed=null){terminalReview=null;setDock(null);upperEye(progress,x,z);ferryReview={progress,x,z,elapsed};positionFerry(progress,elapsed);active=true;const eye=ferryRoot.localToWorld(new T.Vector3(x,1.65,z));review={world:eye.toArray(),ferry:true};return review}
 const lanterns=lanternSource.positionsEUpS.map(p=>({p,world:toWorld(p[0],p[2],p[1])}));
 const nearLights=Array.from({length:4},()=>{const l=new T.PointLight(0xffdfae,0,17,2);modelRoot.add(l);return l});
 function extractHeroTops(model){
  heroTops=new Map();const groups=new Map(),v=new T.Vector3();model.scene.updateWorldMatrix(true,true)
  const idFor=n=>/swfc/i.test(n)?'10691100':/jin.?mao|upper.?stepped.?flanges/i.test(n)?'376075961':/pearl/i.test(n)?'40778038':/shanghai.?tower/i.test(n)?'165792123':null
  model.scene.traverse(obj=>{if(!obj.isMesh)return;let id=idFor(obj.name);if(!id)for(let p=obj.parent;p&&p!==model.scene&&!id;p=p.parent)id=idFor(p.name);if(!id)return
   const pts=groups.get(id)??{maxY:-Infinity,upper:[]};groups.set(id,pts);const a=obj.geometry.attributes.position
   for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(obj.matrixWorld);if(v.y>pts.maxY+.001){pts.maxY=v.y;pts.upper=[]}if(v.y>=pts.maxY-.001)pts.upper.push(v.clone())}
  });
  for(const [id,p] of groups){const q=p.upper.filter(v=>v.y>=p.maxY-.001),median=k=>{const a=q.map(v=>v[k]).sort((a,b)=>a-b);return(a[(a.length-1)>>1]+a[a.length>>1])/2};heroTops.set(id,new T.Vector3(median('x'),p.maxY,median('z')))}
  if(heroTops.size!==4)throw Error('Missing loaded native landmark tops '+[...heroTops.keys()])
 }
 function landmarks(cam,canvas){
  if(!active||!handles)return []
  const angles=v=>{const d=v.clone().sub(cam.position);return [Math.atan2(-d.x,d.z)*180/Math.PI,Math.atan2(d.y,Math.hypot(d.x,d.z))*180/Math.PI]}
  return metricAnchors.heroes.map(h=>{const top=heroTops.get(h.id),expected=new T.Vector3(...toWorld(...h.mapTopCentroidEN,h.publishedHeight));if(!top)return {id:h.id,missing:true}
   const p=top.clone().project(cam),measured=angles(top),reference=angles(expected);return {id:h.id,name:h.name,source:'Overture roof centroid + published height (not surveyed)',top:top.toArray(),reference:expected.toArray(),expected:reference,measured,error:measured.map((v,i)=>Math.abs((v-reference[i]+540)%360-180)),pixel:[(1+p.x)*canvas.width/2,(1-p.y)*canvas.height/2],onScreen:Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))<=1}
  })
 }
 function mount(next,pipeline){
  if(handles===next||handles&&next&&handles.length===next.length&&handles.every((h,i)=>h.key===next[i].key&&h.model===next[i].model))return
  const desired=next??[]
  for(const entry of handles??[])if(!desired.some(h=>h.model===entry.model)){
   entry.model.scene.traverse(obj=>{terminalNodes=terminalNodes.filter(n=>n!==obj);gateNodes=gateNodes.filter(n=>n!==obj);if(obj.isMesh){neon.delete(obj.material);lanternMaterials.delete(obj.material);westEmission.delete(obj.material);terminalEmitters.delete(obj.material);supportMeshes.delete(obj);portFloorMeshes.delete(obj);nativeSillMeshes.delete(obj)}pipeline.unregister(obj)});(entry.key==='ferry'?ferryRoot:modelRoot).remove(entry.model.scene)
  }
  for(const entry of desired)if(!handles?.some(h=>h.model===entry.model)){
   const {key,model}=entry;
   (key==='ferry'?ferryRoot:modelRoot).add(model.scene);model.scene.traverse(obj=>{
    if(key==='terminals'&&obj.userData.terminalState)terminalNodes.push(obj);if(key==='ferry'&&obj.userData.ferryGateSide)gateNodes.push(obj)
    if(!obj.isMesh)return
    obj.castShadow=(key==='west-promenade'||key==='west-heritage'||key==='ferry'||key==='terminals')&&!obj.material.transparent;obj.receiveShadow=true
    const m=obj.material
    if(key==='west-promenade'&&(/granite paving|mapped Zhongshan roadway/i.test(m.name)))supportMeshes.add(obj)
    if(key==='terminals'||key==='ferry'){for(let p=obj;p&&p!==model.scene;p=p.parent){if(key==='ferry'&&/^F04.white$/i.test(p.name))nativeSillMeshes.add(obj);if(key==='terminals'?p.userData.terminalFloor:/F04.lower.native.floor|F04.upper.native.floor/i.test(p.name))portFloorMeshes.add(obj)}}
    // Bloom only true mapped emissive sources, not opaque glass/stone.
    if(m.name.startsWith('NEON |')){
     const {dayIntensity,duskIntensity,nightIntensity}=m.userData
     if(dayIntensity!==0||![duskIntensity,nightIntensity].every(v=>Number.isFinite(v)&&v>=0&&v<=4.5))throw Error('Invalid authored neon program '+m.name)
     m.emissiveIntensity=0;m.userData.fixture=true;neon.add(m)
    }else if(key==='west-heritage'&&m.emissive?.getHex()){
     // Exact role audit of native West source materials, not merely luminance.
     // 30 is a survey transom interior backing, not an actual fixture.
     const id=m.userData.nativeSourceMaterial,fixture=[32,37,42,57,67,109,116,163,210].includes(id),strength=m.emissiveIntensity
     m.emissiveIntensity=0;if(fixture)m.userData.fixture=true
     westEmission.set(m,{night:fixture?Math.min(strength,4.5):Math.min(strength,.30),fixture})
    }else if(key==='terminals'&&m.emissive?.getHex()){const fixture=/^led$|diffuser/i.test(m.name);terminalEmitters.set(m,{night:fixture?Math.min(m.emissiveIntensity,4.5):Math.min(m.emissiveIntensity,.25),fixture});m.emissiveIntensity=0;if(fixture)m.userData.fixture=true}
    else if(key==='west-promenade'&&m.name==='Lantern warm opal diffuser'){m.emissive.set(0xffdfae);m.emissiveIntensity=0;m.userData.fixture=true;lanternMaterials.add(m)}else if(m.emissiveMap&&m.emissiveIntensity>1.1)m.userData.fixture=true
    pipeline.register(obj)
   })
  }
  handles=next
  const hero=desired.find(e=>e.key==='heroes');if(hero)extractHeroTops(hero.model);else heroTops.clear();
  pier.visible=!desired.some(e=>e.key==='terminals');if(pier.visible)supportMeshes.add(pier);else supportMeshes.delete(pier);if(terminalReview)positionDocked(terminalReview.elapsed/82,terminalReview.riding?terminalReview.elapsed:null);else if(!ferryReview&&desired.some(e=>e.key==='terminals'))positionDocked(0);else setDock(null)
 }
 function update(t,light=2){
  spectrum.setMode(light<1.6?'day':light<3.6?'dusk':'night')
  for(const m of neon){const {duskIntensity,nightIntensity}=m.userData;m.emissiveIntensity=light<=2?T.MathUtils.lerp(0,duskIntensity,T.MathUtils.smoothstep(light,1,2)):T.MathUtils.lerp(duskIntensity,nightIntensity,T.MathUtils.smoothstep(light,2,4))}
  const lamp=T.MathUtils.smoothstep(light,1.5,2.7)
  for(const m of lanternMaterials)m.emissiveIntensity=2.8*lamp
  for(const [m,source] of westEmission)m.emissiveIntensity=source.night*T.MathUtils.smoothstep(light,1.35,3.8)
  for(const [m,source] of terminalEmitters)m.emissiveIntensity=source.night*T.MathUtils.smoothstep(light,1.35,3.8)
  if(active&&handles&&review&&lanternMaterials.size){const pos=review.world,near=[...lanterns].sort((a,b)=>Math.hypot(a.world[0]-pos[0],a.world[2]-pos[2])-Math.hypot(b.world[0]-pos[0],b.world[2]-pos[2])).slice(0,4);nearLights.forEach((l,i)=>{l.position.set(...near[i].p);l.intensity=110*lamp})}else for(const l of nearLights)l.intensity=0
  root.visible=active&&!!handles;water.visible=root.visible;water.material.uniforms.time.value=t*.32
  if(root.visible){if(!snapshot)snapshot=legacy.map(o=>o.visible);for(const node of legacy)node.visible=false}
  else if(snapshot){legacy.forEach((o,i)=>o.visible=snapshot[i]);snapshot=null}
 }
 function setReview(pose){
  ferryReview=null;terminalReview=null;positionFerry(0);setDock(null);if(!pose){active=false;review=null;return}
  const {e,s,y=1.65}=pose
  if(![e,s,y].every(Number.isFinite)||y<1.6)throw Error('Invalid metric eye pose')
  active=true;review={...pose,world:toWorld(e,s,y)}
 }
 function stats(){return {active,visible:root.visible,loaded:!!handles,eye:review?.world??null,models:handles?handles.map(h=>h.model.scene.uuid):[],modelKeys:handles?handles.map(h=>h.key):[],legacyVisible:root.visible?legacy.filter(n=>n.visible).length:undefined,source:metricSource.river.sourceRelease,terminal:terminalReview?{...terminalReview,openPlates:terminalNodes.filter(n=>n.userData.terminalState==='plate-open'&&n.visible).length,closedBarriers:terminalNodes.filter(n=>n.userData.terminalState==='barrier-closed'&&n.visible).length,openGates:gateNodes.filter(n=>!n.visible).length}:null,ferry:ferryReview?{...ferryReview,previewLengthM:metricFerrySource.previewLengthM,supportExpected:1.65}:null,westEmitters:{roles:westEmission.size,fixtures:[...westEmission.values()].filter(r=>r.fixture).length},lanterns:{mapped:lanterns.length,active:nearLights.filter(l=>l.intensity>0).length},neon:{materials:neon.size,min:neon.size?Math.min(...[...neon].map(m=>m.emissiveIntensity)):0,max:neon.size?Math.max(...[...neon].map(m=>m.emissiveIntensity)):0},water:spectrum.audit()}}
 return {mount,update,setReview,setWalkPosition,setFerryReview,setPortPosition,floorAt,landmarks,position:()=>review?.world??null,stats}
}
