import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {palaceRetailTransomPlan,preparePalaceRetailTransomV1} from './palace-retail-transom-v1.js';

const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}});
const scene=new T.Scene(),factory=createPeaceHotelV42({scene,useLocalProbe:false,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceControl:ctrl});
const native=createHeritage(scene,{detail:true,block3:true,frontage10:true,nanjingHotelStudy:factory.factory,groundElevation:()=>1.42});
const plan=palaceRetailTransomPlan(native);
const signature=()=>{
 const sha=crypto.createHash('sha256');for(const o of native.children){if(!o.isMesh)continue;const p=o.geometry.attributes.position.array;sha.update(Buffer.from(p.buffer,p.byteOffset,p.byteLength));sha.update(o.material.uuid);sha.update(JSON.stringify([o.visible,o.material.opacity,o.material.depthWrite,o.material.userData.heritageMaterial??null]));}
 return sha.digest('hex');
};
const original=signature(),originalChildren=native.children.slice(),originalScene=scene.children.length;
let v;
const world=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(plan.basis),Z=p=>p.clone().sub(plan.A).dot(plan.n);
function hits(x,y,dx=0,picked=v?.group.visible){const start=world(x+dx,y,1.3),target=world(x,y,-.47),ray=new T.Raycaster(start,target.clone().sub(start).normalize(),0,3.8);
 return ray.intersectObjects([native,...(picked?[v.group]:[])],true)}
const patchHit=h=>h.object.name.startsWith('PRT1 ');
test('exact source V42/V41 pins, independent parent, fail-closed invalid audits, no baseline child/material edits',()=>{
 assert.equal(plan.bays.length,10);assert.equal(plan.slots.length,57);assert.deepEqual(plan.bays[0].skipped,[0,1,2]);
 assert(Math.abs(plan.L-69.9678161728662)<1e-8);
 assert(plan.A.distanceTo(worldEN(-85.93,-119.46,1.42))<1e-7);
 assert(Math.abs(plan.basis.determinant()-1)<1e-8);
 assert.throws(()=>palaceRetailTransomPlan(new T.Group()));
 const bad=native.userData.nanjingHotelAudit.palaceRetailV41.records[0];bad.w+=.001;
 assert.throws(()=>preparePalaceRetailTransomV1({heritageGroup:native}));bad.w-=.001;
 v=preparePalaceRetailTransomV1({heritageGroup:native,enabled:false});
 assert.equal(v.group.parent,scene);assert.equal(v.group.visible,false);
 assert.deepEqual(native.children,originalChildren);assert.equal(signature(),original);
 assert.equal(scene.children.length,originalScene+1);
 assert.throws(()=>preparePalaceRetailTransomV1({heritageGroup:native}));
 assert.equal(v.audit().qualifiedSlots,57);assert.deepEqual(v.audit().skipped,[[0,0],[0,1],[0,2]]);
});
test('114 actual native normal rays verify original glass front remains first, dark center and warm perimeter behind it',()=>{
 scene.updateMatrixWorld(true);v.setEnabled(true);let center=0,edge=0,miss=[],nativeSame=0;
 for(const s of plan.slots){
  for(const [x,kind] of [[s.x,'inset'],[s.x+s.slotW*.35,'panel']]){
   const before=hits(x,s.y,0,false),after=hits(x,s.y,0,true),b=before[0],a=after[0],p=after.find(patchHit);
   if(b&&a&&a.object===b.object&&Math.abs(a.distance-b.distance)<1e-6&&a.object.material.userData.palaceGlassV37===true)nativeSame++;
   const ok=p&&(kind==='inset'?p.object.name==='PRT1 inset':['PRT1 bright','PRT1 warm','PRT1 soft'].includes(p.object.name))&&Z(p.point)<-.58&&Z(p.point)>-.67;
   if(ok){if(kind==='inset')center++;else edge++}else miss.push({bay:s.record,slot:s.j,kind,before:b?.object.material.userData.heritageMaterial,after:a?.object.material.userData.heritageMaterial,patch:p?.object.name,z:p?Z(p.point):null});
  }
 }
 console.log('native normal rays', {center,edge,nativeSame,miss:miss.length,examples:miss.slice(0,8)});
 assert.equal(miss.length,0);assert.equal(nativeSame,114);assert.equal(center,57);assert.equal(edge,57);
});
test('native preexisting opaque corner remains unchanged, and 114 moderate translated rays still meet the original grille/glass ahead of patch',()=>{
 let translated=0,sameFirst=0,hitBehind=0;const bad=plan.bays[0];
 for(const j of bad.skipped){
  const a=bad.record,H=a.hi-a.lo,w=a.w*.95,x=a.x-w*.5+(j+.5)*w/6,y=a.lo+H*.875;
  const before=hits(x,y,0,false),after=hits(x,y,0,true);
  assert(before[0]&&after[0]);assert.equal(before[0].object,after[0].object);assert.equal(before[0].object.material.userData.heritageMaterial,'shadow');
  assert(!after.some(patchHit));
 }
 for(const s of plan.slots)for(const d of [-.18,.18]){
  const x=s.x+s.slotW*.32,b=hits(x,s.y,d,false),a=hits(x,s.y,d,true);
  translated++;
  if(b[0]&&a[0]&&b[0].object===a[0].object&&Math.abs(b[0].distance-a[0].distance)<1e-6)sameFirst++;
  const p=a.find(patchHit);if(p){assert(Z(p.point)<-.58);hitBehind++;}
 }
 console.log('translated native rays', {translated,sameFirst,hitBehind});
 assert.equal(sameFirst,translated);assert(hitBehind>=70);
});
test('candidate visibility restores exact baseline off/day/gain zero; original materials, source geometry and source group child list unchanged',()=>{
 assert(v.group.visible);v.setMode('day');assert(!v.group.visible);v.setMode('dusk');assert(v.group.visible);
 v.setGain(0);assert(!v.group.visible);v.setGain(1);assert(v.group.visible);v.setEnabled(false);assert(!v.group.visible);
 assert.throws(()=>v.setGain(1.7));assert.throws(()=>v.setMode('nope'));
 v.setEnabled(true);v.setMode('night');assert(v.group.children.find(m=>m.name==='PRT1 bright').material.emissiveIntensity>1.3);
 for(const m of v.group.children){const p=m.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){const q=new T.Vector3(p[i],p[i+1],p[i+2]).applyMatrix4(m.matrixWorld);const z=Z(q);assert(z<-.57&&z>-.67);}}
 v.setEnabled(false);assert.equal(signature(),original);assert.deepEqual(native.children,originalChildren);
 v.dispose();assert.equal(scene.children.length,originalScene);assert.equal(signature(),original);
 factory.dispose();ctrl.setEnabled(false);
});
