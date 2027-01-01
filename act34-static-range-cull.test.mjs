import test from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';import {buildStaticRange,staticVisibleRange,installStaticRangeCull} from './tools/act34-static-range-cull.js';
function fixture(indexed=true){
 const p=[];for(const x of [-100,0,100])p.push(x-1,-1,-10,x+1,-1,-10,x,1,-10);
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3));
 if(indexed)g.setIndex([0,1,2,3,4,5,6,7,8]);const m=new T.Mesh(g,new T.MeshStandardMaterial()),root=new T.Group();root.add(m);root.updateMatrixWorld(true);
 const camera=new T.PerspectiveCamera(50,1,.1,1000);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return {g,m,root,camera};
}
const opts={blockTriangles:1,minTriangles:1};
for(const indexed of [true,false])test('conservative contiguous visible ranges retain exact order '+indexed,()=>{
 const {g,m,camera}=fixture(indexed),r=buildStaticRange(m,opts);assert.equal(r.bounds.length,3);assert.deepEqual(staticVisibleRange(r,camera),{start:3,count:3,intersections:1,fallback:false});
 camera.position.x=100;camera.updateMatrixWorld(true);assert.equal(staticVisibleRange(r,camera).start,6);
 camera.position.x=-100;camera.updateMatrixWorld(true);assert.equal(staticVisibleRange(r,camera).start,0);
 assert.equal(g.drawRange.count,Infinity);assert.equal(g.attributes.position,r.p);assert.equal(g.index,r.index);
});
test('restores original range in finally even when renderer throws; native geometry unchanged',()=>{
 const {g,m,root,camera}=fixture();const real=function(cam,s,geom){assert.equal(geom.drawRange.start,3);assert.equal(geom.drawRange.count,3);throw Error('draw failed')};
 const renderer={isWebGLRenderer:true,renderBufferDirect:real};const r=installStaticRangeCull(renderer,[root],{...opts,enabled:true});
 assert.throws(()=>renderer.renderBufferDirect(camera,null,g,m.material,m,null),/draw failed/);assert.deepEqual(g.drawRange,{start:0,count:Infinity});assert.equal(r.audit().skippedTriangles,2);r.dispose();assert.equal(renderer.renderBufferDirect,real);
});
test('mutated geometry version and unsafe material fail closed',()=>{
 const {m,camera,g}=fixture(),r=buildStaticRange(m,opts);g.attributes.position.needsUpdate=true;
 assert.equal(staticVisibleRange(r,camera).fallback,true);m.material.displacementMap=new T.Texture();assert.equal(buildStaticRange(m,opts),null);
});
test('out-of-frustum triangle block crossing a frustum plane is retained',()=>{
 const {m,camera,g}=fixture(false);let p=g.attributes.position;p.setXYZ(0,-100,-1,-10);p.setXYZ(1,100,-1,-10);p.setXYZ(2,0,1,-10);
 const r=buildStaticRange(m,opts),x=staticVisibleRange(r,camera);assert.equal(x.start,0);assert.equal(x.count,6);assert.equal(x.intersections,2);
});
