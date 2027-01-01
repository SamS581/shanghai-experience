import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';import {makeModules,shapes} from './nanjing-paving-v35.js';import {addNanjingReflectionV35} from './nanjing-reflection-v35.js';
test('deterministic larger nominal modules preserve complete exact coverage',()=>{
 const a=makeModules();assert.equal(new Set(a.records.map(JSON.stringify)).size,8);for(const tiles of a.records){assert.equal(tiles.reduce((n,t)=>n+t[2]*t[3],0),144);assert(tiles.every(t=>shapes.some(s=>s[0]===t[2]&&s[1]===t[3])));}
});
test('shared reflector same native plane, unchanged original geometry, threshold fade, no new target',()=>{
 const floor=new T.Mesh(new T.PlaneGeometry(4,4,2,2),new T.MeshBasicMaterial());floor.geometry.rotateX(-Math.PI/2);floor.geometry.translate(0,-.112,0);
 const old=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({vertexShader:'varying vec3 vWorld;void main(){vUv=vec4(0.);}',fragmentShader:'varying vec3 vWorld;void main(){gl_FragColor=vec4(r*color,a);}'});
 const mirror=new T.Mesh(old,mat);mirror.rotation.x=-Math.PI/2;mirror.position.y=.018;
 const native=floor.geometry,api=addNanjingReflectionV35({floor,rows:[{center:[0,0]}],allowed:(e,s)=>e<0&&Math.abs(s)<5},mirror,{enabled:true});
 api.update(-10,0,'dusk');assert.equal(api.audit().inside,true);assert(Math.abs(mirror.position.y+.109)<1e-6);assert.equal(floor.geometry,native);
 api.update(-2,0,'dusk');assert(api.audit().fade>0&&api.audit().fade<1);
 api.update(1,0,'dusk');assert.equal(mirror.geometry,old);assert.equal(mirror.position.y,.018);assert.equal(api.audit().inside,false);
 assert(mat.fragmentShader.includes('p35=n35'));assert(mat.vertexShader.includes('n35Meters'));assert.throws(()=>{floor.geometry.attributes.position.setY(0,0);addNanjingReflectionV35({floor},mirror);});
});
