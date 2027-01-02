import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {createHash} from 'node:crypto';
import {clipReceiverSampleBounds,reflectionSampleMargin,expandSampleBounds,croppedCullCamera,installReflectionFootprintCull} from './reflection-footprint-v1.js';
import {makeExactReflectionReceivers} from './pin_reflection_shaders_v1.mjs';
import pins from './reflection-shader-pins-v1.json' with {type:'json'};
const hash=async s=>createHash('sha256').update(s).digest('hex');
const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function cam(pos=[0,0,0],target=[0,0,-1]){const c=new T.PerspectiveCamera(60,1.5,.1,1000);c.position.set(...pos);c.lookAt(...target);c.updateMatrixWorld(true);return c}
function planeAt(x,y,z){const o=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial());o.position.set(x,y,z);o.updateMatrixWorld(true);return o}
test('exact homogeneous receiver clipping and transformed local/world UV mapping',()=>{
 const c=cam(),p=planeAt(0,0,-5),sm=bias.clone().multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 const a=clipReceiverSampleBounds(p,c,sm,{space:'world'}),b=clipReceiverSampleBounds(p,c,sm.clone().multiply(p.matrixWorld),{space:'local'});
 assert.ok(a.valid&&b.valid&&!a.empty);assert.equal(a.clippedTriangles,2);for(let i=0;i<4;i++)assert.ok(Math.abs(a.uv[i]-b.uv[i])<1e-12);assert.ok(a.uv[0]<.5&&a.uv[2]>.5&&a.minDistance<=5);
 const hidden=planeAt(0,0,5),h=clipReceiverSampleBounds(hidden,c,sm,{space:'world'});assert.ok(h.valid&&h.empty);assert.equal(h.clippedTriangles,0);
});
test('clipped receiver projective extrema conservatively contain dense visible barycentric samples',()=>{
 const c=cam(),p=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial());p.geometry.setAttribute('position',new T.Float32BufferAttribute([-10,-3,-.03,8,-2,-12,1,7,-4,-1,-1,-2,9,10,-10,-6,9,-3],3));p.updateMatrixWorld(true);
 // Different but still positive projective sample W on the clipped visible polygon.
 const sm=bias.clone().multiply(c.projectionMatrix).multiply(c.matrixWorldInverse),r=clipReceiverSampleBounds(p,c,sm,{space:'world'});assert.ok(r.valid&&!r.empty);
 const a=p.geometry.attributes.position,world=new T.Vector3(),clip=new T.Vector4(),q=new T.Vector4(),proj=c.projectionMatrix.clone().multiply(c.matrixWorldInverse);let visible=0;
 for(let tri=0;tri<2;tri++)for(let i=0;i<=100;i++)for(let j=0;j<=100-i;j++){
  const u=i/100,v=j/100,w=1-u-v,A=new T.Vector3().fromBufferAttribute(a,tri*3),B=new T.Vector3().fromBufferAttribute(a,tri*3+1),C=new T.Vector3().fromBufferAttribute(a,tri*3+2);world.copy(A).multiplyScalar(u).addScaledVector(B,v).addScaledVector(C,w);
  clip.set(world.x,world.y,world.z,1).applyMatrix4(proj);if(clip.w<=0||Math.max(Math.abs(clip.x),Math.abs(clip.y),Math.abs(clip.z))>clip.w)continue;
  q.set(world.x,world.y,world.z,1).applyMatrix4(sm);const x=q.x/q.w,y=q.y/q.w;visible++;assert.ok(x>=r.uv[0]-1e-8&&x<=r.uv[2]+1e-8&&y>=r.uv[1]-1e-8&&y<=r.uv[3]+1e-8);assert.ok(world.distanceTo(c.position)>=r.minDistance-1e-8);
 }
 assert.ok(visible>1000);
 // Fail closed on nonpositive sample W, camera scales, bad attributes.
 const bad=sm.clone();bad.elements[3]=0;bad.elements[7]=0;bad.elements[11]=0;bad.elements[15]=-1;
 assert.equal(clipReceiverSampleBounds(p,c,bad,{space:'world'}).valid,false);c.scale.set(2,1,1);c.updateMatrixWorld(true);assert.equal(clipReceiverSampleBounds(p,c,sm,{space:'world'}).valid,false);
});
test('all pinned sample offsets fit proven bound, plus bilinear support and edge clamp',()=>{
 const minDistance=12,scale=1.05,m=reflectionSampleMargin('waterV44',minDistance,scale);assert.ok(m);
 let n=0;for(let i=0;i<100;i++){const inv=i/100/minDistance;for(const tilt of [-1,.3,1])for(const phase of [0,1])for(const rough of [0,.5,1])for(const unresolved of [0,.4])for(const far of [0,1]){
  const bx=-tilt*(.024+.36*inv)*(phase?1.38:1.05)*scale,by=-tilt*(.024+.36*inv)*(phase?1.38:1.47)*scale;
  const lx=.0038*(.8+.65*rough),ly=.017*(.8+.65*rough);
  const ax=-tilt*(.029+Math.min(inv,.08)*.27)*.88*scale,ay=-tilt*(.029+Math.min(inv,.08)*.27)*1.44*scale;
  const alx=.002+unresolved*.009+far*.001,aly=.01+unresolved*.058+far*.006;
  assert.ok(Math.max(Math.abs(bx)+lx,Math.abs(bx)+.0012,Math.abs(ax)+alx)<=m.x);assert.ok(Math.max(Math.abs(by)+ly,Math.abs(by)+.024,Math.abs(ay)+aly*2)<=m.y);n++;
 }}
 assert.ok(n>1000);const wet=reflectionSampleMargin('wetV35',0);assert.ok(wet.x>=.0045+.0065&&wet.y>=.0055+.004);
 assert.equal(reflectionSampleMargin('waterV44',0,1),null);assert.equal(reflectionSampleMargin('waterV44',12,5),null);assert.equal(reflectionSampleMargin('unknown',12,1),null);
 const edge=expandSampleBounds([-2,-2,-1,-1],wet,512,384);assert.ok(edge[0]===0&&edge[1]===0&&edge[2]>0&&edge[3]>0);
 const uv=expandSampleBounds([.2,.3,.4,.5],wet,512,384);assert.ok(uv[0]<.2-wet.x-1/512&&uv[3]>.5+wet.y+1/384);
});
test('cropped camera is pure CPU proxy: reflection raster camera matrices unchanged',()=>{
 const c=cam(),before=c.projectionMatrix.clone(),uv=[.2,.3,.7,.8],crop=croppedCullCamera(c,uv);assert.ok(crop&&c.projectionMatrix.equals(before));const p=new T.Vector4(.1,.2,-.3,1),raw=p.clone().applyMatrix4(c.projectionMatrix),mapped=p.clone().applyMatrix4(crop.projectionMatrix);const u=(raw.x/raw.w+1)/2,v=(raw.y/raw.w+1)/2;assert.ok(Math.abs(mapped.x/mapped.w-(2*(u-uv[0])/(uv[2]-uv[0])-1))<1e-10);assert.ok(Math.abs(mapped.y/mapped.w-(2*(v-uv[1])/(uv[3]-uv[1])-1))<1e-10);
});
function mockRenderer(){
 const calls=[],renders=[];let current=null;const r={isWebGLRenderer:true,autoClear:true,xr:{enabled:false},shadowMap:{autoUpdate:true},state:{buffers:{depth:{setMask(){}}},viewport(){}},getRenderTarget(){return current},setRenderTarget(t){current=t},clear(){},renderBufferDirect(c,s,g,m,o){calls.push({name:o.name,range:[g.drawRange.start,g.drawRange.count]})},render(s,c){renders.push(c);s.traverseVisible(o=>{if(o.isMesh&&!o.isWater&&!o.isReflector)r.renderBufferDirect(c,s,o.geometry,o.material,o,undefined)})}};
 return {r,calls,renders};
}
async function fixture(profile='waterV44'){
 const a=await makeExactReflectionReceivers(),scene=new T.Scene(),receiver=profile==='waterV44'?a.water:a.mirror;
 // Own-source shader is exact; use tiny receiver geometry to prove actual Water/Reflector callback
 // and footprint math in a native scene without GPU or fabricated full city coverage.
 receiver.geometry=new T.PlaneGeometry(2,2);receiver.position.set(0,0,0);receiver.rotation.set(-Math.PI/2,0,0);receiver.name=profile;scene.add(receiver);
 const inside=new T.Mesh(new T.BoxGeometry(.4,.4,.4),new T.MeshStandardMaterial());inside.position.set(0,1,-1);inside.name='central object';
 const outside=new T.Mesh(new T.BoxGeometry(.2,.2,.2),new T.MeshStandardMaterial());outside.position.set(4.5,1,-1);outside.name='outer object';
 const custom=new T.Mesh(new T.BoxGeometry(.2,.2,.2),new T.MeshStandardMaterial());custom.position.set(10,1,-1);custom.material.onBeforeCompile=()=>{};custom.name='custom unknown vertex hook';
 for(const o of [inside,outside,custom])o.geometry.clearGroups();scene.add(inside,outside,custom);scene.updateMatrixWorld(true);const c=cam([0,3,7],[0,0,0]);return {scene,receiver,c,inside,outside,custom,profile,...mockRenderer()};
}
test('exact source shader fingerprints regenerated from V44 current Water/F09/F10 and wet V35',async()=>{const {pins:actual}=await makeExactReflectionReceivers();assert.deepEqual(actual,pins);});
for(const profile of ['waterV44','wetV35'])test('actual native '+profile+' callback: bounded sample footprint, culls only safe draw, keeps raster camera and source geometry',async()=>{
 const q=await fixture(profile),{receiver,scene,c,r,calls,renders}=q,oldRender=r.render,oldDraw=r.renderBufferDirect,oldGeometry=q.outside.geometry;
 const install=await installReflectionFootprintCull(r,scene,c,[{receiver,profile}],{enabled:true,hash});
 receiver.onBeforeRender(r,scene,c);const a=install.audit();console.log(JSON.stringify({profile,native:a,calls,renders:renders.length}));
 assert.equal(a.shaderPins.length,1);assert.equal(a.passes.length,1);assert.ok(a.passes[0].sampledArea<1);assert.ok(a.skippedCalls>=1);assert.ok(!calls.find(x=>x.name==='outer object'));assert.ok(calls.find(x=>x.name==='central object'));assert.ok(calls.find(x=>x.name==='custom unknown vertex hook'));
 assert.equal(r.render,oldRender);assert.equal(r.renderBufferDirect,oldDraw);assert.equal(receiver.visible,true);assert.equal(r.getRenderTarget(),null);assert.equal(q.outside.geometry,oldGeometry);assert.equal(oldGeometry.drawRange.count,Infinity);assert.equal(renders.length,1);const actualFrustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(renders[0].projectionMatrix,renders[0].matrixWorldInverse));assert.ok(actualFrustum.intersectsObject(q.outside),'outer source is within entire native reflection frustum, not already culled');
 install.dispose();assert.equal(receiver.visible,true);
});
test('empty actual receiver skips only unused target; shared consumer and invalid sampler fail closed',async()=>{
 const q=await fixture('waterV44'),{receiver,scene,c,r,renders}=q;c.lookAt(0,5,20);c.updateMatrixWorld(true);
 const install=await installReflectionFootprintCull(r,scene,c,[{receiver,profile:q.profile}],{enabled:true,hash});
 receiver.onBeforeRender(r,scene,c);assert.equal(install.audit().skippedPasses,1);assert.equal(renders.length,0);assert.equal(receiver.visible,true);assert.equal(r.getRenderTarget(),null);
 const consumer=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({map:receiver.material.uniforms.mirrorSampler.value}));scene.add(consumer);scene.updateMatrixWorld(true);install.reset();receiver.onBeforeRender(r,scene,c);assert.equal(install.audit().skippedPasses,0);assert.equal(renders.length,1);assert.ok(install.audit().fallbacks['target/filter/other consumer']);
 scene.remove(consumer);receiver.material.uniforms.mirrorSampler.value.wrapS=T.RepeatWrapping;install.reset();receiver.onBeforeRender(r,scene,c);assert.equal(renders.length,2);assert.ok(install.audit().fallbacks['target/filter/other consumer']);install.dispose();
});
test('unknown modified reflection shader cannot install; draw exceptions restore wrappers and geometry ranges',async()=>{
 const q=await fixture('waterV44');q.receiver.material.fragmentShader+='\n';let h=await installReflectionFootprintCull(q.r,q.scene,q.c,[{receiver:q.receiver,profile:q.profile}],{enabled:true,hash});assert.equal(h.audit().shaderPins.length,0);assert.ok(h.audit().fallbacks['shader pin mismatch']);h.dispose();
 const t=await fixture('wetV35'),originalRender=t.r.render,originalDraw=t.r.renderBufferDirect;t.r.renderBufferDirect=function(){throw Error('test draw failure')};const throwDraw=t.r.renderBufferDirect;
 h=await installReflectionFootprintCull(t.r,t.scene,t.c,[{receiver:t.receiver,profile:t.profile}],{enabled:true,hash});assert.throws(()=>t.receiver.onBeforeRender(t.r,t.scene,t.c),/test draw failure/);assert.equal(t.r.render,originalRender);assert.equal(t.r.renderBufferDirect,throwDraw);h.dispose();t.r.renderBufferDirect=originalDraw;
});


test('reflection subfrustum trims only contiguous original ordered source blocks and restores drawRange',async()=>{
 const q=await fixture('wetV35'),{scene,receiver,c,r,calls}=q,positions=[];
 for(let i=0;i<12288;i++){const x=i<4096||i>=8192?4.5:0;positions.push(x-.02,1,-1,x+.02,1,-1,x,1.02,-1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshStandardMaterial());mesh.name='ordered block source';scene.add(mesh);scene.updateMatrixWorld(true);
 const h=await installReflectionFootprintCull(r,scene,c,[{receiver,profile:q.profile}],{enabled:true,hash,rangeRoots:[mesh],blockTriangles:1024});
 receiver.onBeforeRender(r,scene,c);const a=h.audit(),draw=calls.find(x=>x.name===mesh.name);assert.equal(a.rangeSourceMeshes,1);assert.ok(a.trimmedTriangles>=8192);assert.deepEqual(draw.range,[4096*3,4096*3]);assert.equal(g.drawRange.start,0);assert.equal(g.drawRange.count,Infinity);h.dispose();
});
