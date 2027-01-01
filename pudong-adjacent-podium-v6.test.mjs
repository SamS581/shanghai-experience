import assert from 'node:assert/strict';
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import {suppressAdjacentPodiumNative} from './pudong-adjacent-podium-v6.js';
const top=43.07534060563461,ground=-1.3671777817673387;
function geo(n,inN,wall=false,corrupt=false){const P=[],I=[],U=[];for(let i=0;i<n;i++){const [e,s]=i<inN?[573.7,80.0]:[760,360];for(let j=0;j<3;j++){P.push(...toWorld(e+j*.08,s+j*.04,wall&&j===0?ground:top));I.push(i*3+j);U.push(j/3,i/n);}}if(corrupt)P[0]+=300;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g;}
function fixture(c=false){const g=new T.Group();g.add(new T.Mesh(geo(12,12,true),new T.MeshStandardMaterial({name:'Dusk bays 165166871'})));
 g.add(new T.Mesh(geo(9,4,false,c),new T.MeshStandardMaterial({name:'Distant unobserved bays'})));g.add(new T.Mesh(geo(12,0,true),new T.MeshStandardMaterial({name:'Dusk bays 165166858'})));return g}
const s=fixture(),old=s.children[1].geometry,other=s.children[2].geometry;const scope=suppressAdjacentPodiumNative(s);
assert.equal(scope.wallRemoved,12);assert.equal(scope.roofRemoved,4);assert.equal(s.children[1].geometry.index.count,15);assert.equal(s.children[1].geometry.index.getX(0),12);assert.equal(s.children[2].geometry,other);assert(s.children[2].visible);
for(const [n,b] of Object.entries(old.attributes))assert.deepEqual(s.children[1].geometry.attributes[n].array,b.array);
const bad=fixture(true);assert.throws(()=>suppressAdjacentPodiumNative(bad));assert(bad.children.every(o=>o.visible));assert.equal(bad.children[1].geometry.index.count,27);
console.log('PASS exact adjacent scope, 165166858 untouched, fail-closed shared roof preservation');
