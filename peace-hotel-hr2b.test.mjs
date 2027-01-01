import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as T from 'three';
import {createHeritage,worldEN} from './heritage-geometry-hn1.js';
import {createNanjingHotelApproach,hotelFacadePlan,HOTEL_EDGE_EVIDENCE as source} from './nanjing-hotel-approach.js';
import {createPeaceHotelHR2B} from './peace-hotel-reflection-hr2b.js';
const scene=new T.Scene(),up=new T.Vector3(0,1,0),A=worldEN(...source.peace.fromEN),B=worldEN(...source.peace.toEN),u=B.clone().sub(A).normalize(),n=u.clone().cross(up),L=A.distanceTo(B);
const opts={detail:true,block3:true,frontage10:true};
function local(v){const d=v.clone().sub(A);return [d.dot(u),d.y,d.dot(n)]}
function world(x,y,z){return A.clone().addScaledVector(u,x).addScaledVector(up,y).addScaledVector(n,z)}
function digest(group){let h=crypto.createHash('sha256'),count=0,by={};for(const o of group.children){if(!o.isMesh)continue;let tag=o.material.userData.heritageMaterial??o.material.type;let p=o.geometry.attributes.position.array;let hh=by[tag]||crypto.createHash('sha256');by[tag]=hh;for(let i=0;i<p.length;i+=9){let v=new T.Vector3((p[i]+p[i+3]+p[i+6])/3,(p[i+1]+p[i+4]+p[i+7])/3,(p[i+2]+p[i+5]+p[i+8])/3),[x,y,z]=local(v);if(x>=-1.0&&x<=L+1.0&&y>=-.3&&y<=8.65&&z>=-1.70&&z<=3.0)continue;hh.update(Buffer.from(p.buffer,p.byteOffset+i*4,36));count++;}}for(let k of Object.keys(by).sort()){const d=by[k].digest('hex');if(d===crypto.createHash('sha256').digest('hex'))continue;h.update(k);h.update(d)}return {count,digest:h.digest('hex')};}
let a,b,study;
test('HR2 exact HN1 outer-target triangles preserved, source anchor and clock count',()=>{
 a=createHeritage(scene,{...opts,nanjingHotelStudy:createNanjingHotelApproach});study=createPeaceHotelHR2B({scene,useLocalProbe:false});
 b=createHeritage(scene,{...opts,nanjingHotelStudy:study.factory});
 const da=digest(a),db=digest(b);console.log('outside',da,db);assert.deepEqual(da,db);
 const audit=b.userData.nanjingHotelAudit.hr2;assert.equal(audit.retail,19);assert.equal(audit.portals,3);assert.equal(audit.clockAnchors.length,1);assert.equal(audit.rectifiedEnglishWidthFraction,.365);
 assert(study.getProbeAnchor());scene.remove(a);scene.updateMatrixWorld(true);
});
test('all twenty-two actual Peace lower openings retain a recessed native surface, walking strip unchanged',()=>{
 assert(b);const plan=hotelFacadePlan('peace',L),ray=new T.Raycaster();let probes=[];
 for(let o of plan.ground){ray.set(world(o.x+o.w*.17,1.87,2.95),n.clone().negate());let hit=ray.intersectObject(b,true)[0];assert(hit);let z=local(hit.point)[2];probes.push(z);assert(z<-.035&&z>-1.6,JSON.stringify({x:o.x,z}));}
 let max=-Infinity,count=0;for(let o of b.children){if(!o.material.userData.hn1Material)continue;let p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){let [x,y,z]=local(new T.Vector3().fromBufferAttribute(p,i));if(x<-.5||x>L+.5||y>2.65||z<-1.7||z>2.6)continue;max=Math.max(max,z);count++;}}
 console.log('native apertures',probes.length,'max low outward',max,'vertices',count);assert.equal(probes.length,22);assert(max<.9);
});
test('actual HR2 reflective material and bounded mood-aware lamps, no selected probe until renderer',()=>{
 const g=b.children.find(o=>o.material.userData.hr2Glass);assert(g);assert.equal(g.material.depthWrite,false);assert.equal(g.material.transparent,true);assert.equal(g.material.roughness,.105);assert.equal(scene.children.filter(o=>o.isPointLight&&o.name.startsWith('HR2')).length,3);
 b.userData.setNanjingHotelMode('day');assert(scene.children.filter(o=>o.isPointLight).every(o=>o.intensity===0));
 b.userData.setNanjingHotelMode('dusk');assert(scene.children.filter(o=>o.isPointLight).every(o=>o.intensity>0));assert(study.refreshProbe(null,'dusk').sharedSceneEnvironment);study.dispose();
});
