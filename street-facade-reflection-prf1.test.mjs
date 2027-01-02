import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {facadeFrame,sourceRay,reprojectFacadeRay,cameraWithinCapture,prepareStreetFacadePRF1} from './street-facade-reflection-prf1.js';
import {scene,group,retail,worldEN} from './native-facade-reflection-fixture.mjs';
import {peaceReflectCamera} from './peace-retail-planar-v1.js';

const F=Object.fromEntries(['peace','palace'].map(r=>[r,facadeFrame(group,worldEN,r)]));const other=r=>r==='peace'?'palace':'peace';
function fixture(role){
 const f=F[role],O=F[other(role)],P=O.A.clone().addScaledVector(O.U,O.L*.55).add(new T.Vector3(0,8,0));
 const t=P.clone().sub(f.A).dot(f.U),S=f.A.clone().addScaledVector(f.U,t).addScaledVector(f.N,role==='peace'?-.56:-.52).add(new T.Vector3(0,6,0));
 const d=P.clone().sub(S).normalize(),toward=d.clone().reflect(f.N).negate(),eye=S.clone().addScaledVector(toward,10);
 const c=new T.PerspectiveCamera(88,1,.05,160);c.position.copy(eye);c.lookAt(S);c.updateMatrixWorld(true);
 const mirror=peaceReflectCamera(c,f.N,f.point).camera,VP=mirror.projectionMatrix.clone().multiply(mirror.matrixWorldInverse),invVP=VP.clone().invert(),forward=mirror.getWorldDirection(new T.Vector3()),w=1024,h=1024;
 function depth(uv,offset=0){
  const n=new T.Vector4(uv.x*2-1,uv.y*2-1,-1,1).applyMatrix4(invVP),b=new T.Vector4(uv.x*2-1,uv.y*2-1,1,1).applyMatrix4(invVP);
  const a=new T.Vector3(n.x/n.w,n.y/n.w,n.z/n.w),z=new T.Vector3(b.x/b.w,b.y/b.w,b.z/b.w),dir=z.sub(a).normalize(),q=O.A.clone().addScaledVector(O.N,offset),tt=q.sub(a).dot(O.N)/dir.dot(O.N);
  const hit=a.addScaledVector(dir,tt),q4=new T.Vector4(...hit.toArray(),1).applyMatrix4(VP);return q4.z/q4.w*.5+.5;
 }
 return {S,P,eye,c,mirror,f,O,VP,invVP,forward,w,h,depth};
}
for(const role of ['peace','palace']){
 test(role+' exact native opposing plane and measured translation reproject',()=>{
  const a=fixture(role),ray=sourceRay(a.S,a.f.N,a.eye,a.f,a.O);
  assert.ok(ray);assert.ok(Math.abs(ray.t-a.P.distanceTo(a.S))<1e-8);
  const result=reprojectFacadeRay({...a,ray});assert.ok(result);assert.ok(result.q.distanceTo(a.P)<.15);
  for(const delta of [-1.25,1.25]){
   const moved=a.eye.clone().addScaledVector(a.f.U,delta),r=sourceRay(a.S,a.f.N,moved,a.f,a.O);assert.ok(r);
   const shift=reprojectFacadeRay({...a,ray:r});assert.ok(shift);assert.ok(shift.q.distanceTo(a.S.clone().addScaledVector(r.d,r.t))<.20);
  }
  assert.equal(sourceRay(a.S,a.f.N.clone().negate(),a.eye,a.f,a.O),null);
  assert.equal(sourceRay(a.S,a.f.N,a.S.clone().addScaledVector(a.f.N,-2),a.f,a.O),null);
  assert.equal(sourceRay(a.S,a.f.N.clone().addScaledVector(a.f.U,.2).normalize(),a.eye,a.f,a.O),null);
 });
 test(role+' no-data, missing target and depth discontinuities reject',()=>{
  const a=fixture(role),ray=sourceRay(a.S,a.f.N,a.eye,a.f,a.O);
  assert.equal(reprojectFacadeRay({...a,ray,depth:()=>1}),null);
  assert.equal(reprojectFacadeRay({...a,ray,depth:u=>a.depth(u,8)}),null);
  const good=reprojectFacadeRay({...a,ray});assert.ok(good);
  const x=good.uv.x+1/a.w,y=good.uv.y;
  assert.equal(reprojectFacadeRay({...a,ray,depth:u=>Math.abs(u.x-x)<.25/a.w&&Math.abs(u.y-y)<.25/a.h?1:a.depth(u)}),null);
 });
}
test('bounded source camera motion, orientation and auxiliary rejection',()=>{
 const a=fixture('peace'),cache={eye:a.eye,direction:a.c.getWorldDirection(new T.Vector3())};
 assert.ok(cameraWithinCapture(a.c,cache));a.c.position.addScaledVector(a.f.U,2.4);a.c.updateMatrixWorld(true);assert.ok(cameraWithinCapture(a.c,cache));
 a.c.position.addScaledVector(a.f.U,.2);a.c.updateMatrixWorld(true);assert.equal(cameraWithinCapture(a.c,cache),false);
 a.c.position.copy(cache.eye);a.c.rotateY(.4);a.c.updateMatrixWorld(true);assert.equal(cameraWithinCapture(a.c,cache),false);
});
function mockRenderer(){
 let target=null,viewport=new T.Vector4(0,0,800,600),scissor=viewport.clone(),stest=false,clear=new T.Color(.2,.3,.4),alpha=1;
 return {isWebGLRenderer:true,capabilities:{isWebGL2:true},extensions:{has:()=>true},xr:{enabled:true,isPresenting:false},shadowMap:{autoUpdate:true,needsUpdate:true},toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:.8,autoClear:false,
  getRenderTarget:()=>target,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,setRenderTarget:t=>target=t,
  getViewport:v=>v.copy(viewport),setViewport:v=>viewport.copy(v),getScissor:v=>v.copy(scissor),setScissor:v=>scissor.copy(v),getScissorTest:()=>stest,setScissorTest:v=>stest=v,
  getClearColor:v=>v.copy(clear),getClearAlpha:()=>alpha,setClearColor:(c,a)=>{clear.copy(c);alpha=a;},getContext:()=>({isContextLost:()=>false})
 };
}
test('exact native fixture ownership, source energy, explicit cached target and reversible mode',()=>{
 const renderer=mockRenderer(),original=[];scene.traverse(o=>{if(o.isMesh&&['peaceGlassHR2','palaceGlassV37'].includes(o.material?.userData?.heritageMaterial))original.push({o,m:o.material,g:o.geometry,hook:o.onBeforeRender});});
 let captures=0;const api=prepareStreetFacadePRF1({scene,renderer,heritage:group,worldEN,retail,captureRender(r,s,c,t){captures++;assert.ok(t.depthTexture);assert.ok(c.isPerspectiveCamera);assert.ok(original.some(a=>!a.o.visible));r.setRenderTarget(t);}});
 assert.deepEqual(api.audit().faces.peace.vertices,[3570,36]);assert.deepEqual(api.audit().faces.palace.vertices,[5664]);assert.throws(()=>api.setEnabled('peace',true));
 for(const role of ['peace','palace']){
  const a=fixture(role);assert.ok(api.capture(role,a.c).ok);assert.equal(renderer.getRenderTarget(),null);assert.equal(renderer.xr.enabled,true);assert.equal(renderer.toneMapping,T.ACESFilmicToneMapping);
  api.setEnabled(role,true);const b=original.find(x=>x.m.userData.heritageMaterial===({peace:'peaceGlassHR2',palace:'palaceGlassV37'})[role]),m=b.o.material;
  const shader={fragmentShader:'#include <opaque_fragment>',uniforms:{}};m.onBeforeCompile(shader);
  assert.match(shader.fragmentShader,/prfTry/);assert.match(shader.fragmentShader,role==='peace'?/hr2Reflection\*hr2F/:/p37Refl\*p37F/);
  api.beginPrimaryFrame(a.c);b.o.onBeforeRender(renderer,scene,a.c,b.g,m,null);assert.equal(shader.uniforms.prfValid.value,1);
  b.o.onBeforeRender(renderer,scene,a.mirror,b.g,m,null);assert.equal(shader.uniforms.prfValid.value,0);
  assert.equal(api.audit().faces[role].primaryPoseQualified,1);a.c.position.addScaledVector(a.f.U,3);a.c.updateMatrixWorld(true);b.o.onBeforeRender(renderer,scene,a.c,b.g,m,null);assert.equal(shader.uniforms.prfValid.value,0);
 }
 assert.equal(captures,2);api.setMode('day');assert.ok(original.every(a=>a.o.material===a.m&&a.o.geometry===a.g&&a.o.onBeforeRender===a.hook));assert.ok(!api.audit().faces.peace.cached);api.dispose();
});
