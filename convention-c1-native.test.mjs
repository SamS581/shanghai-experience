import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {nativeMapFixture as baselineFixture} from './tower-native-fixture-v89.mjs';
import {nativeMapFixture as candidateFixture} from './native-convention-fixture-c1.mjs';
import {innerGlobeHit} from './convention-c1-shaders.js';
import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';
const hash=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const fingerprint=o=>({mat:o.material.name,key:o.material.customProgramCacheKey(),position:o.position.toArray(),attrs:Object.fromEntries(Object.entries(o.geometry.attributes).map(([k,a])=>[k,hash(a.array)])),idx:o.geometry.index?hash(o.geometry.index.array):null});
const sh=()=>({uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader});
let b,c;
test('exact source native fixture C1 initially off; all non-targets and geometry arrays byte-identical',async()=>{
 b=await baselineFixture();c=await candidateFixture();assert.equal(b.map.group.children.length,c.map.group.children.length);
 for(let i=0;i<b.map.group.children.length;i++)assert.deepEqual(fingerprint(b.map.group.children[i]),fingerprint(c.map.group.children[i]));
 assert(c.map.c1Audit().sourceRestored);assert(c.map.c1Audit().rows.length>=5);assert.equal(c.map.c1Audit().globe.length,2);
});
test('source geometry proportional correction and unchanged globe shells, exact restore',()=>{
 const original=c.map.group.children.map(o=>o.geometry),arch=c.map.group.children.find(o=>o.material.name==='Convention deep arch glazing'),low=c.map.group.children.find(o=>o.material.name==='Convention lower ribbon windows');
 const minmax=o=>{o.geometry.computeBoundingBox();return [o.geometry.boundingBox.min.y,o.geometry.boundingBox.max.y]};
 const oldA=minmax(arch),oldL=minmax(low);let a=c.map.setC1({geometry:true});let newA=minmax(arch),newL=minmax(low);
 assert(Math.abs(oldA[0]-13.7)<1e-4);assert(Math.abs(newA[0]-18.25)<1e-4);assert(Math.abs(oldA[1]-newA[1])<1e-4);
 assert(newL[1]>oldL[1]+4.5);assert(a.rows.every(x=>!x.sourceIdentity));assert.equal(c.map.group.children[0].geometry,original[0]);assert.equal(c.map.group.children[1].geometry,original[1]);console.log('C1 native arched/lower y extents',oldA,newA,oldL,newL,JSON.stringify(a.rows));
 a=c.map.setC1({});assert(a.sourceRestored);assert(c.map.group.children.every((o,i)=>o.geometry===original[i]));
});
test('reversible glass and white stone shader hooks compile-source assembly with source material uniforms',()=>{
 const m=c.map.group.children[0].material,stone=c.map.group.children.find(o=>o.material.name==='Convention architectural rose-lit stone').material;const before=sh();m.onBeforeCompile(before);const sb=sh();stone.onBeforeCompile(sb);const key=m.customProgramCacheKey();
 c.map.setMode('dusk');let audit=c.map.setC1({glazing:true,stone:true});let after=sh();m.onBeforeCompile(after);let sa=sh();stone.onBeforeCompile(sa);assert(after.fragmentShader.includes('outgoingLight=mix(cRef+cTr,cMetal,cRib*.88)'));assert(after.vertexShader.includes('c1WP=(modelMatrix*vec4(transformed,1.)).xyz'));assert(after.uniforms.c1Centre.value.isVector3);assert(after.uniforms.wfAtlas);assert(sa.fragmentShader.includes('c1StoneY'));assert.equal(sa.uniforms.c1StoneMood.value,.48);assert(m.customProgramCacheKey().includes('physical-globe-C1'));assert.equal(audit.addedRenderPasses,0);
 c.map.setMode('night');assert.equal(sa.uniforms.c1StoneMood.value,1);c.map.setMode('day');assert.equal(sa.uniforms.c1StoneMood.value,0);assert(c.map.setC1({}).sourceRestored);assert.equal(m.customProgramCacheKey(),key);let restored=sh();m.onBeforeCompile(restored);assert.equal(restored.fragmentShader,before.fragmentShader);let sr=sh();stone.onBeforeCompile(sr);assert.equal(sr.fragmentShader,sb.fragmentShader);
});
test('real native camera rays reach bounded distinct deeper glass envelope; exact shell and candidate toggles',()=>{
 c.map.group.updateMatrixWorld(true);const eyes=[[0,1.65,-320],[-3,1.65,-470],[-715.888789,3,-1165.37788]].map(x=>new T.Vector3(...x));let nativeHits=0,innerHits=0;
 for(const o of c.map.group.children.slice(0,2)){const center=o.getWorldPosition(new T.Vector3());const r=o.geometry.parameters.radius;for(const e of eyes){for(let j=-4;j<=4;j++){for(let k=-4;k<=8;k++){const target=center.clone().add(new T.Vector3(0,j*r*.08,k*r*.055));const d=target.sub(e).normalize();const h=new T.Raycaster(e,d).intersectObject(o,false)[0];if(!h)continue;nativeHits++;const q=innerGlobeHit(h.point.clone().sub(center),d,r,center.y);if(!q)continue;innerHits++;assert(q.t>.03&&q.p.length()<r-.64);assert(Math.abs(Math.hypot(q.p.x,q.p.z)-r*.72)<1e-8);}}}}
 console.log('C1 native ray counts',nativeHits,innerHits);assert(nativeHits>500&&innerHits>100);
});
