import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {createExactBankPlantingChunks} from './tools/act34-bank-planting-chunks.js';
function fixture(){
 const g=new T.Group();g.name='Prior-bank planting appearance trial';
 for(const [n,per] of [[92,1],[644,7],[30912,336]]){
  const m=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial(),n);
  for(let i=0;i<n;i++){m.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.floor(i/per)*11,2,-20));if(per>1)m.setColorAt(i,new T.Color(i%2?0x8b9f4c:0x445824));}
  m.computeBoundingSphere();g.add(m);
 }return g;
}
test('all native matrix & color values are shared in exact contiguous tree rows; reversible',()=>{const g=fixture(),orig=[...g.children],p=createExactBankPlantingChunks(g,{treesPerChunk:12,enabled:true});assert.equal(p.audit().chunkCount,24);assert.equal(p.audit().sourceInstances,31648);assert.ok(orig.every(x=>!x.visible));let ix=0;for(const o of orig){let seen=0;for(let i=0;i<8;i++){const c=p.chunks[ix++];assert.equal(c.geometry,o.geometry);assert.equal(c.material,o.material);assert.deepEqual([...c.instanceMatrix.array],[...o.instanceMatrix.array.subarray(seen*16,(seen+c.count)*16)]);if(o.instanceColor)assert.deepEqual([...c.instanceColor.array],[...o.instanceColor.array.subarray(seen*3,(seen+c.count)*3)]);seen+=c.count;}assert.equal(seen,o.count);}
 p.setEnabled(false);assert.deepEqual(g.children,orig);assert.ok(orig.every(o=>o.visible));p.dispose();
});
test('independent actual frustum bounds cull some groups but never exclude an in-view source trunk',()=>{
 const g=fixture(),p=createExactBankPlantingChunks(g,{treesPerChunk:8,enabled:true});const camera=new T.PerspectiveCamera(50,1,.1,1000);camera.updateMatrixWorld(true);g.updateMatrixWorld(true);const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));const trunks=p.chunks.slice(0,12);assert.ok(trunks.some(c=>!f.intersectsObject(c)));assert.ok(f.intersectsObject(trunks[0]));p.dispose();
});
test('reject source mutation and invalid object contracts',()=>{const g=fixture(),p=createExactBankPlantingChunks(g);g.children[0].instanceMatrix.needsUpdate=true;assert.throws(()=>p.setEnabled(true),/source changed/);p.dispose();g.children[1].count=643;assert.throws(()=>createExactBankPlantingChunks(g),/source contract/);});
