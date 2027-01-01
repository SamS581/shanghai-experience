import test from 'node:test';import assert from 'node:assert/strict';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV39} from './peace-hotel-reflection-v39.js';
import {createPeaceHotelV41} from './peace-hotel-reflection-v41.js';
import {hotelFacadePlan,HOTEL_EDGE_EVIDENCE as source} from './nanjing-hotel-approach-v41.js';
import {preparePalaceV37,palaceBandWeight,PALACE_TILE} from './palace-surface-v39.js';
const scene=new T.Scene(),up=new T.Vector3(0,1,0),A=worldEN(...source.palace.fromEN),B=worldEN(...source.palace.toEN),u=B.clone().sub(A).normalize(),n=u.clone().cross(up),L=A.distanceTo(B),opts={detail:true,block3:true,frontage10:true};
const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const makeCtrl=()=>preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}});const ctrl=makeCtrl();
let a,b,study;
function local(v){const d=v.clone().sub(A);return [d.dot(u),d.y,d.dot(n)];}
function world(x,y,z){return A.clone().addScaledVector(u,x).addScaledVector(up,y).addScaledVector(n,z)}
function digest(group){let count=0,records=[];for(const o of group.children){if(!o.isMesh)continue;let tag=o.material.userData.heritageMaterial??o.material.type,p=o.geometry.attributes.position.array,hh=crypto.createHash('sha256'),ntri=0;for(let i=0;i<p.length;i+=9){let v=new T.Vector3((p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3),[x,y,z]=local(v);if(x>=-1.0&&x<=L+1.0&&y>=-.1&&y<=5.25&&z>=-1.7&&z<=.15)continue;hh.update(Buffer.from(p.buffer,p.byteOffset+i*4,36));count++;ntri++;}if(ntri)records.push(tag+':'+ntri+':'+hh.digest('hex'));}const sorted=records.sort();return {count,digest:crypto.createHash('sha256').update(sorted.join('|')).digest('hex'),records:sorted};}
test('all native geometry outside bounded Palace retail recesses exact',()=>{
 assert(PALACE_TILE.h>.06&&PALACE_TILE.h<.09);assert(palaceBandWeight(9.715)>.99&&palaceBandWeight(7.5)<.01);
 const old=createPeaceHotelV39({scene,useLocalProbe:false,palaceControl:makeCtrl(),upperHR3:true});
 a=createHeritage(scene,{...opts,nanjingHotelStudy:old.factory});
 study=createPeaceHotelV41({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true});
 b=createHeritage(scene,{...opts,nanjingHotelStudy:study.factory});
 const da=digest(a),db=digest(b);console.log('outside',da.count,da.digest,db.count,db.digest,'onlyA',da.records.filter(x=>!db.records.includes(x)).slice(0,5),'onlyB',db.records.filter(x=>!da.records.includes(x)).slice(0,5));assert.deepEqual(da,db);
 assert.equal(b.userData.nanjingHotelAudit.palaceV37.materialCount,4);
 const pal=b.userData.nanjingHotelAudit.targetFaces.find(x=>x.kind==='palace');assert.equal(pal.upperOpenings,72);assert.equal(pal.profiledReturns,24);
 assert.equal(b.userData.nanjingHotelAudit.palaceRetailV41.retail,10);assert.equal(b.userData.nanjingHotelAudit.palaceRetailV41.grilleHoles,60);scene.updateMatrixWorld(true);
});
test('10 source-pattern retail apertures retain native ray recess, preexisting unrelated obstruction separate',()=>{
 const plan=hotelFacadePlan('palace',L),ray=new T.Raycaster();let valid=0,preexisting=0;
 for(const o of plan.retail){let z=[];for(const group of [a,b]){ray.set(world(o.x+o.w*.11,o.lo+(o.hi-o.lo)*.35,2.1),n.clone().negate());let hit=ray.intersectObject(group,true)[0];assert(hit);z.push(local(hit.point)[2]);}
 if(z[0]>-.1){assert(Math.abs(z[0]-z[1])<.001,JSON.stringify({oldOcclusion:z}));preexisting++;}
 else{assert(z[1]<-.1&&z[1]>-1.5,JSON.stringify({x:o.x,beforeAfter:z}));valid++;}
 }console.log({validRetailRecesses:valid,unchangedPreexistingOcclusions:preexisting});assert.equal(valid+preexisting,10);assert(valid>=8);scene.remove(a);
});
test('source-sized tile materials and glass reflection exact reversible state',()=>{
 const glass=b.children.find(x=>x.material.userData.palaceGlassV37);assert(glass);assert(glass.material.transparent);assert.equal(glass.material.depthWrite,false);ctrl.setEnabled(false);assert(!ctrl.audit().enabled);ctrl.setEnabled(true);assert(ctrl.audit().enabled);study.dispose();
});
