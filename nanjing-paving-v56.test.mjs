import assert from 'node:assert/strict';import {test} from 'node:test';import crypto from 'node:crypto';import * as T from 'three';
import {addNanjingApproachV40} from './nanjing-approach-v40.js';
import {makeModules,addNanjingPavingV35} from './nanjing-paving-v35.js';
import {addNanjingReflectionV35} from './nanjing-reflection-v35.js';
import {makeFinishModules,lookupFinish56,moduleIndex56,grooveCenters56,patchNanjingFinish56,CELL_M,MODULE_M,NOMINAL_FORMATS,GROOVE_WIDTH_M} from './nanjing-paving-v56.js';
const hash=a=>crypto.createHash('sha256').update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
test('eight distinct nominal source modules, transversely oriented and exact shared LUT coverage',()=>{
 const m=makeFinishModules(),again=makeFinishModules();assert.equal(hash(m.data),hash(again.data));assert.equal(m.records.length,8);assert.equal(new Set(m.records.map(JSON.stringify)).size,8);
 for(let k=0;k<8;k++){const cells=new Uint8Array(144);let finish=0;
  for(const [x,y,w,h,f] of m.records[k]){assert(NOMINAL_FORMATS.some(([a,b])=>a===w&&b===h));assert([0,1].includes(f));finish+=w*h*f;
   for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    assert.equal(cells[j*12+i]++,0);
    const q=(j*m.width+k*12+i)*4;assert.deepEqual([...m.data.subarray(q,q+4)],[x,y,w,h+8*f]);
   }
  }
  assert(cells.every(v=>v===1));assert(finish>0&&finish/144<=.181);
 }
 assert.equal(CELL_M*4,.6);assert(Math.abs(CELL_M*3-.45)<1e-12);assert.equal(CELL_M*2,.3);assert.equal(MODULE_M,1.8);
});
test('CPU exact world-UV lookup, zone stability and only five physical grooves on honed inserts',()=>{
 const m=makeFinishModules();let rough=0,honed=0;
 for(let bx=-8;bx<8;bx++)for(let by=0;by<12;by++)for(let x=0;x<12;x++)for(let y=0;y<12;y++){
  const u=(bx*12+x+.5)*CELL_M,v=(by*12+y+.5)*CELL_M,t=lookupFinish56(m,u,v);
  assert.equal(t.module,moduleIndex56(u,v));assert(t.within.every((q,i)=>q>=-.000001&&q<=t.extent[i]+.000001));
  const grooves=grooveCenters56(t.extent[1],t.finish);if(t.finish){honed++;assert.equal(grooves.length,5);assert(grooves.every((g,i)=>g>GROOVE_WIDTH_M&&g<t.extent[1]-GROOVE_WIDTH_M&&(i===0||g-grooves[i-1]>GROOVE_WIDTH_M)));}
  else{rough++;assert.equal(grooves.length,0);}
 }
 assert(honed>0&&rough>honed);
});
test('real V40 native geometry/UV and V35 reflector preserved; exact source callback and receiver restored',()=>{
 const prev=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const scene=new T.Scene(),ground=new T.Group();scene.add(ground);
  const a=addNanjingApproachV40(scene,ground,()=>-.13),geom=a.floor.geometry,positions=hash(geom.attributes.position.array),uv=hash(geom.attributes.uv.array),ix=hash(geom.index.array);
  assert.equal(geom.index.count/3,5760);
  // 161 ×19 vertices; world transverse distance = delta(U)×2.8m.
  for(let row=0;row<161;row++){const i=row*19,p=geom.attributes.position,u=geom.attributes.uv;
   const d=Math.hypot(p.getX(i+1)-p.getX(i),p.getZ(i+1)-p.getZ(i));assert(Math.abs(d-(u.getX(i+1)-u.getX(i))*2.8)<.001);assert(Math.abs(p.getY(i)+.112)<1e-6);
  }
  const mirrorBase=new T.PlaneGeometry(2,2),mirror=new T.Mesh(mirrorBase,new T.ShaderMaterial({vertexShader:'varying vec3 vWorld;void main(){vUv=vec4(0.);}',fragmentShader:'varying vec3 vWorld;void main(){gl_FragColor=vec4(r*color,a);}'}));mirror.rotation.x=-Math.PI/2;mirror.position.y=.018;
  const pave=addNanjingPavingV35(a,{enabled:true});const refl=addNanjingReflectionV35(a,mirror,{enabled:true});
  const m=a.floor.material,rm=mirror.material,old={compile:m.onBeforeCompile,key:m.customProgramCacheKey,fragment:rm.fragmentShader,color:m.color.clone(),normal:m.normalScale.clone()};
  const oldShader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(oldShader,null);
  const api=patchNanjingFinish56(a.floor,mirror);assert(api.audit().baselineRestored);assert.strictEqual(m.onBeforeCompile,old.compile);assert.equal(rm.fragmentShader,old.fragment);
  api.setEnabled(true);const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(sh,null);
  assert(sh.fragmentShader.includes('Finish56 tile56=finish56At(n33Meters)'));assert(rm.fragmentShader.includes('Finish56 tile56=finish56At(n35Meters)'));
  assert(sh.fragmentShader.includes('float grooveSlope56'));assert(!sh.fragmentShader.includes('n33Film'));assert(!sh.fragmentShader.includes('n33Seam'));
  assert.strictEqual(sh.uniforms.finish56Tiles,rm.uniforms.finish56Tiles);assert(api.audit().sharedFinishTexture);
  const mid=a.path[Math.floor(a.path.length/2)];refl.update(mid.e,mid.s,'dusk');assert(refl.audit().inside);assert.equal(hash(mirror.geometry.attributes.uv.array),uv);
  assert.equal(pave.audit().geometryUnchanged,true);assert.equal(api.audit().geometryUnchanged,true);
  assert.equal(hash(geom.attributes.position.array),positions);assert.equal(hash(geom.attributes.uv.array),uv);assert.equal(hash(geom.index.array),ix);
  api.setEnabled(false);assert(api.audit().baselineRestored);assert.strictEqual(a.floor.material,m);assert.strictEqual(mirror.material,rm);assert.equal(rm.fragmentShader,old.fragment);assert(!('finish56Tiles' in rm.uniforms));
  const restored={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(restored,null);
  assert.equal(restored.fragmentShader,oldShader.fragmentShader);assert.equal(restored.vertexShader,oldShader.vertexShader);assert.equal(m.customProgramCacheKey(),old.key.call(m));api.dispose();
 }finally{T.TextureLoader.prototype.load=prev;}
});

