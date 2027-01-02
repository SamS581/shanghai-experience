import fs from 'node:fs';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {applyPalaceCornerPC1Core} from '../palace-corner-pc1.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile,createJoinedTerrainPlan} from '../joined-terrain.js';
import {createHeritageGround} from '../.slice-components-v6/heritage-ground.js';
import {addHeritageStreet} from '../.slice-v15b/heritage-street-v15.js';
import {addHeroCanopyV16} from '../.slice-v16/heritage-canopy-v16.js';
import {addWestContextV3} from '../act34-west-context-v3.js';
import {buildSouthernContextF03C,SOUTHERN_CONTEXT_EXCLUDE_IDS} from '../.slice-components-f03c/southern-context.js';
import {addHeritageTrafficV9} from '../.slice-components-v9/heritage-traffic-v9.js';
import {bankWash} from '../.slice-bank12/bank12-wash.js';
import {customsLight} from '../.slice-c13/customs13-light.js';
import {preparePalaceRetailDisplayV1} from '../palace-retail-display-v1.js';
import {preparePalaceRetailTransomV1} from '../palace-retail-transom-v1.js';
import {rootConnectorStart} from '../.slice-components-f03b/connector-route.js';
import {toWorld} from '../bund-frame.js';
import {Water} from 'three/addons/objects/Water.js';
import {installStaticRangeCull,buildStaticRange,staticVisibleRange} from '../tools/act34-static-range-cull.js';
import road from '../.slice-components/reference/bund-heritage-road.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {NANJING_WEST_FACADE_IDS} from '../nanjing-west-facades-v1.js';
import {NANJING_SOUTH_FACADE_IDS} from '../nanjing-south-facades-v1.js';
import {JIALING_FACADE_IDS} from '../jialing-facade-v1.js';
const orig=T.TextureLoader.prototype.load;
T.TextureLoader.prototype.load=function(url,cb){let t=new T.Texture({});t.name=url;if(cb)queueMicrotask(()=>cb(t));return t;};
const read=p=>JSON.parse(fs.readFileSync(p));
const f={view:{camera:[130.61234430444492,1.5380000039935093,-324.55379429515926],triangles:7189602,calls:1051},range:{sourceTriangles:2366538,selectedTriangles:1599640,skippedTriangles:766898}},scene=new T.Scene();
const controls=read('private-assets/heritage-v6/v4-sources/street-controls.json'),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows),terrainPlan=createJoinedTerrainPlan(profile,v6Rows,baseRows,controls);
const texturePath='./private-assets/heritage-v7/texture';
const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),externalEnvironments=Object.fromEntries(['day','dusk','night'].map(x=>[x,{texture:sample()}])),palace=preparePalaceV37({enabled:true,textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:palace,externalEnvironments,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}});
const context=addWestContextV3(scene,{terrainPlan,reviewIds:[...NANJING_WEST_FACADE_IDS,...NANJING_SOUTH_FACADE_IDS,...JIALING_FACADE_IDS],excludeIds:['178407330','178407333','440730276','178410323','178410325',...SOUTHERN_CONTEXT_EXCLUDE_IDS]});
context.setReviewReplacement(true,NANJING_WEST_FACADE_IDS);context.setReviewReplacement(true,NANJING_SOUTH_FACADE_IDS);context.setReviewReplacement(true,JIALING_FACADE_IDS);
console.error('context done');
const heritage=createHeritage(scene,{texturePath,bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});
applyPalaceCornerPC1Core(heritage,{worldEN,grade:heritage.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});
console.error('heritage done');
const ground=createHeritageGround(scene,texturePath,{wet:true,block3:true,street:profile});
const planting=addHeritageStreet(scene,texturePath,controls,profile,{canopy9:true,heroSplit:true,amberSplit:true});const hero=addHeroCanopyV16(planting,controls,profile,terrainPlan,{enabled:true,duskPalette:'moderate'});hero.update({position:new T.Vector3(...f.view.camera)});hero.setMode('dusk');
const traffic=addHeritageTrafficV9(scene,terrainPlan.rows,profile,{enabled:true});traffic.update(4.2,'dusk');
console.error('planting done',hero.audit());
bankWash(heritage)('dusk');customsLight(heritage)('dusk');preparePalaceRetailTransomV1({heritageGroup:heritage,parent:scene,enabled:true,mode:'dusk',gain:1});preparePalaceRetailDisplayV1({heritageGroup:heritage,parent:scene,enabled:true,mode:'dusk',gain:1});
scene.updateMatrixWorld(true);const rootConnectorY=new T.Raycaster(new T.Vector3(...toWorld(...rootConnectorStart,8)),new T.Vector3(0,-1,0)).intersectObjects([ground],true)[0].point.y;console.error({rootConnectorY});
const south=await buildSouthernContextF03C(scene,{rootY:rootConnectorY,deckY:-.13,textureBase:'./private-assets/f03-textures/',startS:270});
console.error('south done');
const camera=new T.PerspectiveCamera(51,480/308,.08,18000);camera.position.set(...f.view.camera);const az=195*Math.PI/180,el=4*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.updateMatrixWorld(true);
const water=new Water(new T.PlaneGeometry(6500,6500),{textureWidth:1024,textureHeight:512,waterNormals:sample(),fog:true});water.position.set(-600,-3.63,-500);water.rotation.x=-Math.PI/2;scene.add(water);
const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');mirror.position.y=-.1089999960064888;
scene.updateMatrixWorld(true);
function getMirror(receiver){let found=null;let target=null;const r={xr:{enabled:false},shadowMap:{autoUpdate:true},autoClear:true,state:{buffers:{depth:{setMask(){}}},viewport(){}},getRenderTarget(){return target;},setRenderTarget(t){target=t;},render(_s,c){found=c.clone();},clear(){}};receiver.onBeforeRender(r,scene,camera,receiver.geometry,receiver.material,null);if(!found)throw Error('mirror not rendered');found.updateMatrixWorld(true);return found;}
const cameras=[camera,getMirror(water),getMirror(mirror)];console.error('mirror cameras extracted',cameras.map(c=>c.position.toArray()));
function count(o){const g=o.geometry;if(!g)return 0;return ((g.index?.count??g.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);}


import {installSourceDepthRange,nativeShaderIdentity} from '../source-depth-range-v1.js';
import {performance} from 'node:perf_hooks';
const all=[];
const geometryBytesHash=async(g)=>{const h=await import('node:crypto');let d=h.createHash('sha256');for(const key of Object.keys(g.attributes).sort()){const a=g.attributes[key];d.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));}if(g.index)d.update(Buffer.from(g.index.array.buffer,g.index.array.byteOffset,g.index.array.byteLength));return d.digest('hex');};
let actualDraws=[],passName='',renderTarget={depthBuffer:true,scissorTest:false,depthTexture:{}};
const gl={VERTEX_SHADER:1,HIGH_FLOAT:2,SUBPIXEL_BITS:3,DEPTH_BITS:4,DEPTH_RANGE:5,DEPTH_WRITEMASK:6,DEPTH_FUNC:7,FRONT_FACE:8,DEPTH_TEST:9,CULL_FACE:10,LESS:11,LEQUAL:12,CCW:13,CW:14,getShaderPrecisionFormat(){return {precision:23}},getParameter(x){return x===3?4:x===4?24:x===5?[0,1]:x===6?this.m?.depthWrite:x===7?12:x===8?this.m?.side===T.BackSide?14:13:null},isEnabled(x){return x===9?this.m?.depthTest===true:x===10?this.m?.side!==T.DoubleSide:false},isContextLost(){return false}};
const renderer={isWebGLRenderer:true,capabilities:{precision:'highp',logarithmicDepthBuffer:false,reversedDepthBuffer:false},xr:{enabled:false},localClippingEnabled:false,clippingPlanes:[],getContext(){return gl;},getCurrentViewport(v){return v.set(0,0,480,308)},getScissorTest(){return false},getRenderTarget(){return renderTarget},clear(){},renderBufferDirect(c,s,g,m,o,group){gl.m=m;let n=g.index?.count??g.attributes.position.count;let range=g.drawRange;let triangles=(Math.min(n,range.start+range.count)-range.start)/3*(o.isInstancedMesh?o.count:1);let x=o;while(x.parent&&x.parent!==scene)x=x.parent;actualDraws.push({pass:passName,group:x.name||x.type,id:o.id,triangles,material:m.name||m.userData?.heritageMaterial||m.type});},render(s,c){const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)),items=[];s.traverseVisible(o=>{if(o.isMesh&&o!==mirror&&o!==water&&o.material?.visible&&(!o.frustumCulled||fr.intersectsObject(o))&&o.layers.test(c.layers))items.push(o);});items.sort((a,b)=>a.renderOrder-b.renderOrder||a.material.transparent-b.material.transparent||a.material.id-b.material.id||a.id-b.id);renderer.clear();for(const o of items)renderer.renderBufferDirect(c,s,o.geometry,o.material,o,null);}};
function aggregate(rows){const out={};for(const r of rows){let a=out[r.pass]??={tri:0,calls:0,groups:{}};a.tri+=r.triangles;a.calls++;let b=a.groups[r.group]??={tri:0,calls:0};b.tri+=r.triangles;b.calls++;}return out;}
function drawAll(){actualDraws=[];for(let i=0;i<3;i++){passName=['direct','water','wet'][i];renderer.render(scene,cameras[i]);}return aggregate(actualDraws);}
const assert=(x,msg)=>{if(!x)throw Error(msg);};
const {createHash}=await import('node:crypto');
function sceneGeometryDigest(){const h=createHash('sha256');let n=0,bytes=0;for(const group of [heritage,ground,south.buildings,south.street,planting.group])group.traverse(o=>{if(!o.isMesh||!o.geometry)return;const g=o.geometry;n++;for(const a of [...Object.values(g.attributes),g.index].filter(Boolean)){const ar=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);h.update(ar);bytes+=ar.length;}h.update(String(g.drawRange.start)+' '+String(g.drawRange.count));});return {sha256:h.digest('hex'),meshes:n,bytes};}
const sourceBefore=sceneGeometryDigest();
console.log('shaderGraphPin',await nativeShaderIdentity());
for(const [minAreaM2,blockTriangles] of [[256,2048]]){
 const begin=performance.now();
 const api=await installSourceDepthRange(renderer,scene,camera,{enabled:false,reviewedNativeDefaultDepthPass:true,occluderRoots:[heritage],targetRoots:[heritage,south.buildings,south.street,planting.group],width:80,height:52,blockTriangles,minAreaM2});
 const currentRange=installStaticRangeCull(renderer,[heritage,ground],{enabled:true,blockTriangles:1024,minTriangles:8192});
 const built=performance.now()-begin;
 const old=drawAll(),t=performance.now();api.setEnabled(true);const selected=drawAll(),duration=performance.now()-t,audit=api.audit();api.setEnabled(false);const restored=drawAll();
 assert(JSON.stringify(old)===JSON.stringify(restored),'restore differs');currentRange.dispose();api.dispose();
 all.push({minAreaM2,blockTriangles,builtMS:built,drawDurationMS:duration,baseline:old,selected,audit,restoreExact:true});console.log(JSON.stringify({minAreaM2,blockTriangles,builtMS:built,drawDurationMS:duration,audit,baseline:old,selected},null,2));
}
const sourceAfter=sceneGeometryDigest();assert(JSON.stringify(sourceBefore)===JSON.stringify(sourceAfter),'Native source attributes/ranges changed');
fs.writeFileSync(process.argv[2]??'native-source-depth-range-v1-report.json',JSON.stringify({rootCommit:'44017c4f45958f34a2cd365059acafe47dc5ef96',camera:f.view.camera,heading:195,pitch:4,fov:51,size:[480,308],actualV75WholeFrame:{triangles:f.view.triangles,calls:f.view.calls,range:f.range},sourceBefore,sourceAfter,coverage:'Selected V75 source subset reconstructed; exact native Water and wet Reflector camera callbacks mocked only for extraction. Root V75 full renderer, unsupported contextBatch and actual mode material identity must be measured independently. Native original source geometry retained.',runs:all},null,2));
T.TextureLoader.prototype.load=orig;
