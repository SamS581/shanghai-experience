import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createContextArchitecture,CONTEXT_IDS} from './pudong-context-architecture.js';
test('exact target primitive replacement leaves unrelated objects visible',()=>{
 const scene=new T.Scene(),native=new T.Group();scene.add(native);
 let targets=CONTEXT_IDS.map(id=>new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({name:'Dusk bays '+id})));
 const preserved=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({name:'Limestone'}));
 native.add(...targets,preserved);
 const a=createContextArchitecture(scene,native);
 assert.equal(a.group.children.length,3);assert(targets.every(o=>!o.visible));assert(preserved.visible);
 const b={};
 for(const o of a.group.children){
  o.updateMatrixWorld(true);const box=new T.Box3().setFromObject(o);
  b[o.name.split(' ').at(-1)]=[box.min.y,box.max.y];
 }
 assert(b['165166856'][1]>79 && b['165166856'][1]<81);
 assert(b['165985305'][1]>74 && b['165985305'][1]<76);
 assert(b['520990197'][1]>=230 && b['520990197'][1]<=250);
 assert(Object.values(a.stats).every(s=>s.triangles>1000&&s.materials<=5));
 for(const mode of ['day','dusk','night'])a.setMode(mode);
});
test('refuse if a pinned original target primitive is missing',()=>{
 const scene=new T.Scene(),native=new T.Group();
 assert.throws(()=>createContextArchitecture(scene,native),/missing contextual material/i);
});
