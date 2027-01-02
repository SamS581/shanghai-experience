import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import field from './reference/street-canyon-field-v1.json' with {type:'json'};
import {attachStreetCanyonLightV1,canyonViewFactorsV1,canyonIncidentV1} from './street-canyon-light-v1.js';
test('exact mapped CPU field dimensions, class partition, higher sky visibility above street canyon',()=>{
 assert.equal(field.probeCount,1404);assert.equal(field.sampleDirections,384);assert.equal(field.probeFallbackCount,0);
 let count=0,low=0,high=0;
 for(let e=-540;e<=-85;e+=5){const p=canyonViewFactorsV1(e,0,1,[0,1,0]),s=p.centerS,a=canyonViewFactorsV1(e,s,.35,[0,1,0]),b=canyonViewFactorsV1(e,s,42,[0,1,0]);low+=a.weights[0];high+=b.weights[0];for(let y of [.35,7,17,27])for(let n of [[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[.5,.4,.7]]){const f=canyonViewFactorsV1(e,s,y,n);assert(f.weights.every(x=>x>=0&&x<=1));assert(Math.abs(f.weights.reduce((a,b)=>a+b,0)-1)<1e-10);const q=canyonIncidentV1(f.weights);assert(q.toArray().every(x=>Number.isFinite(x)&&x>=0));count++;}}
 assert(high>low);console.log({samples:count,meanCenterGroundSky:low/92,meanRoofSky:high/92});
});
test('native exact StandardMaterial shader insert, physically local scoped lights only, no global scene environment or unrelated/shared material mutation',()=>{
 const scene=new T.Scene(),root=new T.Group(),outside=new T.Group();scene.add(root,outside);
 const m=new T.MeshStandardMaterial({color:0x9b9b9b}),shared=new T.MeshStandardMaterial(),glass=new T.MeshPhysicalMaterial({transparent:true}),lit=new T.MeshStandardMaterial();lit.lightMap=new T.Texture();
 const mesh=(m,g=root)=>{const o=new T.Mesh(new T.BoxGeometry(1,1,1),m);g.add(o);return o;};mesh(m);mesh(shared);mesh(shared,outside);mesh(glass);mesh(lit);const prior={hook:m.onBeforeCompile,key:m.customProgramCacheKey,shared:shared.onBeforeCompile,glass:glass.onBeforeCompile,lit:lit.onBeforeCompile};
 const c=attachStreetCanyonLightV1({scene,roots:[root],enabled:false});assert.equal(c.audit().sourceMaterials,1);assert(!c.audit().active);const s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};m.onBeforeCompile(s,null);assert(s.fragmentShader.includes('irradiance+=ucfIncident()*weightUCF'));assert(s.fragmentShader.includes('getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * (1.-weightUCF)'));assert(s.vertexShader.includes('inverseTransformDirection(transformedNormal,viewMatrix)'));assert.equal(scene.environment,null);assert.equal(s.uniforms.ucfOn.value,0);
 c.setEnabled(true);assert.equal(s.uniforms.ucfOn.value,1);c.setMode('day');assert.equal(s.uniforms.ucfOn.value,0);c.setMode('dusk');assert.equal(s.uniforms.ucfOn.value,1);c.setGain(0);assert.equal(s.uniforms.ucfOn.value,0);c.setGain(1.4);c.setReplace(0);assert.equal(s.uniforms.ucfOn.value,0);assert.throws(()=>c.setGain(3));assert.throws(()=>c.setReplace(1.1));c.dispose();assert.equal(m.onBeforeCompile,prior.hook);assert.equal(m.customProgramCacheKey,prior.key);assert.equal(shared.onBeforeCompile,prior.shared);assert.equal(glass.onBeforeCompile,prior.glass);assert.equal(lit.onBeforeCompile,prior.lit);
});
