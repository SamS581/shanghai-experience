import test from 'node:test';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelHR2B} from './peace-hotel-reflection-hr2b.js';
import {createPeaceHotelV37} from './peace-hotel-reflection-v37.js';
import {hotelFacadePlan,HOTEL_EDGE_EVIDENCE as source} from './nanjing-hotel-approach-v37.js';
import {preparePalaceV37,palaceBandWeight,PALACE_TILE} from './palace-surface-v37.js';
const scene=new T.Scene(),up=new T.Vector3(0,1,0),A=worldEN(...source.palace.fromEN),B=worldEN(...source.palace.toEN),u=B.clone().sub(A).normalize(),n=u.clone().cross(up),L=A.distanceTo(B),opts={detail:true,block3:true,frontage10:true};
const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}});
let a,b,study;
function local(v){const d=v.clone().sub(A);return [d.dot(u),d.y,d.dot(n)];}
function world(x,y,z){return A.clone().addScaledVector(u,x).addScaledVector(up,y).addScaledVector(n,z)}
function digest(group){let count=0,records=[];for(const o of group.children){if(!o.isMesh)continue;let tag=o.material.userData.heritageMaterial??o.material.type,p=o.geometry.attributes.position.array,hh=crypto.createHash('sha256'),ntri=0;for(let i=0;i<p.length;i+=9){let v=new T.Vector3((p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3),[x,y,z]=local(v);if(x>=-1.0&&x<=L+1.0&&y>=4.75&&y<=32.0&&z>=-1.7&&z<=2.0)continue;hh.update(Buffer.from(p.buffer,p.byteOffset+i*4,36));count++;ntri++;}if(ntri)records.push(tag+':'+ntri+':'+hh.digest('hex'));}const sorted=records.sort();return {count,digest:crypto.createHash('sha256').update(sorted.join('|')).digest('hex'),records:sorted};}
test('source interval and all existing geometry outside bounded Palace upper envelope',()=>{
 assert(PALACE_TILE.h>.06&&PALACE_TILE.h<.09);assert(palaceBandWeight(9.715)>.99&&palaceBandWeight(7.5)<.01);
 const old=createPeaceHotelHR2B({scene,useLocalProbe:false});
 a=createHeritage(scene,{...opts,nanjingHotelStudy:old.factory});
 study=createPeaceHotelV37({scene,useLocalProbe:false,palaceControl:ctrl});
 b=createHeritage(scene,{...opts,nanjingHotelStudy:study.factory});
 const da=digest(a),db=digest(b);console.log('outside',da.count,da.digest,db.count,db.digest,'onlyA',da.records.filter(x=>!db.records.includes(x)).slice(0,5),'onlyB',db.records.filter(x=>!da.records.includes(x)).slice(0,5));assert.deepEqual(da,db);
 assert.equal(b.userData.nanjingHotelAudit.palaceV37.materialCount,4);
 const pal=b.userData.nanjingHotelAudit.targetFaces.find(x=>x.kind==='palace');assert.equal(pal.upperOpenings,72);assert.equal(pal.profiledReturns,24);
 scene.remove(a);scene.updateMatrixWorld(true);
});
test('all 24 newly profiled window openings still have native original recess, no intrusion',()=>{
 const plan=hotelFacadePlan('palace',L),ray=new T.Raycaster();let probes=[];
 for(const bay of plan.bays.filter(x=>![6,7,10,11].includes(x.i)))for(const [lo,h] of [[6.03,2.77],[10.61,2.82],[15.20,2.78]]){ray.set(world(bay.x+bay.w*.19,lo+h*.45,2.1),n.clone().negate());let hit=ray.intersectObject(b,true)[0];assert(hit);let z=local(hit.point)[2];probes.push(z);assert(z<-.15&&z>-1.7,JSON.stringify({bay:bay.i,lo,z}));}
 console.log('native apertures',probes.length,Math.min(...probes),Math.max(...probes));assert.equal(probes.length,24);
});
test('source-sized tile materials and glass reflection exact reversible state',()=>{
 const glass=b.children.find(x=>x.material.userData.palaceGlassV37);assert(glass);assert(glass.material.transparent);assert.equal(glass.material.depthWrite,false);ctrl.setEnabled(false);assert(!ctrl.audit().enabled);ctrl.setEnabled(true);assert(ctrl.audit().enabled);study.dispose();
});
