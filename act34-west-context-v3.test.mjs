import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {addWestContextV3} from './act34-west-context-v3.js'
const ids=['1196676110','380339984','1196704494','1196704492'];
test('exact mixed context partitions can be reversed independently without deleting original geometry',()=>{
 const scene=new T.Scene(),v=addWestContextV3(scene,{reviewIds:ids});
 assert.deepEqual(new Set(v.reviewedIds),new Set(ids));
 assert.deepEqual(Object.values(v.reviewVisibility()),[true,true,true,true]);
 const original=v.group.children.filter(m=>m.name.startsWith('original mapped review '));const geometry=original.map(m=>m.geometry);
 assert(v.setReviewReplacement(true,ids.slice(0,2)));
 assert.equal(v.reviewVisibility()[ids[0]],false);assert.equal(v.reviewVisibility()[ids[1]],false);
 assert.equal(v.reviewVisibility()[ids[2]],true);assert.equal(v.reviewVisibility()[ids[3]],true);
 assert(v.setReviewReplacement(true,[ids[2]]));assert.equal(v.reviewVisibility()[ids[2]],false);
 assert(v.setReviewReplacement(false,ids.slice(0,2)));assert.equal(v.reviewVisibility()[ids[2]],false);
 assert(v.setReviewReplacement(false,[ids[2]]));assert(Object.values(v.reviewVisibility()).every(Boolean));
 assert.deepEqual(original.map(m=>m.geometry),geometry);
 assert.throws(()=>v.setReviewReplacement(true,['wrong']),/Unknown/);
 assert(Object.values(v.reviewVisibility()).every(Boolean));
});
