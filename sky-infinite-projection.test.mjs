import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {infiniteSkyRay,attachInfiniteSky} from './sky-infinite-projection.js';
test('infinite projected direction matches native perspective ray with projection shifts and arbitrary camera position',()=>{
 const c=new T.PerspectiveCamera(51,640/410,.08,18000);c.position.set(-558,1.52,-1102);c.lookAt(-550,2,-1090);c.updateMatrixWorld(true);
 for(const shift of [false,true]){if(shift)c.setViewOffset(640,410,40,20,600,390);
  for(const x of [-.9,-.35,0,.4,.99])for(const y of [-.99,-.4,0,.6,.99]){
   const native=new T.Raycaster();native.setFromCamera(new T.Vector2(x,y),c);assert.ok(infiniteSkyRay(c,x,y).distanceTo(native.ray.direction)<1e-8);
  }
  const old=infiniteSkyRay(c,.4,.3);c.position.add(new T.Vector3(300,8,-200));c.updateMatrixWorld(true);assert.ok(old.distanceTo(infiniteSkyRay(c,.4,.3))<1e-12);
 }
});
test('triangle keeps original palette and supports active reflection camera projection and restores scope',()=>{
 const s=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({vertexShader:'old',fragmentShader:'varying vec3 v; void main(){gl_FragColor=vec4(normalize(v),1.);}',depthWrite:false,side:T.BackSide})),g=s.geometry,f=s.material.fragmentShader;
 const t=attachInfiniteSky(s);assert.equal(s.geometry.attributes.position.count,3);assert.equal(s.material.fragmentShader,f);assert.equal(s.material.depthTest,false);assert.equal(s.material.depthWrite,false);
 const c=new T.PerspectiveCamera(51,640/410,.08,18000);c.position.set(1,2,3);c.lookAt(3,4,0);c.updateMatrixWorld();s.onBeforeRender(null,null,c);assert.equal(t.audit().renderCalls,1);t.dispose();assert.equal(s.geometry,g);assert.equal(s.material.vertexShader,'old');assert.equal(s.material.side,T.BackSide);assert.equal(s.material.depthTest,true);
});
