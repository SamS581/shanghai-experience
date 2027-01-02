import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {addNanjingReflectionV70} from './nanjing-reflection-v70.js';
function geo(values,index=null){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(values,3));g.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:values.length/3},(_,i)=>[i*.1,i*.2]).flat(),2));if(index)g.setIndex(index);g.computeVertexNormals();return g;}
function fixture(){
 const mat=new T.MeshStandardMaterial(),plane=geo([0,-.112,0,0,-.112,1,1,-.112,0,1,-.112,1],[0,1,2,2,1,3]),floor=new T.Mesh(plane,mat),nanjing={floor,rows:[{center:[5,0]}],allowed:(e,s)=>e>=-5&&e<=5&&s===0};
 const m=new T.ShaderMaterial({uniforms:{},vertexShader:'varying vec3 vWorld;void main(){vUv=vec4(0.);}',fragmentShader:'varying vec3 vWorld;void main(){gl_FragColor=vec4(r*color,a);}'}),mirror=new T.Mesh(geo([0,0,0,0,0,1,1,0,0],[0,1,2]),m);mirror.position.y=.018;
 const root=new T.Group(),mesh=new T.Mesh(geo([0,-.112,1,0,-.112,2,1,-.112,1,0,-.112,2,0,-.115,3,1,-.112,2]),mat);mesh.name='Visual continuation of native paver surface';root.add(mesh);const scene=new T.Scene();scene.add(root,floor,mirror);
 return {scene,nanjing,mirror,root,mesh,plane};
}
test('same existing reflector, exact native restoration, visibility gated, no floor mutation',()=>{
 const f=fixture(),base=f.mirror.geometry,src=f.plane.attributes.position.array.slice(),c=f.mesh.geometry.attributes.position.array.slice(),r=addNanjingReflectionV70(f.nanjing,f.mirror,{enabled:true});assert.equal(r.prepareContinuation(f.mesh).geometryAudit.acceptedTriangles,1);assert.equal(r.continuationAudit().geometryAudit.excludedTriangles,1);
 r.update(-1,0,'dusk');const native=f.mirror.geometry;assert.notEqual(native,base);assert.equal(r.audit().activeTriangleCount,2);const before=f.mirror.position.y;
 r.setContinuationEnabled(true);const extension=f.mirror.geometry;assert.notEqual(extension,native);assert.equal(r.audit().activeTriangleCount,3);assert.equal(f.mirror.position.y,before);assert.equal(r.audit().continuation.active,true);
 f.root.visible=false;r.update(-1,0,'dusk');assert.equal(f.mirror.geometry,native);assert.equal(r.continuationAudit().active,false);
 f.root.visible=true;r.update(-1,0,'dusk');assert.equal(f.mirror.geometry,extension);
 r.update(7,0,'dusk');assert.equal(f.mirror.geometry,base);assert.equal(f.mirror.position.y,.018);
 r.update(-1,0,'dusk');assert.equal(f.mirror.geometry,extension);r.setContinuationEnabled(false);assert.equal(f.mirror.geometry,native);
 assert.deepEqual(f.plane.attributes.position.array,src);assert.deepEqual(f.mesh.geometry.attributes.position.array,c);assert(r.continuationAudit().oneFramebuffer);
});
test('refuse wrong material, coordinate transform, or noncoplanar continuation without side effects',()=>{
 const f=fixture(),r=addNanjingReflectionV70(f.nanjing,f.mirror,{enabled:true});const orig=f.mesh.material;f.mesh.material=new T.MeshStandardMaterial();assert.throws(()=>r.prepareContinuation(f.mesh),/exact visual continuation/);f.mesh.material=orig;
 f.root.position.x=2;assert.throws(()=>r.prepareContinuation(f.mesh),/exact identity/);f.root.position.x=0;f.mesh.geometry=geo([0,-.2,1,0,-.2,2,1,-.2,1]);assert.throws(()=>r.prepareContinuation(f.mesh),/No eligible/);
 assert.equal(r.continuationAudit().prepared,false);
});
