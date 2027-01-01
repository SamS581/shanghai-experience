import assert from 'node:assert/strict';
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import {suppressSuperBrandNative} from './pudong-superbrand-mall-v5.js';
const top=33.61948562959162,ground=-1.3671777817673387;
function geo(n,insideN,isWall=false,corrupt=false){const P=[],I=[],U=[];for(let i=0;i<n;i++){const [e,s]=i<insideN?[795,135]:[990,360];for(let j=0;j<3;j++){const y=isWall?(j===0?ground:top):top;P.push(...toWorld(e+j*.10,s+j*.07,y));I.push(i*3+j);U.push(j/3,i/n);}}if(corrupt)P[0]+=330;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}
function fixture(corrupt=false){const g=new T.Group();g.add(new T.Mesh(geo(48,48,true),new T.MeshStandardMaterial({name:'Dusk bays 40779113'})));
 g.add(new T.Mesh(geo(25,22,false,corrupt),new T.MeshStandardMaterial({name:'Distant unobserved bays'})));g.add(new T.Mesh(geo(5,0),new T.MeshStandardMaterial({name:'Other'})));return g;}
const s=fixture(),old=s.children[1].geometry,other=s.children[2].geometry;
const scope=suppressSuperBrandNative(s);assert.equal(scope.wallRemoved,48);assert.equal(scope.roofRemoved,22);assert.equal(scope.partial,0);assert.equal(s.children[1].geometry.index.count,9);assert.equal(s.children[1].geometry.index.getX(0),66);
assert.equal(s.children[0].visible,false);assert.equal(s.children[2].geometry,other);for(const [n,b] of Object.entries(old.attributes))assert.deepEqual(s.children[1].geometry.attributes[n].array,b.array);
const bad=fixture(true);assert.throws(()=>suppressSuperBrandNative(bad));assert(bad.children.every(o=>o.visible));assert.equal(bad.children[1].geometry.index.count,75);
console.log('PASS exact scope, unrelated primitive unchanged, shared roof attribute/index retention, atomic rejection on partial overlap')
