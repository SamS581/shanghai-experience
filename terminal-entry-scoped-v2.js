/** Exact native F05 west terminal + connector geometry material A/B.
 * Diagnostic only. No Pudong, city, ferry, river mirror or HDR postprocess.
 * Unchanged native floor; optional entry geometry selected only in candidate states. Camera source-supported 1.65m.
 */
import * as T from 'three';
import {buildTerminalF05} from './.slice-components-f05/ferry-side-berth-f05.js';
import {buildConnectorF03} from './.slice-components-f03b/connector-world.js';
import {toWorld} from './bund-frame.js';
import {installF05WestCanopyReview} from './terminal-canopy-appearance-v46.js';
import {installF05WestEntryReview} from './terminal-entry-native-v2.js';
import {fetchTerminalCanopyAtlas} from './terminal-canopy-irradiance-v1.js';
import wireSourceManifest from './wire-source-manifest-v43.json' with {type:'json'};
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,105);
const term=buildTerminalF05(scene,{deckY:-.13,tide:0,includeEastBridge:false,includeShore:false});
const connector=await buildConnectorF03(scene,{rootY:0,deckY:-.13,textureBase:'./private-assets/f03-textures/',includeContext:false,includeTower:true,includeRail:true,includeDeck:true,startAtSouthing:270,includeSouthernHeroes:false});
const bakedAtlas=await fetchTerminalCanopyAtlas();
const control=await installF05WestCanopyReview(term,{sourcePin:'7d947be316fffeb4e9d88257c05543cd63be4319',graniteMaterial:connector.mat.stone,graniteManifest:wireSourceManifest,bakedAtlas});
const entry=await installF05WestEntryReview(term,{sourcePin:'7d947be316fffeb4e9d88257c05543cd63be4319',graniteMaterial:connector.mat.stone,graniteManifest:wireSourceManifest});
// Explicitly review only the source west terminal and exact connector route geometry.
// Geometry remains allocated; distant context excluded from this isolated diagnostic.
term.previous.east.visible=false;term.east.group.visible=false;
const sun=new T.DirectionalLight(0xffe6cf,1.8),hemi=new T.HemisphereLight(0xc8dfff,0x64605a,2.1);scene.add(sun,hemi);
scene.fog=new T.FogExp2(0x687d9f,.00029);
const modes={day:{angle:16,azimuth:260,color:0x9eb7c9,density:.00024,light:3,hemi:3,exp:1.1},dusk:{angle:-3,azimuth:265,color:0x687d9f,density:.00029,light:.45,hemi:1.15,exp:1.08},night:{angle:-12,azimuth:265,color:0x493f3b,density:.00020,light:.12,hemi:.46,exp:1.10}};
function mode(m){
 const v=modes[m];if(!v)throw Error('invalid mode');const az=v.azimuth*Math.PI/180,el=v.angle*Math.PI/180;
 sun.position.set(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(700);
 sun.intensity=v.light;hemi.intensity=v.hemi;renderer.toneMappingExposure=v.exp;scene.fog.color.setHex(v.color);scene.fog.density=v.density;scene.background=new T.Color(v.color);control.setMode(m);
}
const west=term.previous.west,poses={
 pending:{fixed:[223.70419477852664,591.4260992783112,1.4700004170072236,353.3992625459791,5,51]},
 close:{fixed:[228.13831292877438,587.3839963318682,1.7960869565217393,47.64797516916676,8,51]},
 translatedLeft:{position:[-1.6,6.6],target:[0,2.35,.2],fov:59},
 translatedRight:{position:[1.6,6.6],target:[0,2.35,.2],fov:59},
 floorNear:{position:[-.35,6.7],target:[1.2,.45,2.3],fov:58},
 entryNear:{position:[.0,2.8],target:[.1,.83,-.4],fov:59},
 kioskNear:{position:[4.6,3.8],target:[5.4,1.12,.4],fov:49},
 kioskOblique:{position:[7.4,4.1],target:[5.4,1.11,.4],fov:51}
};
const ground=new T.Raycaster(),floorCandidates=[...west.children.filter(o=>o.isMesh&&o.material===term.materials.stone),...term.west.floors,...connector.floors];
function support(world){
 ground.set(new T.Vector3(world.x,8,world.z),new T.Vector3(0,-1,0));return ground.intersectObjects(floorCandidates,true).filter(h=>h.object.visible)[0];
}
function draw(variant='baseline',appearance='dusk',poseName='close'){
 const pose=poses[poseName];if(!pose)throw Error('invalid pose');
 if(!['baseline','canopy','entry','combined'].includes(variant))throw Error('invalid entry variant');entry.setEnabled(false);control.setVariant(variant==='canopy'||variant==='combined'?'baked':'baseline');entry.setEnabled(variant==='entry'||variant==='combined');mode(appearance);scene.updateMatrixWorld(true);
 let expectedY=null;
 if(pose.fixed){const [x,z,h,bearing,elevation,fov]=pose.fixed;camera.position.set(...toWorld(x,z,h));const az=bearing*Math.PI/180,el=elevation*Math.PI/180;
 camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.fov=fov;expectedY=h;}
 else{const [x,z]=pose.position,world=west.localToWorld(new T.Vector3(x,0,z));const hit=support(world);if(!hit)throw Error('translated eye lacks native floor support');world.y=hit.point.y+1.65;camera.position.copy(world);camera.lookAt(west.localToWorld(new T.Vector3(...pose.target)));camera.fov=pose.fov;expectedY=world.y;}
 const hit=support(camera.position);if(!hit||Math.abs(camera.position.y-hit.point.y-1.65)>.045)throw Error('camera lacks native 1.65m floor support '+poseName+' '+JSON.stringify(hit?.point.toArray()));
 camera.updateProjectionMatrix();renderer.render(scene,camera);
 return {scope:'west native terminal + F03 connector; no skyline/city/ferry/water/mirror/postprocessing',variant,appearance,poseName,camera:camera.position.toArray(),quaternion:camera.quaternion.toArray(),eyeHeightM:camera.position.y-hit.point.y,floor:hit.object.name,expectedY,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,bake:control.audit().baked,audit:control.audit(),entry:entry.audit(),postprocessing:false};
}
window.terminalScopedReview={draw,poses,verify:()=>({canopy:control.audit(),entry:entry.audit()})};
