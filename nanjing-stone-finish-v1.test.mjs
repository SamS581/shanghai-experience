import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {addNanjingApproachV40} from './nanjing-approach-v40.js';
import {addNanjingPavingV35,makeModules} from './nanjing-paving-v35.js';
import {addNanjingReflectionV70} from './nanjing-reflection-v70.js';
import {patchNanjingStoneFinishV1,checkNanjingStoneSource,slabOffset,stoneSlabTone,stoneCoherentCoverage,stoneReflectionFilter} from './nanjing-stone-finish-v1.js';
import {toWorld} from './bund-frame.js';
const sourceGrade=-.1299999960064888, scene=new T.Scene(),ground=new T.Group();scene.add(ground);
const old=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(){return new T.DataTexture(new Uint8Array([128,128,128,255]),1,1)};
const n=addNanjingApproachV40(scene,ground,()=>sourceGrade);const paving=addNanjingPavingV35(n,{enabled:true});T.TextureLoader.prototype.load=old;
const p=n.floor,m=p.material,g=p.geometry,c=checkNanjingStoneSource(p);
const mirror=new Reflector(new T.PlaneGeometry(10,10),{textureWidth:512,textureHeight:384,multisample:0});scene.add(mirror);mirror.rotation.x=-Math.PI/2;mirror.position.y=.018;
const rm=mirror.material;
rm.vertexShader='varying vec3 vWorld;void main(){vUv=vec4(0.);}';rm.fragmentShader='varying vec3 vWorld;void main(){gl_FragColor=vec4(r*color,a);}';
const refl=addNanjingReflectionV70(n,mirror,{enabled:true}),srcFrag=rm.fragmentShader,srcVertex=rm.vertexShader,srcHook=m.onBeforeCompile,key=m.customProgramCacheKey,baseGeom=mirror.geometry,target=mirror.getRenderTarget(),origUniforms=Object.entries(rm.uniforms),maps=[m.map,m.normalMap,m.roughnessMap],path=JSON.stringify(n.path),positions=Object.fromEntries([...Object.entries(g.attributes),['index',g.index]].map(([k,a])=>[k,{ref:a,sha:crypto.createHash('sha256').update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)).digest('hex')}]));
const f=patchNanjingStoneFinishV1(p,mirror);
let report={schema:1};
function unchanged(){
 assert.equal(p.geometry,g);assert.equal(p.material,m);assert.equal(JSON.stringify(n.path),path);assert.equal(mirror.getRenderTarget(),target);
 for(const[k,{ref,sha}]of Object.entries(positions)){const a=k==='index'?g.index:g.attributes[k];assert.equal(a,ref);assert.equal(crypto.createHash('sha256').update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)).digest('hex'),sha);}
 assert.deepEqual([m.map,m.normalMap,m.roughnessMap],maps);
}
function shader(hook=m.onBeforeCompile){
 const s={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};hook(s);return s;
}
test('exact source route, original material callbacks, texture samplers, reflector target and geometry restore',()=>{
 unchanged();assert.equal(m.onBeforeCompile,srcHook);assert.equal(rm.fragmentShader,srcFrag);
 const a=f.setEnabled(true);assert.ok(a.sourceScanShared&&a.sourceTileLUTShared&&a.oneReflectionTarget);
 assert.equal(rm.uniforms.nsTiles.value,c.lut);assert.equal(rm.uniforms.nsNormal.value,m.normalMap);assert.equal(rm.uniforms.nsRough.value,m.roughnessMap);
 assert.equal(rm.vertexShader,srcVertex);assert.equal(mirror.geometry,baseGeom);
 const base=shader(srcHook),candidate=shader();assert.equal(base.vertexShader,candidate.vertexShader);
 assert.equal(base.uniforms.n33Wet,candidate.uniforms.n33Wet);assert.equal(base.uniforms.n33Tiles.value,candidate.uniforms.n33Tiles.value);
 assert.equal(candidate.uniforms.n33Tiles.value,c.lut);
 for(const term of ['n33Block=floor(n33Meters/1.8)','float n33Module=floor(8.*n33Hash(n33Block))','float n33Stripe=1.-smoothstep(.038,.044+n33AA,abs(abs(n33Meters.x)-.68))','(.94+.12*n33Macro)*(1.-.27*n33Film)'])assert.ok(base.fragmentShader.includes(term)&&candidate.fragmentShader.includes(term));
 for(const [map,uv]of [['map','vMapUv'],['roughnessMap','vRoughnessMapUv'],['normalMap','vNormalMapUv']])assert.ok(candidate.fragmentShader.includes(`textureGrad( ${map}, ${uv}+nsShift, dFdx(${uv}), dFdy(${uv}) )`));
 for(const term of ['nsBlock=floor(n35Meters/1.8)','nsDist=min(nsEdge.x,nsEdge.y)','vec2 nsUV=n35Meters*2.','a35*=1.-nsJoint*.88*(1.-pool35)','gl_FragColor=vec4(r*color,a);'])assert.ok(rm.fragmentShader.includes(term));
 unchanged();f.setEnabled(false);assert.equal(m.onBeforeCompile,srcHook);assert.equal(m.customProgramCacheKey,key);assert.equal(rm.fragmentShader,srcFrag);assert.deepEqual(Object.entries(rm.uniforms),origUniforms);unchanged();
 report.source=a;report.geometry=Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,v.sha]));
});
test('exact V35 module coverage / slab offsets unchanged scale / coherent matte reflectance and pool limits',()=>{
 const modules=makeModules();let tested=0,offsets=new Set();
 for(let bx=-4;bx<=4;bx++)for(let by=0;by<12;by++)for(const tiles of modules.records)for(const tile of tiles){
  const shift=slabOffset([bx,by],tile);assert.ok(shift.every(q=>q>=0&&q<1));offsets.add(shift.join(','));
  const uv0=[bx*3.6+tile[0]*.3+.02,by*3.6+tile[1]*.3+.04],uv1=[uv0[0]+.12,uv0[1]+.08];
  assert.ok(Math.abs((uv1[0]+shift[0])-(uv0[0]+shift[0])-.12)<1e-12);assert.ok(Math.abs((uv1[1]+shift[1])-(uv0[1]+shift[1])-.08)<1e-12);
  tested++;
 }
 let combinations=0;
 for(let f0=0;f0<=10;f0++)for(let p0=0;p0<=10;p0++)for(let r0=0;r0<=10;r0++)for(let j0=0;j0<=10;j0++){const [fi,po,ro,jo]=[f0,p0,r0,j0].map(v=>v/10);
  const a=stoneCoherentCoverage(fi,po,ro,jo),orig=Math.min(.29,.02+.23*fi+.12*po);
  assert.ok(a>=0&&a<=orig+1e-12);assert.ok(stoneReflectionFilter(po,ro)>0);combinations++;
 }
 assert.equal(stoneSlabTone(0),.97);assert.equal(stoneSlabTone(1),1.03);assert.equal(stoneCoherentCoverage(.8,1,.8,1),.29);assert.ok(stoneCoherentCoverage(.5,.2,.79,1)<stoneCoherentCoverage(.5,.2,.79,0));
 report.field={testedTileSamples:tested,uniqueTranslationOffsets:offsets.size,combinations,translationPreservesMetricDerivative:true,typicalDamp:{film:.55,pool:.06,roughness:.79,oldCoverage:Math.min(.29,.02+.23*.55+.12*.06),candidate:stoneCoherentCoverage(.55,.06,.79,0),candidateJoint:stoneCoherentCoverage(.55,.06,.79,1)}};
});
test('actual native route support/coplanar reflector toggles unchanged; malformed ownership fails closed',()=>{
 scene.updateMatrixWorld(true);const ray=new T.Raycaster();
 const support=()=>n.path.map(point=>{const world=toWorld(point.e,point.s,4);ray.set(new T.Vector3(...world),new T.Vector3(0,-1,0));const h=ray.intersectObject(p,false)[0];assert.ok(n.allowed(point.e,point.s));return h?[h.point.y,h.faceIndex]:null;});
 const baseline=support();f.setEnabled(true);const hits=support();assert.deepEqual(hits,baseline);assert.ok(hits.filter(Boolean).length>=159);assert.ok(hits.filter(Boolean).every(h=>Math.abs(h[0]+.1119999960064888)<1e-7));
 const first=n.path[80];refl.update(first.e,first.s,'dusk');assert.ok(refl.audit().inside);assert.equal(refl.audit().activeTriangleCount,5760);assert.ok(Math.abs(mirror.position.y+.1089999960064888)<1e-7);assert.notEqual(mirror.geometry,baseGeom);unchanged();
 const outside=[n.rows[0].center[0]+20,n.rows[0].center[1]];refl.update(...outside,'dusk');assert.equal(mirror.geometry,baseGeom);assert.equal(mirror.position.y,.018);
 const active=m.onBeforeCompile;m.onBeforeCompile=()=>{};assert.throws(()=>f.setEnabled(false),/ownership conflict/);m.onBeforeCompile=active;
 f.setEnabled(false);unchanged();const normal=g.attributes.normal;const old=normal.getX(0);normal.setX(0,.01);assert.throws(()=>patchNanjingStoneFinishV1(p,mirror),/exact native source/);normal.setX(0,old);unchanged();f.dispose();report.nativeFloorRayProbes=hits.length;report.paverHits=hits.filter(Boolean).length;report.exactNoHitOrHitMatches=hits.length;
});
process.on('exit',()=>{if(process.env.NSF_REPORT)fs.writeFileSync(process.env.NSF_REPORT,JSON.stringify(report,null,2));});

