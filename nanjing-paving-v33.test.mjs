import {test} from 'node:test';import assert from 'node:assert/strict';import {makeModules,shapes} from './nanjing-paving-v33.js';
test('eight deterministic perfectly tiled 1.8m modules; exact supported dimensions',()=>{
 const a=makeModules(),b=makeModules();assert.deepEqual(a.data,b.data);assert.equal(new Set(a.records.map(JSON.stringify)).size,8);
 assert.equal(a.data.length,96*12*4);
 for(const [k,tiles] of a.records.entries()){
  let covered=0;
  for(const [x,y,w,h] of tiles){assert(shapes.some(s=>s[0]===w&&s[1]===h));assert(x+w<=12&&y+h<=12);covered+=w*h;for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const off=(j*96+k*12+i)*4;assert.deepEqual([...a.data.slice(off,off+4)],[x,y,w,h]);}}
  assert.equal(covered,144);
 }
});
