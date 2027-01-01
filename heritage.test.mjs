import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createHeritage,worldEN,addHeritageV7Wash} from './heritage-geometry.js';
test('heritage is built in surveyed-scale shared EN convention, not a photo panel',()=>{
 const anchor=worldEN(12.550708083330177,-132.5943499999389,1.65);
 assert.deepEqual(anchor.toArray(),[0,1.65,-320]);
 const e=worldEN(13.550708083330177,-132.5943499999389);
 assert.equal(e.x,-1);
 const group=createHeritage(new T.Scene());
 const tris=group.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
 assert.ok(tris>250000&&tris<650000);assert.ok(group.children.length<=13);
 const box=new T.Box3().setFromObject(group);
 assert.ok(box.max.y>=79.1&&box.max.y<=79.30);
 assert.ok(box.max.x-box.min.x>150);
 for(const child of group.children){assert.ok(child.geometry.attributes.normal.count===child.geometry.attributes.position.count);assert.ok(child.geometry.attributes.uv.count===child.geometry.attributes.position.count);
 assert.ok(child.geometry.attributes.position.array.every(Number.isFinite));}
 const base=createHeritage(new T.Scene(),{baseline:true});
 assert.equal(base.children.length,1);
});
test('source-feature v2 maintains metric footprint frame, spectral surface UVs and finite geometry',()=>{
 const g=createHeritage(new T.Scene(),{detail:true});
 const tris=g.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
 assert.ok(tris>650000&&tris<850000);
 assert.ok(g.children.length>=20&&g.children.length<=25);
 const bounds=new T.Box3().setFromObject(g);
 assert.ok(bounds.max.y>=79.1&&bounds.max.y<79.3); // Customs remains full old physical silhouette
 const chartMesh=g.children.filter(o=>o.material.userData.metric);
 assert.equal(chartMesh.length,4);
 for(const child of chartMesh)assert.equal(child.geometry.attributes.uv1.count,child.geometry.attributes.position.count);
 for(const child of g.children)assert.ok(child.geometry.attributes.position.array.every(Number.isFinite));
});
test('v3 Customs and HSBC source structure preserves measured anchor pole scale and finite physical meshes',()=>{
 const g=createHeritage(new T.Scene(),{block3:true});
 const tris=g.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
 assert.ok(tris>850000&&tris<1100000);assert.ok(g.children.length>=30&&g.children.length<=38);
 const bounds=new T.Box3().setFromObject(g);
 assert.ok(Math.abs(bounds.max.y-79.1483)<.03); // prior measured Customs flagpole
 assert.ok(g.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
 const charts=g.children.filter(o=>o.material.userData.metric);assert.ok(charts.length>=8);
 for(const child of charts)assert.equal(child.geometry.attributes.uv1.count,child.geometry.attributes.position.count);
});

test('v7 source-aligned No.16–18 frontages are opt-in true meshes and preserve the Customs height',()=>{
 const s=new T.Scene(),g=createHeritage(s,{block3:true,frontage7:true}),bounds=new T.Box3().setFromObject(g);
 assert.ok(Math.abs(bounds.max.y-79.1483)<.03);assert.ok(g.children.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
 const swatches=g.children.filter(o=>o.material.userData.metric&&[[.72,.80],[1.05,.74],[.68,.54]].some(x=>JSON.stringify(x)===JSON.stringify(o.material.userData.metric)));
 assert.equal(swatches.length,3);for(const a of swatches){assert.ok(a.geometry.attributes.position.count>1000);assert.equal(a.geometry.attributes.uv1.count,a.geometry.attributes.position.count)}
 const prior=createHeritage(new T.Scene(),{block3:true});assert.ok(!prior.children.some(o=>o.material.userData.metric&&o.material.userData.metric[0]===.72));
 assert.ok(g.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0)<1500000);
});

 test('source-observed frontage wash is disabled by default and mode bounded',()=>{
 const a=addHeritageV7Wash(new T.Scene());assert.equal(a.count,0);
 const g=addHeritageV7Wash(new T.Scene(),{enabled:true,groundElevation:()=>-1});assert.equal(g.count,2);
 const lights=g.group.children.filter(x=>x.isRectAreaLight);g.setMode('day');assert.ok(lights.every(x=>x.intensity===0));g.setMode('night');assert.ok(lights.every(x=>x.intensity>0&&x.intensity<=2.0));const n=lights.map(x=>x.intensity);g.setMode('dusk');assert.ok(lights.every((x,i)=>Math.abs(x.intensity-n[i]*.60)<1e-8));
 });

test('V9 stone response is bounded by mode, contains physical source PBR mesh and has no screen-photo mapping',()=>{
 const g=createHeritage(new T.Scene(),{block3:true,frontage9:true});assert.equal(typeof g.userData.setV9Mode,'function');
 const mesh=g.children.find(x=>x.material.customProgramCacheKey().includes('heritage-v9-stone-panel'));assert.ok(mesh);assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <lights_fragment_end>'};mesh.material.onBeforeCompile(shader);assert.ok(shader.fragmentShader.includes('reflectedLight.indirectDiffuse'));assert.ok(shader.fragmentShader.includes('fwidth(g9)'));g.userData.setV9Mode('day');assert.equal(shader.uniforms.v9SkyBounce.value,0);g.userData.setV9Mode('night');assert.equal(shader.uniforms.v9SkyBounce.value,.18);g.userData.setV9Mode('dusk');assert.equal(shader.uniforms.v9SkyBounce.value,.35);
 const bounds=new T.Box3().setFromObject(g);assert.ok(Math.abs(bounds.max.y-79.1483)<.03);assert.ok(g.children.every(x=>x.geometry.attributes.position.array.every(Number.isFinite)));
});
