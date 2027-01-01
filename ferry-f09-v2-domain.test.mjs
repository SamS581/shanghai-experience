import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {Water} from 'three/examples/jsm/objects/Water.js';
import {installF09Wake} from './ferry-wake-f09.js';
import {installF09WakeV2} from './ferry-wake-f09-v2.js';
test('exact V1 survives V2 test and independent V2 patch retains all original water data',()=>{
 let water=new Water(new T.PlaneGeometry(10,10)),m=water.material,orig=m.fragmentShader,params=Object.keys(m.uniforms),geom=water.geometry,base=Object.fromEntries(params.map(k=>[k,m.uniforms[k]]));
 let v1=installF09Wake(water),s1=m.fragmentShader;v1.update(41);let data1=v1.uniforms.f09Trail.value.map(q=>q.toArray());v1.restore();assert.equal(m.fragmentShader,orig);
 let v2=installF09WakeV2(water),s2=m.fragmentShader;v2.update(41);assert.notEqual(s2,s1);assert.ok(s2.includes('if(i==0)'));assert.deepEqual(v2.uniforms.f09Trail.value.map(q=>q.toArray()),data1);
 for(let k of params)assert.equal(m.uniforms[k],base[k]);assert.equal(water.geometry,geom);v2.restore();assert.equal(m.fragmentShader,orig);assert.deepEqual(Object.keys(m.uniforms),params);
 let repeat=installF09Wake(water);assert.equal(m.fragmentShader,s1);repeat.restore();
});
