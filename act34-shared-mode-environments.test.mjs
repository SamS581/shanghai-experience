import test from 'node:test';import assert from 'node:assert/strict';import {createLightingEnvironmentBinding} from './tools/shared-mode-environments.js';
test('exact shared source identity, late mode visible without duplication and no stale fallback',async()=>{
 let disposal=0;const dusk={texture:{},dispose(){disposal++}},night={texture:{},dispose(){disposal++}},shared={dusk};
 const r=createLightingEnvironmentBinding({shared});assert.equal(await r.initialize(),shared);assert.equal(r.requireMode('dusk'),dusk);assert.throws(()=>r.requireMode('night'),/not ready/);shared.night=night;assert.equal(r.requireMode('night'),night);r.dispose();assert.equal(disposal,0);assert.throws(()=>r.requireMode('dusk'),/not ready/);
});
test('owned mode targets disposed once, concurrent initialize deduplicates',async()=>{
 let loads=0,disposal=0;const t={texture:{},dispose(){disposal++}};const b=createLightingEnvironmentBinding({loadOwned:async()=>{loads++;return {dusk:t,night:t}}});await Promise.all([b.initialize(),b.initialize()]);assert.equal(loads,1);b.dispose();b.dispose();assert.equal(disposal,1);
});
test('owned load finishing after disposal is retired',async()=>{
 let finish,disposal=0;const b=createLightingEnvironmentBinding({loadOwned:()=>new Promise(r=>finish=r)});const a=b.initialize();await Promise.resolve();b.dispose();finish({day:{texture:{},dispose(){disposal++}}});await assert.rejects(a,/disposed during/);assert.equal(disposal,1);
});
