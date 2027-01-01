import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {partitionStaticMesh,addStaticContextChunks} from './static-context-chunks.js';
const bucket=()=>mergeGeometries([-150,0,150].map(x=>{const g=new T.BoxGeometry(20,40,20);g.translate(x,20,0);return g}),false);
const opts={cellM:96,minTriangles:1,minSpan:20};
for(const indexed of [true,false])test(`preserves every ${indexed?'indexed':'nonindexed'} triangle corner, native attribute and identity transform`,()=>{
 let g=bucket();if(!indexed)g=g.toNonIndexed();const mat=new T.MeshStandardMaterial();const mesh=new T.Mesh(g,mat);mesh.position.set(13,0,8);mesh.rotation.y=.06;mesh.castShadow=true;const parent=new T.Group();parent.add(mesh);parent.updateMatrixWorld(true);
 const p=partitionStaticMesh(mesh,opts);assert.ok(p.chunks.length>=3);assert.equal(p.audit.sourceTriangles,36);assert.ok(p.audit.exact);assert.equal(p.chunks.reduce((s,x)=>s+(x.geometry.index?.count??x.geometry.getAttribute('position').count)/3,0),36);
 for(const c of p.chunks){assert.equal(c.material,mat);assert.equal(c.castShadow,true);assert.ok(c.position.equals(mesh.position));assert.ok(c.quaternion.equals(mesh.quaternion));assert.ok(c.geometry.boundingSphere.radius>0);}
});
test('toggle preserves original meshes and reversible group ray intersections',()=>{
 const parent=new T.Group(),m=new T.Mesh(bucket(),new T.MeshStandardMaterial());parent.add(m);const other=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());parent.add(other);parent.updateMatrixWorld(true);
 const probe=new T.Raycaster(new T.Vector3(150,100,0),new T.Vector3(0,-1,0));const a=probe.intersectObject(parent,true)[0].point.toArray();const v=addStaticContextChunks([parent],{...opts,enabled:true});assert.ok(!parent.children.includes(m));assert.deepEqual(probe.intersectObject(parent,true)[0].point.toArray(),a);v.setEnabled(false);assert.equal(parent.children[0],m);assert.deepEqual(probe.intersectObject(parent,true)[0].point.toArray(),a);
});
test('skip blended and grouped materials',()=>{const m=new T.Mesh(bucket(),new T.MeshStandardMaterial({transparent:true}));assert.equal(partitionStaticMesh(m,opts),null);m.material.transparent=false;m.geometry.addGroup(0,3,0);assert.equal(partitionStaticMesh(m,opts),null);});

test('longitudinal plan conserves triangles and does not split X-only spans',()=>{const m=new T.Mesh(bucket(),new T.MeshStandardMaterial());m.position.z=48;m.updateMatrixWorld(true);assert.equal(partitionStaticMesh(m,{...opts,axis:"z"}),null);m.rotation.y=Math.PI/2;m.updateMatrixWorld(true);const p=partitionStaticMesh(m,{...opts,axis:"z"});assert.ok(p.chunks.length>=3);assert.equal(p.audit.sourceTriangles,36);});
