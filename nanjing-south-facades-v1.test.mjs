import {test} from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {NANJING_SOUTH_FACADE_IDS,addNanjingSouthFacades,southFacadesPlan} from './nanjing-south-facades-v1.js';
test('exact source north edge and clipped provisional rear volume preserve native maximum',()=>{
 const p=southFacadesPlan();assert.deepEqual(NANJING_SOUTH_FACADE_IDS,['1196704494']);assert.equal(p.b.id,'1196704494');assert.equal(p.rearHeight,59.2);
 assert(p.front.L>60&&p.front.L<64);assert(p.frontHeight<p.rearHeight);assert(p.front.basis.determinant()>.99);
 for(const q of p.rear)assert(-p.front.n.dot(q.clone().sub(p.front.origin))>=p.rearSetback-1e-8);
 assert.throws(()=>southFacadesPlan({frontHeight:59.2}));
});
test('native ray center hits physically recessed glass; arch count, and reversible mode',()=>{
 const s=new T.Scene(),v=addNanjingSouthFacades(s,{terrainPlan:{landGrade:()=>1.2},enabled:false});assert(!v.group.visible);v.setEnabled(true);
 s.updateMatrixWorld(true);const p=southFacadesPlan(),basis=p.front.basis.clone();basis.elements[13]+=1.2;
 let pass=0,miss=[];
 for(const a of v.stats.apertures){const orig=new T.Vector3(a.x+a.w*.2,a.y0+(a.y1-a.y0)*.35,1.3).applyMatrix4(basis),r=new T.Raycaster(orig,p.front.n.clone().negate(),0,3),hit=r.intersectObject(v.group,true)[0];
  if(hit&&['teal','tealShadow','glassGold'].includes(hit.object.name)&&Math.abs(hit.distance-(1.3-a.z))<.035)pass++;else miss.push({a,hit:hit?.object.name,d:hit?.distance});}
 console.log('NSF1 aperture rays',pass,'failed',miss.length,miss.slice(0,4));assert.equal(miss.length,0);assert(v.stats.apertures.filter(a=>a.arch).length>=10);
 v.setMode('night');assert(v.group.children.find(m=>m.name==='glassGold').material.emissiveIntensity>0);
 for(const m of v.group.children)assert(m.geometry.attributes.position.array.every(Number.isFinite));
 v.dispose();assert.equal(s.children.length,0);
});
test('caller-owned PBR unmodified and undestroyed, independent exact geometry',()=>{
 const s=new T.Scene(),maps={map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()};let disposed=0;
 for(const t of Object.values(maps))t.addEventListener('dispose',()=>disposed++);
 assert.throws(()=>addNanjingSouthFacades(s,{mineralMaps:{map:maps.map}}));assert.equal(s.children.length,0);
 const v=addNanjingSouthFacades(s,{mineralMaps:maps});const stone=v.group.children.find(m=>m.name==='rose');assert.equal(stone.material.map,maps.map);
 v.dispose();assert.equal(disposed,0);
});
