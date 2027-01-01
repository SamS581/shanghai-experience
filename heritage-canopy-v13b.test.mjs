import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generateHeritageCanopyV13 as original} from './heritage-canopy-v13.js';
import {generateHeritageCanopyV13 as corrected} from './heritage-canopy-v13b.js';
test('material correction preserves every generated position, normal, UV, tint and index',()=>{
 const t={group:'central',center:[-17,-3,7],h:8.5,radius:2.99},c={trees:[t],shrubs:[],coverCells:[]};
 const profile={strength:()=>1,grade:()=>-1.6,refined:true,highQuality:true},a=original(c,profile),b=corrected(c,profile);
 assert.deepEqual(a.audit,b.audit);
 for(const k of ['wood','foliage','shrubs']){for(const n of Object.keys(a[k].attributes)){assert.deepEqual(a[k].attributes[n].array,b[k].attributes[n].array);}assert.deepEqual(a[k].index.array,b[k].index.array);}
});
