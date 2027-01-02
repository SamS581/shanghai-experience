import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {toWorld,fromWorld,bundFrame} from './bund-frame.js';
import plan from './reference/nanjing-inland-context-v1.json' with {type:'json'};
import native from './reference/nanjing-east-approach-v1.json' with {type:'json'};
import {prepareNanjingInlandContext} from './nanjing-inland-context-v1.js';
function nativeFloor(){
 const pos=[],uv=[];for(const r of native.rows){
  const lo=Math.max(-11.5,r.limits[0]+.85),hi=Math.min(8.7,r.limits[1]-.85);
  for(let i=0;i<19;i++){const l=lo+(hi-lo)*i/18;pos.push(...toWorld(r.center[0]+l*r.normal[0],r.center[1]+l*r.normal[1],.018));uv.push(l/2.8,r.arc/2.8);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const floor=new T.Mesh(g,new T.MeshStandardMaterial());return {floor,path:[1,2],allowed:()=>false};
}
test('exact source candidate, no root identity overwritten, geographically constrained continuation',()=>{
 const scene=new T.Scene(),n= nativeFloor(),old=n.floor.geometry,mat=n.floor.material,path=n.path;
 scene.add(n.floor);const ids=bundFrame.context.filter(b=>b.bank==='west').map(b=>b.id);
 const c=prepareNanjingInlandContext(scene,n,{noTextures:true,baseFloor:()=>0,existingIds:ids});assert.equal(c.audit().enabled,false);
 const a=c.setEnabled(true);console.log(JSON.stringify(a));
 assert.equal(a.ids.length,12);assert.equal(a.heroIds.length,4);assert.equal(a.groundTriangles,plan.groundTriangles);assert.equal(a.archOpenings>10,true);assert.equal(a.storeOpenings>30,true);
 assert.equal(a.seamMaxM<.08,true);assert.equal(a.originalNavigationUnchanged,true);assert.equal(n.floor.geometry,old);assert.equal(n.floor.material,mat);assert.equal(n.path,path);
 let meshes=0,tris=0;c.group.traverse(o=>{if(o.isMesh){meshes++;let p=o.geometry.attributes.position;assert.ok(p.array.every(Number.isFinite));tris+=p.count/3;assert.ok(o.geometry.boundingSphere.radius>0);}});
 assert.equal(meshes,a.draws+2);assert.equal(tris,a.triangles+a.groundTriangles);
 c.setMode('day');c.setMode('night');c.setMode('dusk');assert.equal(c.setEnabled(false).enabled,false);
 assert.equal(n.floor.geometry,old);
});
test('ground orientation, nearest clipping and source geometry sanity',()=>{
 const n=nativeFloor(),scene=new T.Scene(),c=prepareNanjingInlandContext(scene,n,{noTextures:true,baseFloor:()=>0});
 const floorGroup=c.group.children[1];
 for(const m of floorGroup.children){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;for(let i=0;i<p.count;i++)assert.ok(n.getY(i)>.99);}
 assert.ok(Math.abs(plan.rows[0].arc-native.selectedArcM)<1e-8);assert.ok(plan.mappedContextArcM>480);
 assert.ok(plan.newGroundAreaM2>8000);
 const reserved=new Set(plan.reservedAgentIds);assert.ok(plan.buildings.every(b=>!reserved.has(b.id)));
 assert.ok(plan.buildings.every(b=>b.ring.length>=3&&b.areaM2>100));
});
test('source-native ray checks hit real recessed retail glazing and adjacent masonry in each detailed block',()=>{
 const scene=new T.Scene(),n=nativeFloor(),c=prepareNanjingInlandContext(scene,n,{noTextures:true,baseFloor:()=>0,enabled:true});
 scene.updateMatrixWorld(true);
 let hits=[];
 for(const b of plan.buildings.filter(b=>b.kind!=='background')){
  const index=b.facade.reduce((best,i)=>Math.hypot(b.ring[(i+1)%b.ring.length][0]-b.ring[i][0],b.ring[(i+1)%b.ring.length][1]-b.ring[i][1])>Math.hypot(b.ring[(best+1)%b.ring.length][0]-b.ring[best][0],b.ring[(best+1)%b.ring.length][1]-b.ring[best][1])?i:best,b.facade[0]);
  const a=new T.Vector3(...toWorld(...b.ring[index],0)),z=new T.Vector3(...toWorld(...b.ring[(index+1)%b.ring.length],0)),u=z.clone().sub(a).normalize(),L=a.distanceTo(z);
  const orient=Math.sign(b.ring.reduce((n,p,i)=>n+p[0]*b.ring[(i+1)%b.ring.length][1]-p[1]*b.ring[(i+1)%b.ring.length][0],0));
  const inside=new T.Vector3(-u.z,0,u.x).multiplyScalar(orient);
  const nominal=b.kind==='cian'?3.45:b.kind==='meilun'?4.15:4;
  const w=L/Math.max(1,Math.round(L/nominal));
  const building=c.group.children[0].children.find(o=>o.userData.osmId===b.id);
  for(const [x,expected] of [[w*.5+w*.17,'shopglass'],[w*.035,b.kind==='cian'?'darkstone':b.kind==='cichang'?'redbrick':'stone']]){
   const origin=a.clone().addScaledVector(u,x).add(new T.Vector3(0,1.55,0)).addScaledVector(inside,-2);
   const ray=new T.Raycaster(origin,inside,0,3);const hit=ray.intersectObject(building,true)[0];assert.ok(hit,b.kind+' missing '+expected);
   assert.ok(hit.object.material.name.endsWith(expected),b.kind+' expected '+expected+' got '+hit.object.material.name);
   if(expected==='shopglass')assert.ok(hit.distance>2.25&&hit.distance<2.5);
   hits.push({id:b.id,expected,depth:hit.distance-2});
  }
 }
 console.log('actual native aperture/solid checks',JSON.stringify(hits));
});
