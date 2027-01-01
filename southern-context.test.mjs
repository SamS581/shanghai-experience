import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {buildSouthernContextF03C,SOUTHERN_CONTEXT_EXCLUDE_IDS,southernContextSource as src} from './southern-context.js'
import {toWorld,fromWorld,bundFrame} from './bund-frame.js'
import {connectorSample,CONNECTOR_LENGTH} from './connector-route.js'
const rootIds=new Set(bundFrame.context.filter(b=>b.bank==='west').map(b=>b.id));
test('map exact overlap exclusions and protected southern heritage',()=>{
 const ids=src.buildings.map(b=>b.id);assert.equal(ids.length,301);assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(SOUTHERN_CONTEXT_EXCLUDE_IDS,[...ids.filter(id=>rootIds.has(id))].sort());
 for(let id of src.preservedIds)assert(!ids.includes(id));
 assert(src.buildings.every(b=>b.en.every(p=>p[1]>=270&&p[1]<=1180)));assert.equal(src.sourceSha256,'c078d9bc62fe1a5f400fd638896f3a7f9d9c0253afa6ead88f3d5e01ac077242')
})
test('surface derivation disjoint bounded scope and tree provenance records',()=>{
 assert(src.surface===undefined);assert(src.trees.length===src.treeSource.length);
 for(let [k,poly] of Object.entries(src.surfaces)){assert(poly.length>0);for(let r of poly.flat())for(let v of r){assert(v[1]>=270-1e-6&&v[1]<=1180+1e-6);if(k==='extension')assert(v[1]>=720-1e-6)}}
 assert(src.roadSource.every(d=>Number.isFinite(d.authoredWidth)&&d.authoredWidth>0))
})
test('actual Three geometry remains separate from connector path and source height cues',async()=>{
 T.TextureLoader.prototype.loadAsync=async()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
 let scene=new T.Scene(),v=await buildSouthernContextF03C(scene);scene.updateMatrixWorld(true);
 assert.equal(v.root.parent,scene);assert.equal(v.buildingsInfo.length,301);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let misses=0,n=0;
 for(let a=255;a<CONNECTOR_LENGTH;a+=15)for(let l of [-1,0,1]){let p=connectorSample(a,l);ray.set(new T.Vector3(...toWorld(...p.en,6)),down);let hits=ray.intersectObject(v.root,true);n++;if(hits.length)misses++;}
 assert.equal(misses,0,'landward context overlaps existing native route');
 let scope=new T.Box3().setFromObject(v.root);assert(scope.min.z<scope.max.z);assert(fromWorld(scope.max.x,0,scope.max.z)[1]>=269.8);
 const g=v.buildingsInfo.find(b=>b.id==='1156865543');assert(g&&g.levels===32&&g.height>115);
 console.log('native geometry',n,'protected route rays',v.counts,'Guangming',g)
})
