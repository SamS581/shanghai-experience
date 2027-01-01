import assert from 'node:assert/strict';
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import {suppressRiverWingNative} from './pudong-riverwing-hotel-v8.js';
const G=-1.3671777817673387,B=94.13695747626664,H=102.17443420590317;
function fixture(bad=false){const root=new T.Group();function add(name,n,inside,lo,hi){const p=[],u=[],ix=[];for(let i=0;i<n;i++)for(let j=0;j<3;j++){const [e,s]=i<inside?[770,225]:[1000,800];p.push(...toWorld(e+j*.015,s+j*.025,j===0?lo:hi));u.push(i/n,j/3);ix.push(p.length/3-1)}
  if(bad&&name==='Distant unobserved bays')p[0]+=300;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);root.add(new T.Mesh(g,new T.MeshStandardMaterial({name})));}
 add('River hotel bays',4,4,G,B);add('Dark bronze cladding',20,20,B,H);add('Distant unobserved bays',25,12,G,B);add('Dusk bays 964446762',4,0,G,32.67);add('Pale podium coping',4,4,31.9,32.6);return root;
}
const x=fixture(),g=x.children[2].geometry,podium=x.children.slice(3).map(o=>o.geometry),scope=suppressRiverWingNative(x);
assert.equal(scope.sharedTrianglesRemoved,12);assert.equal(scope.uniqueWallTriangles,4);assert.equal(scope.uniqueRoofTriangles,20);assert.equal(scope.sharedRetained,13);assert(x.children.slice(0,2).every(o=>!o.visible));assert(x.children.slice(3).every((o,i)=>o.visible&&o.geometry===podium[i]));assert.equal(x.children[2].geometry.index.getX(0),36);for(const [n,b] of Object.entries(g.attributes))assert.deepEqual(x.children[2].geometry.attributes[n].array,b.array);
const y=fixture(true);assert.throws(()=>suppressRiverWingNative(y));assert(y.children.every(o=>o.visible));assert.equal(y.children[2].geometry.index.count,75);console.log('PASS River Wing exact native scope, podium untouched, corrupted shared native guard fail-closed');