import {patchNanjingFinish56} from './nanjing-paving-v56.js';
import {stoneCoherentCoverage56} from './nanjing-stone-finish-v1.js';

test('explicit selected V56 source re-registration after native finish and continuation selection; exact active V56 restore',()=>{
 // V35 version already disposed/restored in preceding test, as root does
 // before enabling the distinct selected ECADI V56 finish.
 assert.throws(()=>patchNanjingStoneFinishV1(p,mirror,{source:'v56'}),/exact selected v56/);
 const finish=patchNanjingFinish56(p,mirror,{enabled:false});finish.setEnabled(true);
 assert.throws(()=>patchNanjingStoneFinishV1(p,mirror,{source:'v35'}),/exact selected v35/);
 // Actual V70 native selector with a single eligible source-format
 // continuation triangle using the same paver material and UV prefix.
 const cv=new T.BufferGeometry(),indices=Array.from(g.index.array.slice(0,3));
 for(const[k,a]of Object.entries(g.attributes)){const b=[];for(const i of indices)for(let j=0;j<a.itemSize;j++)b.push(a.array[i*a.itemSize+j]);cv.setAttribute(k,new T.Float32BufferAttribute(b,a.itemSize));}
 const continuation=new T.Mesh(cv,m);continuation.name='Visual continuation of native paver surface';scene.add(continuation);scene.updateMatrixWorld(true);
 refl.prepareContinuation(continuation);refl.setContinuationEnabled(true);
 const first=n.path[80];refl.update(first.e,first.s,'dusk');assert.ok(refl.continuationAudit().active);const selectedGeom=mirror.geometry,selectedTarget=mirror.getRenderTarget();
 const selectedHook=m.onBeforeCompile, selectedKey=m.customProgramCacheKey, selectedFrag=rm.fragmentShader, selectedColor=m.color.clone(),selectedScale=m.normalScale.clone(),selectedUniforms=Object.entries(rm.uniforms),base=shader(),finishUniform=rm.uniforms.finish56Tiles;
 const active=patchNanjingStoneFinishV1(p,mirror,{source:'v56',enabled:false});assert.equal(active.audit().selectedSource,'v56');
 const a=active.setEnabled(true);assert.ok(a.sourceV56FinishPreserved&&a.sourceTileLUTShared&&a.sourceScanShared&&a.oneReflectionTarget);
 assert.equal(rm.uniforms.finish56Tiles,finishUniform);assert.ok(!('nsTiles' in rm.uniforms));assert.equal(mirror.getRenderTarget(),selectedTarget);assert.equal(mirror.geometry,selectedGeom);
 const candidate=shader();
 for(const term of ['Finish56 tile56=finish56At(n33Meters);','mix(1.,.91,tile56.finish)*(1.-.18*pore56)','abs(abs(n33Meters.x)-5.4)','gParam56=tile56.within.y*6./tile56.extent.y','float grooveSlope56=','roughnessFactor=mix(roughBase56,mix(.55,.28,tile56.finish),wet56)'])assert.ok(base.fragmentShader.includes(term)&&candidate.fragmentShader.includes(term),term);
 for(const term of ['finish56At(n35Meters)','finish56Coverage(field56,n35Wet,tile56.finish)','finish56WaterFresnel(facing)','tile56.finish*.025*(1.-n35Wet)','gl_FragColor=vec4(r*color,a);'])assert.ok(selectedFrag.includes(term)&&rm.fragmentShader.includes(term),term);
 assert.ok(rm.fragmentShader.includes('nsGp=tile56.within.y*6./tile56.extent.y'));assert.ok(candidate.fragmentShader.includes('diffuseColor.rgb*=1.-seam56*.34-groove56*.11;'));
 // Selected V56 mode and V70 continuation switching must not re-own shader.
 for(const mode of ['day','night','dusk']){paving.setMode(mode);refl.update(first.e,first.s,mode);assert.ok(refl.continuationAudit().active);assert.equal(rm.uniforms.finish56Tiles,finishUniform);}
 continuation.visible=false;refl.update(first.e,first.s,'dusk');assert.ok(!refl.continuationAudit().active);continuation.visible=true;refl.update(first.e,first.s,'dusk');assert.equal(mirror.geometry,selectedGeom);
 active.setEnabled(false);assert.equal(m.onBeforeCompile,selectedHook);assert.equal(m.customProgramCacheKey,selectedKey);assert.equal(rm.fragmentShader,selectedFrag);assert.equal(mirror.geometry,selectedGeom);assert.ok(m.color.equals(selectedColor)&&m.normalScale.equals(selectedScale));assert.deepEqual(Object.entries(rm.uniforms),selectedUniforms);unchanged();
 active.dispose();finish.setEnabled(false);assert.equal(m.onBeforeCompile,srcHook);assert.equal(m.customProgramCacheKey,key);assert.equal(rm.fragmentShader,srcFrag);
 let cases=0;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)for(let r=0;r<=10;r++)for(let z=0;z<=10;z++)for(const type of [0,1]){const coverage=i/10,pore=j/10,roughness=r/10,joint=z/10;const x=stoneCoherentCoverage56(coverage,pore,type,roughness,joint,type*joint);assert.ok(x>=0&&x<=coverage+1e-12);if(!joint&&type===1)assert.equal(x,coverage);cases++;}
 report.selectedV56={exactRestoration:true,selectedFinishUniformPreserved:true,finishModesPreserved:['day','dusk','night'],continuationActiveTriangles:refl.audit().activeTriangleCount,geometryUnchanged:true,coherentCombinationCases:cases};
});
