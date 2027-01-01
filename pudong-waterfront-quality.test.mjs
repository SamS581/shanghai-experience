import assert from 'node:assert/strict';
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import {suppressWaterfrontNative} from './pudong-waterfront-quality.js';
function build({name,total,contained,loc},corrupt=false){
 const p=[],I=[],uv=[];const outside=[950,500];
 for(let k=0;k<total;k++){
  const [e,s]=k<contained?loc:outside;
  for(let j=0;j<3;j++){const v=toWorld(e+j*.08,s+j*.05,5+j*.02);p.push(...v);I.push(k*3+j);uv.push(j/3,k/total)}
 }
 if(corrupt)p[0]+=70;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(I);return new T.Mesh(g,new T.MeshStandardMaterial({name}));
}
function fixture(corrupt=false){
 const g=new T.Group();for(const t of [
  {name:'Convention stone',total:101,contained:101,loc:[613,-247]},
  {name:'Northern bank observed surfaces',total:15578,contained:15556,loc:[613,-247]},
  {name:'Museum framed river window',total:2,contained:2,loc:[535,-68]},
  {name:'Museum pale stone',total:44,contained:44,loc:[535,-68]}
 ])g.add(build(t,corrupt&&t.name==='Museum pale stone'));
 const m=build({name:'Other material',total:3,contained:0,loc:[900,0]});g.add(m);return g;
}
const scene=fixture(),origin=scene.children[1].geometry,other=scene.children[4].geometry;
const scope=suppressWaterfrontNative(scene);
assert.equal(scope['Northern bank observed surfaces'].retained,22);
assert.equal(scene.children[1].geometry.index.count,66);
assert.equal(scene.children[1].geometry.index.getX(0),15556*3);
for(const [name,a] of Object.entries(origin.attributes))assert.deepEqual(scene.children[1].geometry.attributes[name].array,a.array);
assert.equal(scene.children[4].geometry,other);
assert(scene.children[0].visible===false&&scene.children[2].visible===false&&scene.children[3].visible===false);
const bad=fixture(true);assert.throws(()=>suppressWaterfrontNative(bad));assert(bad.children.every(o=>o.visible));assert.equal(bad.children[1].geometry.index.count,15578*3);
console.log('PASS exact scope and shared-triangle retention, fail-closed atomic validation, unrelated primitive unchanged');
