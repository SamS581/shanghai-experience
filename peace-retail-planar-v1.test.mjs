import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {customs13} from './.slice-c13/customs13.js';
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';
import {boundedProfile} from './joined-terrain.js';
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import {preparePeaceRetailV86} from './peace-retail-v86.js';
import {peaceReflectCamera,cropPeaceReflection,preparePeaceRetailPlanarV1} from './peace-retail-planar-v1.js';

const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}});
const group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});scene.updateMatrixWorld(true);
const retail=preparePeaceRetailV86({heritageGroup:group,parent:scene,worldEN,enabled:true}),glazing=retail.group.children.find(m=>m.name==='PRV86 exact shared native HR2 glazing'),F=retail.plan,N=F.N,plane=F.A.clone().addScaledVector(N,-.56),src=glazing.material,geom=glazing.geometry,oldBefore=glazing.onBeforeRender;
const sha=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const snap=()=>[...group.children,...retail.group.children].filter(m=>m.isMesh).map(m=>({m,g:m.geometry,mat:m.material,attrs:Object.entries(m.geometry.attributes).map(([k,a])=>[k,a,sha(a.array)]),idx:m.geometry.index,visible:m.visible}));
const base=snap(),audit=JSON.stringify(group.userData.nanjingHotelAudit),point=(x,y,z)=>F.A.clone().addScaledVector(F.U,x).add(new T.Vector3(0,y,0)).addScaledVector(N,z);
const worldPoints=Array.from({length:geom.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(geom.attributes.position,i).applyMatrix4(glazing.matrixWorld));
const cameraAt=(x,z)=>{let c=new T.PerspectiveCamera(51,480/308,.05,950);c.position.copy(point(x,1.65,z));c.lookAt(point(F.bays[1].x,2.4,-.56));c.updateMatrixWorld(true);return c;};
let native={schema:1,projection:[]};
test('exact mirrored perspective at three eye-height translated views, source pane retention and near cut',()=>{
 for(const [x,z] of [[74,12],[68,8],[89,10]]){
   const c=cameraAt(x,z),r=peaceReflectCamera(c,N,plane);
   const p=r.camera.position;assert.ok(Math.abs(N.dot(p.clone().sub(plane))+r.distance)<1e-8);
   const oldDir=c.getWorldDirection(new T.Vector3()).reflect(N),newDir=r.camera.getWorldDirection(new T.Vector3());assert.ok(oldDir.distanceTo(newDir)<1e-8);
   let err=0,maxClip=0;
   for(const b of F.bays)for(const y of [1,3,5.6])for(const dx of [-1,0,1]){
    let P=point(b.x+dx,y,-.56),orig=P.clone().project(c), mir=P.clone().project(r.camera),view=P.clone().applyMatrix4(c.matrixWorldInverse),q=new T.Vector4(...view.toArray(),1).applyMatrix4(r.matrix);
    err=Math.max(err,Math.abs(orig.x+mir.x),Math.abs(orig.y-mir.y),Math.abs(q.x/q.w-(mir.x+1)*.5),Math.abs(q.y/q.w-(mir.y+1)*.5));
    maxClip=Math.max(maxClip,Math.abs(mir.z+1));
    const front=point(b.x+dx,y,-.50).project(r.camera),back=point(b.x+dx,y,-.62).project(r.camera);
    assert.ok(front.z>-1&&back.z<-1);
   }
   assert.ok(err<1e-7&&maxClip<1e-7);
   const full=r.matrix.clone(),crop=cropPeaceReflection(r,c,worldPoints,512,329);let cropErr=0,visible=0;
   for(const P of worldPoints){const view=P.clone().applyMatrix4(c.matrixWorldInverse),a=new T.Vector4(...view.toArray(),1).applyMatrix4(full),b=new T.Vector4(...view.toArray(),1).applyMatrix4(crop.matrix),projected=P.clone().project(r.camera);
    const u=a.x/a.w,v=a.y/a.w,cu=b.x/b.w,cv=b.y/b.w;
    cropErr=Math.max(cropErr,Math.abs(cu-(projected.x+1)*.5),Math.abs(cv-(projected.y+1)*.5),Math.abs((cu*crop.w+crop.crop[0])/512-u),Math.abs((cv*crop.h+crop.crop[1])/329-v));
    if(u>=0&&u<=1&&v>=0&&v<=1){visible++;assert.ok(cu>=0&&cu<=1&&cv>=0&&cv<=1);}
   }
   assert.ok(cropErr<1e-7&&visible>0&&crop.w*crop.h<512*329);
   native.projection.push({eyeLocal:[x,1.65,z],distance:r.distance,rayProjectionMaxError:err,nearPlaneMaxError:maxClip,crop:crop.crop,width:crop.w,height:crop.h,cropProjectionError:cropErr,visibleVertices:visible});
 }
 const behind=cameraAt(76,-1);assert.throws(()=>peaceReflectCamera(behind,N,plane),/outward/);
});
function mock(){
 let st={rt:null,face:0,mip:0,vp:new T.Vector4(1,2,480,308),sc:new T.Vector4(3,4,500,310),test:true,color:new T.Color(.7,.5,.1),alpha:.75},r={isWebGLRenderer:true,autoClear:false,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:.66,xr:{enabled:true},shadowMap:{autoUpdate:true,needsUpdate:true},getContext:()=>({isContextLost:()=>false}),extensions:{has:()=>true},getDrawingBufferSize:v=>v.set(480,308),getRenderTarget:()=>st.rt,getActiveCubeFace:()=>st.face,getActiveMipmapLevel:()=>st.mip,setRenderTarget:(rt,face=0,mip=0)=>Object.assign(st,{rt,face,mip}),getViewport:v=>v.copy(st.vp),setViewport:v=>st.vp.copy(v),getScissor:v=>v.copy(st.sc),setScissor:v=>st.sc.copy(v),getScissorTest:()=>st.test,setScissorTest:test=>st.test=test,getClearColor:v=>v.copy(st.color),getClearAlpha:()=>st.alpha,setClearColor:(color,alpha)=>{st.color.copy(color);st.alpha=alpha;}};
 return {r,st};
}
const {r,st}=mock(),recursive=new T.Object3D(),transient=new T.Object3D();recursive.isReflector=true;recursive.name='test native mirror';scene.add(recursive,transient);
let current,fail=false,draws=0,targetDisposed=0;
const cap=(renderer,s,c,target)=>{draws++;assert.equal(glazing.visible,false);assert.equal(recursive.visible,false);assert.equal(transient.visible,false);assert.equal(renderer.toneMapping,T.NoToneMapping);assert.equal(renderer.xr.enabled,false);assert.equal(renderer.shadowMap.autoUpdate,false);assert.equal(target.texture.type,T.HalfFloatType);assert.equal(target.texture.colorSpace,T.LinearSRGBColorSpace);assert.ok(target.width*target.height<512*329);current=target;target.addEventListener('dispose',()=>targetDisposed++);renderer.setRenderTarget(target);renderer.setViewport(new T.Vector4(0,0,512,329));if(fail)throw Error('forced capture fail');};
const p=preparePeaceRetailPlanarV1({retail,renderer:r,scene,hidden:[recursive,transient],captureRender:cap});
const camera=cameraAt(74,12);
function state(){return {rt:st.rt,vp:st.vp.toArray(),sc:st.sc.toArray(),test:st.test,color:st.color.toArray(),alpha:st.alpha,auto:r.autoClear,tone:r.toneMapping,exp:r.toneMappingExposure,xr:r.xr.enabled,shadow:r.shadowMap.autoUpdate,shadowNeeds:r.shadowMap.needsUpdate};}
const rendererState=state();
function restored(){assert.deepEqual(state(),rendererState);assert.ok(glazing.visible&&recursive.visible&&transient.visible);}
function sourceExact(){
 assert.equal(JSON.stringify(group.userData.nanjingHotelAudit),audit);
 for(const a of base){assert.equal(a.m.geometry,a.g);assert.equal(a.m.material,a.mat);assert.equal(a.m.visible,a.visible);assert.equal(a.m.geometry.index,a.idx);for(const[k,v,h]of a.attrs){assert.equal(a.m.geometry.attributes[k],v);assert.equal(sha(v.array),h);}}
}
test('exact source geometry and reflection-only cloned material, bounded offscreen target, native callback energy untouched',()=>{
 assert.throws(()=>p.setEnabled(true),/valid native capture/);
 assert.equal(p.capture(camera).ok,true);restored();assert.equal(draws,1);
 const a=p.setEnabled(true);assert.equal(a.sourceGeometryUnchanged,true);assert.equal(a.liveExtraPass,false);assert.equal(glazing.geometry,geom);assert.notEqual(glazing.material,src);
 assert.equal(glazing.material.transparent,src.transparent);assert.equal(glazing.material.depthWrite,src.depthWrite);
 const baseline={uniforms:{},fragmentShader:'#include <opaque_fragment>'};src.onBeforeCompile(baseline);
 const shader={uniforms:{},fragmentShader:'#include <opaque_fragment>'};glazing.material.onBeforeCompile(shader);
 for(const token of ['float hr2F=.075+.925*pow(1.-hr2NoV,5.);','float hr2Abs=(1.-hr2F)*(.09+.07*(1.-hr2NoV));','float hr2Alpha=clamp(hr2F+hr2Abs,.06,.98);','outgoingLight=(hr2Reflection*hr2F+vec3(.018,.022,.021)*hr2Abs)/hr2Alpha;','diffuseColor.a=hr2Alpha;'])assert.ok(shader.fragmentShader.includes(token)&&baseline.fragmentShader.includes(token));
 assert.ok(shader.fragmentShader.includes('hr2Reflection=texture2D(prpColor,prpUV).rgb'));
 assert.equal(shader.uniforms.prpColor.value,current.texture);
 p.beginPrimaryFrame(camera);glazing.onBeforeRender(r,scene,camera,geom,glazing.material,null);assert.equal(shader.uniforms.prpValid.value,1);
 // A later auxiliary mirror render uses its own stale fallback without
 // overwriting the actual primary camera's successful draw evidence.
 glazing.onBeforeRender(r,scene,cameraAt(74.01,12),geom,glazing.material,null);assert.equal(shader.uniforms.prpValid.value,0);assert.equal(p.audit().reflectionUsedLastDraw,true);
 assert.equal(p.audit().primaryFrame.primaryMatched,1);assert.equal(p.audit().primaryFrame.auxiliaryDraws,1);assert.equal(p.audit().primaryFrame.auxiliaryMatched,0);
 const old=camera.position.clone();camera.position.addScaledVector(N,.01);camera.updateMatrixWorld(true);
 p.beginPrimaryFrame(camera);glazing.onBeforeRender(r,scene,camera,geom,glazing.material,null);assert.equal(shader.uniforms.prpValid.value,0);assert.equal(p.audit().reflectionUsedLastDraw,false);assert.equal(p.audit().primaryFrame.primaryDraws,1);assert.equal(p.audit().primaryFrame.primaryMatched,0);assert.ok(p.audit().primaryFrame.lastPrimaryWorldMaxDifference>.001);
 camera.position.copy(old);camera.updateMatrixWorld(true);p.beginPrimaryFrame(camera);
 glazing.onBeforeRender(r,scene,camera,geom,glazing.material,null);assert.equal(shader.uniforms.prpValid.value,1);assert.equal(p.audit().reflectionUsedLastDraw,true);
 assert.equal(draws,1);native.capture=p.audit();p.setEnabled(false);assert.equal(glazing.onBeforeRender,oldBefore);sourceExact(); 
});
test('native exact restore on mood change, malformed pose, capture failure, recursion guard, and candidate disposal',()=>{
 assert.equal(p.capture(camera).ok,true);assert.equal(targetDisposed,1);p.setEnabled(true);p.setMode('day');assert.equal(p.audit().active,false);assert.equal(targetDisposed,2);sourceExact();assert.throws(()=>p.setEnabled(true),/valid native capture/);
 p.setMode('dusk');assert.equal(p.capture(camera).ok,true);p.setEnabled(true);fail=true;assert.equal(p.capture(camera).ok,false);restored();assert.equal(p.audit().active,false);sourceExact();assert.equal(targetDisposed,4);
 const unresolved=preparePeaceRetailPlanarV1({retail,renderer:r,scene,hidden:[],captureRender:()=>{throw Error('must not render');}});assert.match(unresolved.capture(camera).error,/unhidden recursive reflector/);unresolved.dispose();sourceExact();
 const ancestor=preparePeaceRetailPlanarV1({retail,renderer:r,scene,hidden:[retail.group,recursive]});assert.match(ancestor.capture(camera).error,/invalid capture visibility scope/);ancestor.dispose();sourceExact();
 p.dispose();sourceExact();native.restoration='object/material/attributes SHA unchanged, exact renderer state restored, recursive capture rejected';native.disposedTargets=targetDisposed;native.actualRenderer=false;
});
process.on('exit',()=>{if(process.env.PRP_REPORT)fs.writeFileSync(process.env.PRP_REPORT,JSON.stringify(native,null,2));});
