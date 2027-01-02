import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import crypto from 'node:crypto';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {preparePalaceRetailDisplayV1,clipPalaceLowerShadow} from './palace-retail-display-v1.js';

const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}});
const scene=new T.Scene(),factory=createPeaceHotelV42({scene,useLocalProbe:false,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceControl:ctrl});
const native=createHeritage(scene,{detail:true,block3:true,frontage10:true,nanjingHotelStudy:factory.factory,groundElevation:()=>1.42});
const orig=native.children.map(o=>({o,g:o.geometry,m:o.material}));
const sig=()=>{const h=crypto.createHash('sha256');for(const o of native.children){for(const k of Object.keys(o.geometry.attributes)){const a=o.geometry.attributes[k].array;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}h.update(JSON.stringify(Array.isArray(o.material)?o.material.map(m=>m.uuid):o.material.uuid));}return h.digest('hex');};
const initial=sig();let patch,plan;
function hits(x,y,dx=0,all=true){const origin=new T.Vector3(x+dx,y,1.3).applyMatrix4(plan.basis),target=new T.Vector3(x,y,-.47).applyMatrix4(plan.basis),ray=new T.Raycaster(origin,target.clone().sub(origin).normalize(),0,3.8);return ray.intersectObjects([native,...(all&&patch.group.visible?[patch.group]:[])],true)}
const opaque=h=>h.find(h=>h.object.material?.transparent!==true);
const local=h=>plan.local(h.point.clone());
const grade=1.42;
test('native exact clip targets only two original triangles, remaining 646 source triangles copied bit-exact and native area matches holes',()=>{
 const a=clipPalaceLowerShadow(native);plan=a.plan;assert.equal(a.sourceTri,648);assert(a.removedArea>60&&a.removedArea<80);assert(a.replacementTriangles>20);
 const g=plan.shadow.geometry,k=a.geometry;
 // First 432 vertices exactly same, after replacement source suffix exact.
 const delta=k.attributes.position.count-g.attributes.position.count;
 for(const n of Object.keys(g.attributes)){const size=g.attributes[n].itemSize,src=g.attributes[n].array,dst=k.attributes[n].array;
  assert.deepEqual(dst.slice(0,432*size),src.slice(0,432*size));
  assert.deepEqual(dst.slice((438+delta)*size),src.slice(438*size));
 }
 // Expected area only from native plane bounds, first bay partly covered.
 const expected=plan.openings.reduce((sum,r)=>sum+Math.max(0,Math.min(67.15318,r.maxX)-Math.max(4.88183,r.minX))*(r.maxY-r.minY),0);
 assert(Math.abs(a.removedArea-expected)<.001);
 console.log('actual clipped geometry', {originalTriangles:a.sourceTri,retainedOriginal:646,replacementTriangles:a.replacementTriangles,total:k.attributes.position.count/3,removedArea:a.removedArea,expected});
 a.geometry.dispose();
});
test('all original material and geometry identities unchanged while disabled; source unique materials and exact ray exposure',()=>{
 patch=preparePalaceRetailDisplayV1({heritageGroup:native,parent:scene,enabled:false});
 assert.equal(sig(),initial);assert.equal(patch.group.parent,scene);assert(!patch.group.visible);assert.equal(native.children.length,orig.length);
 scene.updateMatrixWorld(true);
 let covered=0,cleared=0,glass=0,preserve=0,examples=[];
 const probes=[];for(const r of plan.openings.slice(1)){const b=r.b,H=b.hi-b.lo;for(const f of [-.26,0,.26])for(const q of [.14,.27,.39])probes.push({x:b.x+b.w*f,y:b.lo+H*q});}
 const before=probes.map(p=>hits(p.x,p.y));patch.setEnabled(true);
 for(let i=0;i<probes.length;i++){const p=probes[i],a=before[i],b=hits(p.x,p.y),nv=opaque(a),cv=opaque(b);if(nv?.object===plan.shadow)covered++;
 if(cv?.object!==plan.shadow)cleared++;if(a[0].object===b[0].object&&Math.abs(a[0].distance-b[0].distance)<1e-6&&b[0].object.material.userData.palaceGlassV37)glass++;
 if(cv&&cv?.object!==plan.shadow)preserve++;else examples.push({p,native:nv?.object?.material?.color?.getHexString(),candidate:cv?.object?.material?.color?.getHexString()});
 }
 console.log('normal native aperture rays',{total:probes.length,covered,cleared,glass,preserve,examples:examples.slice(0,6)});
 assert.equal(covered,66);assert.equal(cleared,81);assert.equal(glass,81);
});
test('translated rays preserve glass first, expose lower display, and do not perforate upper darkness or solid neighboring wall',()=>{
 const probes=[];for(const r of plan.openings.slice(1)){let b=r.b,H=b.hi-b.lo;for(const dx of [-.18,.18])for(const f of [-.25,.25])probes.push({x:b.x+b.w*f,y:b.lo+H*.28,dx});}
 const outside=plan.openings.slice(1).flatMap(r=>[{x:r.b.x,y:r.b.lo+(r.b.hi-r.b.lo)*.72,dx:0},{x:r.maxX+.17,y:r.b.lo+1.3,dx:0}]);
 patch.setEnabled(false);const before=probes.map(p=>hits(p.x,p.y,p.dx)),out=outside.map(p=>hits(p.x,p.y,p.dx));
 patch.setEnabled(true);let exposed=0,sameGlass=0,all=0;
 for(let i=0;i<probes.length;i++){const p=probes[i],a=before[i],b=hits(p.x,p.y,p.dx);if(a[0]?.object===b[0]?.object&&Math.abs(a[0].distance-b[0].distance)<1e-6)sameGlass++;
 if(opaque(b)?.object!==plan.shadow)exposed++;}
 for(let i=0;i<outside.length;i++){const p=outside[i],a=out[i],b=hits(p.x,p.y,p.dx);assert.equal(a[0]?.object,b[0]?.object);assert(Math.abs(a[0].distance-b[0].distance)<1e-6);all++;}
 console.log('translated and unaffected native rays',{translated:probes.length,sameGlass,exposed,unchangedOutside:all});
 assert.equal(sameGlass,probes.length);assert.equal(exposed,probes.length);
});
test('material partitions preserve exact paper positions and off/day/dispose original references; no changed facade source materials',()=>{
 const paper=orig.find(v=>v.m.color?.getHexString()==='bdb9a8');assert(Array.isArray(paper.o.material));assert.deepEqual(paper.o.geometry.attributes.position.array,paper.g.attributes.position.array);
 assert.equal(paper.o.geometry.groups.reduce((s,g)=>s+g.count,0),paper.g.attributes.position.count);assert.equal(paper.o.material.length,2);
 for(const a of orig)if(![plan.shadow,paper.o].includes(a.o))assert.equal(a.o.geometry,a.g);
 patch.setMode('day');assert(!patch.group.visible);assert.equal(sig(),initial);
 patch.setMode('dusk');assert(patch.group.visible);patch.setGain(0);assert.equal(sig(),initial);patch.setGain(1);assert(patch.group.visible);
 patch.setMode('night');assert(paper.o.material[0].emissiveIntensity>2);
 patch.dispose();assert.equal(sig(),initial);for(const a of orig){assert.equal(a.o.geometry,a.g);assert.equal(a.o.material,a.m);}
 factory.dispose();
});
