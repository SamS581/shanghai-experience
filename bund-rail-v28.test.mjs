import test from 'node:test';
import assert from 'node:assert/strict';
import {railLanternStations,rail28Profile} from './bund-rail-v28.js';
test('four local candidate stations with distinct source roles and bounded spacing preserve regional prior',()=>{
 const rows=railLanternStations(-246,270);const local=rows.filter(v=>v.key);
 assert.equal(local.length,4);assert.deepEqual(local.map(v=>v.key),['A','B','C','D']);
 assert.ok(local[0].s<-12 && local[1].s>-2 && local[1].s<-1 && local[2].s>8 && local[2].s<9 && local[3].s>19 && local[3].s<20);
 for(let i=1;i<rows.length;i++){assert.ok(rows[i].s-rows[i-1].s>9.5);assert.ok(rows[i].s-rows[i-1].s<=13.1);}
 assert.equal(rail28Profile.railTop,1.28);assert.equal(rail28Profile.pierDepth,.61);assert.ok(rail28Profile.infillHeights.every(y=>y<rail28Profile.railTop));
 assert.ok(rail28Profile.pierDepth/2+.24<.6);
});
