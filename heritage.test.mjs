import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createHeritage,worldEN} from './heritage-geometry.js';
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
