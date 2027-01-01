import assert from 'node:assert/strict';
import * as T from 'three';
import data from './reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
import {toWorld} from './bund-frame.js';
import {suppressMiraeNative} from './pudong-mirae-v9.js';
const B=-1.3671777817673387,H=178.53046313745017;
function fixture(bad=false){const ring=data.ring.map(q=>q.native),root=new T.Group();
function mesh(name,faces){const p=[],u=[],ix=[];for(const f of faces)for(const v of f){p.push(...v);u.push(0,0);ix.push(p.length/3-1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);root.add(new T.Mesh(g,new T.MeshStandardMaterial({name})));}
const walls=[];for(let i=0;i<ring.length;i++){const j=(i+1)%ring.length;const l=toWorld(...ring[i],B),r=toWorld(...ring[j],B),lt=toWorld(...ring[i],H),rt=toWorld(...ring[j],H);walls.push([l,r,rt],[l,rt,lt]);}
mesh('Mirae curved glass upper trial',walls.slice(0,36));const roof=[];for(let j=1;j<ring.length-1;j++)roof.push([toWorld(...ring[0],H),toWorld(...ring[j],H),toWorld(...ring[j+1],H)]);
const shared=[...walls.slice(36),...roof, [toWorld(1100,900,H),toWorld(1101,901,H),toWorld(1102,901,H)]];if(bad)shared[0][0]=toWorld(1100,900,B);mesh('Distant unobserved bays',shared);mesh('River hotel bays',[[toWorld(750,220,B),toWorld(750,221,B),toWorld(750,221,H)]]);return root;
}
const x=fixture(),old=x.children[1].geometry,other=x.children[2].geometry,s=suppressMiraeNative(x);assert.equal(s.uniqueTriangles,36);assert.equal(s.sharedTrianglesRemoved,85);assert.equal(s.sharedRetained,1);assert.equal(s.partial,0);assert.equal(s.exactPlanVertices,41);assert(s.exactNativeVertexMaxErrorM<.002);assert(!x.children[0].visible);assert(x.children[2].visible&&x.children[2].geometry===other);assert.equal(x.children[1].geometry.index.getX(0),85*3);for(const [n,b] of Object.entries(old.attributes))assert.deepEqual(x.children[1].geometry.attributes[n].array,b.array);
const y=fixture(true);assert.throws(()=>suppressMiraeNative(y));assert(y.children.every(o=>o.visible));assert.equal(y.children[1].geometry.index.count,86*3);console.log('PASS Mirae 41 exact footprint points, 121 exact native triangles, unrelated shared attributes, fail-closed corruption guard');
// CPU proof of exact periodic pulse area for unresolved LED strips; the
// actual shader still must pass real-distance visual verification.
const integral=x=>Math.floor(x)*.24+Math.min(.24,Math.max(0,(x-Math.floor(x))-.38));
for(const w of [1,2,3])for(let i=0;i<101;i++){const x=i/101;const cov=(integral(x+w/2)-integral(x-w/2))/w;assert(Math.abs(cov-.24)<1e-12);}
for(const w of [.02,.12,.43,.85,1.3])for(let i=0;i<100;i++){const x=i/100;const cov=(integral(x+w/2)-integral(x-w/2))/w;assert(cov>=-1e-12&&cov<=1+1e-12);}
console.log('PASS analytic LED exact mean coverage when a pixel spans one or more complete periods');
