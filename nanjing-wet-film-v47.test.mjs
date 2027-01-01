import {test} from 'node:test';import assert from 'node:assert/strict';
import * as T from 'three';import {addNanjingPavingV35} from './nanjing-paving-v35.js';import {addNanjingReflectionV35} from './nanjing-reflection-v35.js';import {waterFresnel,wetLayers,patchWetFilm47} from './nanjing-wet-film-v47.js';
test('water dielectric exact normal and grazing endpoints; physical bounds and monotonicity',()=>{
 assert(Math.abs(waterFresnel(1)-((1.333-1)/(1.333+1))**2)<1e-12);
 assert.equal(waterFresnel(0),1);
 let last=1;for(let i=0;i<=1000;i++){const f=waterFresnel(i/1000);assert(f<=last+1e-12&&f>=0&&f<=1);last=f;}
 for(let i=0;i<=100;i++)for(let j=0;j<=100;j++){const m=j/100,l=wetLayers(i/100,m);for(const x of Object.values(l))assert(x>=0&&x<=m+1e-12);assert(l.pool<=l.coverage+1e-12);}
 assert.deepEqual(wetLayers(.9,0),{pore:0,coverage:0,pool:0});assert(wetLayers(.9,.72).coverage*waterFresnel(.1)>.35);
});
test('actual V35 shader chunks patched exactly, reversible uniform and unchanged source geometry/material/reflector target',()=>{
 const prev=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();
 try{
  const floor=new T.Mesh(new T.PlaneGeometry(4,4,2,2),new T.MeshBasicMaterial());floor.geometry.rotateX(-Math.PI/2);floor.geometry.translate(0,-.112,0);
  const geom=floor.geometry;const mirror=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:'varying vec3 vWorld;void main(){vUv=vec4(0.);}',fragmentShader:'varying vec3 vWorld;void main(){gl_FragColor=vec4(r*color,a);}'}));mirror.rotation.x=-Math.PI/2;mirror.position.y=.018;
  const nanjing={floor,rows:[{center:[0,0]}],allowed:(e,s)=>e<0&&Math.abs(s)<5};const pave=addNanjingPavingV35(nanjing,{enabled:true});const refl=addNanjingReflectionV35(nanjing,mirror,{enabled:true});
  const m=floor.material,r=mirror.material;const api=patchWetFilm47(floor,mirror);
  const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
  m.onBeforeCompile(sh,null);assert(sh.fragmentShader.includes('wet47Pore'));assert(sh.fragmentShader.includes('normal=normalize(normal-tbn[0]'));assert(r.fragmentShader.includes('c47*Fresnel47'));assert(r.fragmentShader.includes('else{gl_FragColor=vec4(r35*vec3(.97),a35);}'));
  assert.equal(sh.uniforms.wet47On,r.uniforms.wet47On);assert.equal(sh.uniforms.wet47On.value,0);
  api.setEnabled(true);assert.equal(sh.uniforms.wet47On.value,1);refl.update(-10,0,'dusk');assert(refl.audit().inside);assert(api.audit().nativeGeometryUnchanged);
  api.setEnabled(false);assert.equal(sh.uniforms.wet47On.value,0);refl.update(1,0,'day');assert(!refl.audit().inside);
  assert.equal(floor.geometry,geom);assert.equal(floor.material,m);assert.equal(mirror.material,r);assert(refl.audit().sharedReflector);assert(pave.audit().geometryUnchanged);
  assert.throws(()=>patchWetFilm47(floor,mirror),/Expected exact/);
 }finally{T.TextureLoader.prototype.load=prev;}
});
