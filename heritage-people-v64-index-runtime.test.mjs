import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {attachIndexLOD,disposeIndexLOD,geometrySourceDigest,selectFarLOD,prepareV64IndexResources} from './heritage-people-v64-index-runtime.js';
test('index-only borrowed attributes and source disposal ownership',async()=>{
 const g=new T.BufferGeometry();const p=new T.Float32BufferAttribute([0,0,0,1,1,0,0,2,1,-.2,.7,-.3],3);g.setAttribute('position',p);g.setIndex([0,1,2,0,2,3]);g.addGroup(0,6,0);
 const old=await geometrySourceDigest(g),L=attachIndexLOD(g,new Uint16Array([0,1,2]));assert.equal(L.getAttribute('position'),p);assert.equal(L.index.count,3);assert.equal(g.index.count,6);assert.equal(L.groups[0].count,3);assert.equal(g.groups[0].count,6);assert.equal(await geometrySourceDigest(g),old);
 let sourceDisposed=0,lodDisposed=0;g.addEventListener('dispose',()=>sourceDisposed++);L.addEventListener('dispose',()=>{lodDisposed++;assert.equal(L.getAttribute('position'),undefined);assert.equal(L.index.count,3);});disposeIndexLOD(L);assert.equal(lodDisposed,1);assert.equal(sourceDisposed,0);assert.equal(g.getAttribute('position'),p);assert.equal(await geometrySourceDigest(g),old);p.setX(0,0.3);assert.notEqual(await geometrySourceDigest(g),old);
});
test('far screen gate is conservative, resolution-aware, hysteretic and fail-closed',()=>{
 const actor=new T.Vector3(0,0,0),height=1.7,camera={position:new T.Vector3(0,1.65,-100),bearing:0,elevation:0,verticalFOV:51,viewportHeight:1080};
 assert(selectFarLOD(false,actor,height,100,camera));assert(!selectFarLOD(false,actor,height,30,camera));assert(!selectFarLOD(true,actor,height,100,{...camera,viewportHeight:4000}));assert(!selectFarLOD(false,actor,height,100,{...camera,bearing:180}));assert(!selectFarLOD(false,actor,height,100,{...camera,position:null}));
 const f=1080/(2*Math.tan(51*Math.PI/360)),d=f*height/44+2*height+2,c={...camera,position:new T.Vector3(0,1.65,-d)};
 assert(!selectFarLOD(false,actor,height,d,c));assert(selectFarLOD(true,actor,height,d,c));assert(!selectFarLOD(false,actor,height,100,null));
});
test('reject incomplete artifact before allocations',async()=>{await assert.rejects(prepareV64IndexResources({schema:'v64-native-source-index-lod-v1',models:[]},()=>null),/complete/);});
