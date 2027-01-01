import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {auditResourceBudget} from './resource-budget-v31.js';
test('deduplicates native mesh geometry, texture, and instance buffers',()=>{
 const scene=new T.Scene(),g=new T.BoxGeometry(1,1,1),map=new T.DataTexture(new Uint8Array(16),2,2),m=new T.MeshStandardMaterial({map});map.generateMipmaps=false;
 const a=new T.Mesh(g,m),b=new T.Mesh(g,m);b.visible=false;scene.add(a,b);const inst=new T.InstancedMesh(g,m,2);scene.add(inst);
 const r=auditResourceBudget(scene,{info:{memory:{geometries:1,textures:1},render:{triangles:24,calls:2}}});
 assert.equal(r.meshObjects,3);assert.equal(r.visibleMeshObjects,2);assert.equal(r.uniqueGeometries,1);assert.equal(r.uniqueMaterials,1);assert.equal(r.uniqueReferencedTextures,1);assert.equal(r.estimatedReferencedTextureBytes,16);assert.equal(r.logicalTriangles,48);assert.equal(r.visibleLogicalTriangles,36);assert.equal(r.instancedBufferBytes,128);assert.equal(r.actualLastSubmitted.triangles,24);
});