test('actual V53 native eye-height camera projection proves micro joints subpixel while finish tiles remain resolved',()=>{
 const W=640,H=410,camera=new T.PerspectiveCamera(51,W/H,.1,6500);camera.position.set(130.61234430444492,1.5380000039935093,-324.55379429515926);
 const az=80*Math.PI/180,el=4*Math.PI/180;
 camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));camera.updateMatrixWorld();
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),.1119999960064888);
 function hit(x,y){ray.setFromCamera(new T.Vector2(2*(x+.5)/W-1,1-2*(y+.5)/H),camera);return ray.ray.intersectPlane(plane,new T.Vector3());}
 const rows=[];
 for(const y of [265,280,300,330,360,400]){const p=hit(320,y),dx=p.distanceTo(hit(321,y)),dy=p.distanceTo(hit(320,y+1));rows.push({y,eyeDistanceM:p.distanceTo(camera.position),mmPerPixelX:dx*1000,mmPerPixelY:dy*1000,seamPixels:[.005/dx,.005/dy],tile600Pixels:[.6/dx,.6/dy]});assert(.005/dx<.51&&.005/dy<.2);}
 assert(rows.at(-1).tile600Pixels[0]>59&&rows.at(-1).tile600Pixels[1]>23);
 console.log('Exact V53 eye probe',JSON.stringify(rows));
});
