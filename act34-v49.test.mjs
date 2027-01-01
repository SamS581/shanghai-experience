import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installPavementClip} from './nanjing-reflection-clip-v49.js';
import {installLeafLOD} from './bank-leaf-lod-v49.js';
import {createExactBankPlantingChunks} from './tools/act34-bank-planting-chunks.js';
test('Clip offset removed only on shared mirror in Nanjing and restored after draw',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),target={},flag={value:0};
 const pin={getRenderTarget:()=>target,material:{uniforms:{n35On:flag}}};
 const hook=installPavementClip(scene,pin);
 const original=camera.projectionMatrix.clone(),inverse=camera.projectionMatrixInverse.clone();
 for(const [enabled,on,t] of [[false,1,target],[true,0,target],[true,1,{}],[true,1,target]]){
  hook.setEnabled(enabled);flag.value=on;
  scene.onBeforeRender(null,scene,camera,t);
  assert.equal(camera.projectionMatrix.elements[10],original.elements[10]+(enabled&&on&&t===target?.0016:0));
  scene.onAfterRender(null,scene,camera);
  assert.ok(original.equals(camera.projectionMatrix)&&inverse.equals(camera.projectionMatrixInverse));
 }
 assert.equal(hook.audit().passes,1);hook.dispose();
});
test('Subpixel detail only, fallback for near, large target, crown and changed transforms',()=>{
 const g=new T.Group();g.name='Prior-bank planting appearance trial';
 const mat=new T.MeshStandardMaterial(),shape=new T.IcosahedronGeometry(1,0);
 for(const count of [92,644,30912])g.add(new T.InstancedMesh(count===30912?shape:new T.BoxGeometry(),mat,count));
 createExactBankPlantingChunks(g,{enabled:true});
 const target={width:512,height:512},renderer={getRenderTarget:()=>target,renderBufferDirect:()=>true};
 const cam=new T.PerspectiveCamera(60,1,.1,5000),leaf=g.children.at(-1),crown=g.children[12];
 const submit=o=>renderer.renderBufferDirect(cam,null,o.geometry,o.material,o,null);
 const lod=installLeafLOD(renderer,g);
 cam.position.z=1000;cam.updateMatrixWorld();assert.ok(submit(leaf));
 lod.setEnabled(true);assert.equal(submit(leaf),undefined);assert.ok(submit(crown));
 target.width=2048;assert.ok(submit(leaf));
 target.width=512;cam.position.z=20;cam.updateMatrixWorld();assert.ok(submit(leaf));
 cam.position.z=1000;cam.updateMatrixWorld();leaf.instanceMatrix.needsUpdate=true;assert.ok(submit(leaf));
 assert.equal(lod.audit().skipped,1);lod.dispose();assert.ok(submit(leaf));
});
