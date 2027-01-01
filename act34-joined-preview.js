// Pinned, independent diagnostic integration of the three workstreams.
// No route teleport/continuous locomotion claim. Actual same coordinate frame,
// source-derived east-bank details and west-frontage geometry, moving F01 ferry.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld,fromWorld,bundFrame} from './bund-frame.js'
import {createHeritage,worldEN} from './.slice-components/heritage-geometry.js'
import {createHeritageGround} from './.slice-components/heritage-ground.js'
import {addWestContext} from './act34-west-context.js'
import {buildCrossing,crossing} from './.slice-components/ferry.js'
import road from './.slice-components/reference/bund-heritage-road.json' with {type:'json'}
// Existing east skyline module renders actual model; this diagnostic uses the
// exact same trial flags. No changes to the earlier stand-alone default.
window.PUDONG_CONTEXT_TRIAL=true;window.PUDONG_RIVER_HEROES=true;window.PUDONG_ATMOSPHERE=true;
window.PUDONG_PRIVATE_GLB_URL='./private-assets/pudong-CP1424-web-meshopt.glb';
window.PUDONG_NIGHT_PANELS_URL='./private-assets/pudong-night-panels.jpg';
window.PUDONG_BANK_PLANTING_URL='./private-assets/bank-tree-components.json';
await import('./pudong-preview.js');
const R=window.pudongReview,scene=R.scene;
const textures='./private-assets/heritage/texture';
let resolveMaterials;const materialsReady=new Promise(r=>resolveMaterials=r);let materialError=null;T.DefaultLoadingManager.onError=(url)=>{materialError=url};T.DefaultLoadingManager.onLoad=()=>resolveMaterials();
// Verify common coordinate conversion is exact rather than silently scaling.
for(const [e,s] of [[12.550708,-132.59435],[470,305.6],[0,0]])if(worldEN(e,s,1.65).distanceTo(new T.Vector3(...toWorld(e,s,1.65)))>1e-8)throw Error('workstreams disagree on metric frame')
const context=addWestContext(scene);const wgroup=createHeritage(scene,{texturePath:textures,detail:true});
// Real simultaneous river and pavement render targets need recursion protection.
const ground=createHeritageGround(scene,textures,{wet:true});
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');
if(mirror){const riverBefore=R.water.onBeforeRender,wetBefore=mirror.onBeforeRender;R.water.onBeforeRender=function(...a){const visible=mirror.visible;mirror.visible=false;try{return riverBefore.apply(this,a)}finally{mirror.visible=visible}};mirror.onBeforeRender=function(...a){const visible=R.water.visible;R.water.visible=false;try{return wetBefore.apply(this,a)}finally{R.water.visible=visible}};}
const rows=road.rows.filter(r=>r.slice(1).every(Number.isFinite));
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
const landStations={
 reveal:[...walkAt(-132.59),1.65,95,6],
 revealShift:[...walkAt(-124.59,1.5),1.65,94,6],
 heritage:[...walkAt(-132.59),1.65,270,16],
 street:[-41,-128,1.65,275,14],
 customs:[...walkAt(108),1.65,270,14]
}
function select(name,mode='dusk',progress=.35,look=null){
 context.setMode(mode);lamplight.color.setHex(mode==='day'?0xbebdb2:mode==='dusk'?0xe9d5b5:0xffe3b2);for(const l of bankLights)l.intensity=mode==='day'?0:mode==='dusk'?38:55;for(const l of wash)l.intensity=mode==='day'?0:mode==='dusk'?1800:2400;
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
 return {...x,name,mode,progress,deckY,eyeHeight:vesselEye?coords[2]-deckY:coords[2],vesselPose:pose}
}
await materialsReady;if(materialError)throw Error('Missing local material: '+materialError);
window.act34Review={select,landStations,deckY};select('reveal','dusk');
document.querySelector('#hint').textContent='Act 3–4 · joint diagnostic (not a walkable release)';
addEventListener('keydown',e=>{const names={'1':'reveal','2':'heritage','3':'street','4':'ferryWest','5':'ferryEast','6':'customs'};if(names[e.key])select(names[e.key]);});
