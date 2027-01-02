import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {bundFrame} from './bund-frame.js';
import {NANJING_WEST_FACADE_IDS,nanjingWestFacadePlan,addNanjingWestFacades} from './nanjing-west-facades-v1.js';

test('immutable source exact OSM footprints, grade supported, reversible independent model',()=>{
 const plan=nanjingWestFacadePlan();assert.deepEqual(NANJING_WEST_FACADE_IDS,['1196676110','380339984']);
 const scene=new T.Scene(),v=addNanjingWestFacades(scene,{terrainPlan:{landGrade:()=>1.37},enabled:false});
 assert.equal(v.group.visible,false);
 const original=scene.children.length;v.setEnabled(true);assert.equal(v.group.visible,true);
 assert.equal(scene.children.length,original);
 for(const p of plan){const native=bundFrame.context.find(b=>b.id===p.e.id);assert.deepEqual(p.source.ring,native.ring);
  const a=v.stats.buildings.find(b=>b.id===p.e.id);assert.equal(a.grade,1.37);assert.equal(a.nativeHeight,native.height);
  for(const f of p.edges){assert(Math.abs(f.d.length()-1)<1e-10);assert(Math.abs(f.n.length()-1)<1e-10);assert(Math.abs(f.n.dot(f.d))<1e-10);assert(f.basis.determinant()>.99999);}
 }
 v.dispose();assert.equal(scene.children.length,0);
});
test('No.98 and No.100 party wall is coincident in exact map, source five-story face and stepped hotel tiers differ',()=>{
 const [h,u]=nanjingWestFacadePlan();
 assert.deepEqual(h.source.ring[6],u.source.ring[4]);assert.deepEqual(h.source.ring[0],u.source.ring[3]);
 assert(Math.abs(h.edges[6].L-u.edges[3].L)<1e-7);
 const s=new T.Scene(),v=addNanjingWestFacades(s);
 assert.equal(v.stats.faces.filter(a=>a.role==='party').length,2);
 for(const a of v.stats.apertures)assert(!v.stats.faces.find(f=>f.id===a.id&&f.edge===a.edge&&['party','unverified-rear'].includes(f.role)));
 for(const b of [h,u]) {
   const a=v.stats.apertures.filter(a=>a.id===b.e.id&&a.kind==='upper');
   const unique=new Set(a.map(x=>Math.round(x.y0*1000)));
   assert.equal(unique.size,b.e.id==='1196676110'?3:4);
 }
 assert(v.stats.apertures.filter(a=>a.kind==='setback-upper').length>0);
 assert.equal(v.stats.apertures.filter(a=>a.id===u.e.id&&a.kind==='setback-upper').length,0);
 assert(v.stats.faces.some(a=>a.id===u.e.id&&a.role==='chamfer'));
 v.dispose();
});
test('actual native Three aperture-center rays hit recessed glazing rather than facade plane or sky',()=>{
 const s=new T.Scene(),v=addNanjingWestFacades(s);s.updateMatrixWorld(true);
 const plans=nanjingWestFacadePlan(),glassNames=['glass','glassDark','litWarm','litCold','shopGlass','shopWarm','shopBlue'];
 let hits=0,failures=[];
 for(const a of v.stats.apertures.filter(x=>x.kind!=='setback-upper')){
   const p=plans.find(p=>p.e.id===a.id),f=p.edges[a.edge],building=v.group.children.find(g=>g.userData.osmId===a.id);
   const from=new T.Vector3(a.x+a.w*.19,a.y0+(a.y1-a.y0)*.38,1.2).applyMatrix4(f.basis);
   const ray=new T.Raycaster(from,f.n.clone().negate(),0,3);
   const nearest=ray.intersectObject(building,true)[0];
   if(!nearest||!glassNames.includes(nearest.object.name)||Math.abs(nearest.distance-(1.2-a.z))>.03) failures.push({id:a.id,edge:a.edge,kind:a.kind,x:a.x,y:a.y0,expected:1.2-a.z,hit:nearest?.object.name,d:nearest?.distance});
   else hits++;
 }
 console.log('native aperture rays',hits,'failed',failures.length,failures.slice(0,8));
 assert.equal(failures.length,0);
 assert(hits>=150);v.dispose();
});
test('slender piers and independent real solid masonry aperture separation; bounded material modes',()=>{
 const scene=new T.Scene(),v=addNanjingWestFacades(scene);scene.updateMatrixWorld(true);
 const p=nanjingWestFacadePlan();
 for(const q of p){
  const f=q.edges[q.e.elevationEdges[0]],b=v.group.children.find(g=>g.userData.osmId===q.e.id);
  const a=v.stats.apertures.find(a=>a.id===q.e.id&&a.edge===f.id&&a.kind==='upper');
  // A beam between the facade edge and the first opening hits physical masonry.
  const from=new T.Vector3(.08,(a.y0+a.y1)/2,1.2).applyMatrix4(f.basis);
  const ray=new T.Raycaster(from,f.n.clone().negate(),0,3),hit=ray.intersectObject(b,true)[0];
  assert(hit);assert(hit.distance<1.3);
  assert(!['glass','glassDark'].includes(hit.object.name));
 }
 const m=new Map(v.group.children.flatMap(g=>g.children.map(x=>[x.name,x.material])));
 v.setMode('day');assert.equal(m.get('huPier').emissiveIntensity,0);assert.equal(m.get('shopBlue').emissiveIntensity,0);
 v.setMode('dusk');assert(m.get('huPier').emissiveIntensity>0);
 assert(m.get('shopBlue').emissiveIntensity<.6);
 v.setMode('night');assert.equal(m.get('huPier').emissiveIntensity,.22);
 for(const b of v.group.children)for(const mesh of b.children){
  const a=mesh.geometry.attributes.position;
  assert(a.array.every(Number.isFinite));
  assert(mesh.geometry.boundingSphere.radius>0);
  assert(mesh.geometry.attributes.normal.count===a.count);
  if(mesh.name.endsWith('Pier')){const w=mesh.geometry.attributes.nwfWash;assert.equal(w.count,a.count);assert(w.array.every(x=>x>=0&&x<=1));}
 }
 v.dispose();
});
test('caller-supplied real mineral PBR maps remain unmutated and owned by caller, geometry UVs exact',()=>{
 const s1=new T.Scene(),s2=new T.Scene(),v1=addNanjingWestFacades(s1);
 const mineralMaps={map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()};
 const before=Object.values(mineralMaps).map(m=>[m.uuid,m.version,m.wrapS,m.wrapT,m.repeat.toArray(),m.colorSpace]);
 let disposed=0;for(const m of Object.values(mineralMaps))m.addEventListener('dispose',()=>disposed++);
 assert.throws(()=>addNanjingWestFacades(s2,{mineralMaps:{map:mineralMaps.map}}));
 assert.equal(s2.children.length,0);
 const v2=addNanjingWestFacades(s2,{mineralMaps});
 for(const b of v1.group.children){
  const bb=v2.group.children.find(x=>x.userData.osmId===b.userData.osmId);
  for(const a of b.children){const c=bb.children.find(x=>x.name===a.name);assert.deepEqual(a.geometry.attributes.position.array,c.geometry.attributes.position.array);
   assert.deepEqual(a.geometry.attributes.uv.array,c.geometry.attributes.uv.array);
   if(a.material.map){assert.equal(c.material.map,mineralMaps.map);assert.equal(c.material.normalMap,mineralMaps.normalMap);assert.equal(c.material.roughnessMap,mineralMaps.roughnessMap);}
  }
 }
 v2.dispose();assert.equal(disposed,0);assert.deepEqual(Object.values(mineralMaps).map(m=>[m.uuid,m.version,m.wrapS,m.wrapT,m.repeat.toArray(),m.colorSpace]),before);
 v1.dispose();Object.values(mineralMaps).forEach(m=>m.dispose());
});
