import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import * as T from 'three'
import {createHeritage as base,worldEN} from './heritage-geometry-base.js'
import {createHeritage as candidate} from './heritage-geometry-hn1.js'
import {hotelFacadePlan,matchHotelApproach,HOTEL_EDGE_EVIDENCE as data,createNanjingHotelApproach} from './nanjing-hotel-approach.js'
const up=new T.Vector3(0,1,0),opts={detail:true,block3:true,frontage10:true};
function basis(kind){let o=data[kind],A=worldEN(...o.fromEN),B=worldEN(...o.toEN),u=B.clone().sub(A).normalize(),n=u.clone().cross(up),L=A.distanceTo(B);return {A,B,u,n,L}}
function local(v,f){let d=v.clone().sub(f.A);return [d.dot(f.u),d.y,d.dot(f.n)]}
function world(f,x,y,z){return f.A.clone().addScaledVector(f.u,x).addScaledVector(up,y).addScaledVector(f.n,z)}
const ps=basis('peace'),pa=basis('palace');
const home=kind=>kind==='peace'?ps:pa;
const plans=['peace','palace'].map(kind=>({kind,...hotelFacadePlan(kind,home(kind).L)}));
test('exact source IDs, 3 documented canopies, source-plan offsets and 12 palace upper axes',()=>{
 assert.equal(matchHotelApproach('177998986',4).edge,4);assert.equal(matchHotelApproach('177998982',27).edge,27);
 assert.equal(matchHotelApproach('177998986',6),null);assert.equal(matchHotelApproach('178407318',4),null);
 assert(Math.abs(ps.L-133.3842119593)<1e-8);assert(Math.abs(pa.L-69.9678161729)<1e-8);
 assert.equal(plans[0].portals.length,3);assert.equal(plans[0].channels.length,63);assert.equal(plans[1].bays.length,12);
 for(let {ground} of plans)for(let i=1;i<ground.length;i++)assert(ground[i].x-ground[i].w/2>ground[i-1].x+ground[i-1].w/2-.0001)
 assert.deepEqual(plans[0].portals.map(p=>Math.round(p.x*100)/100),[39.74,64.35,88.97]);
})
// Compare actual complete geometry outside a conservative bounded target
// prism. Coordinate/mat identity unchanged apart from exact two face walls.
function digestOutside(group,fOnly=false){
 let hash=crypto.createHash('sha256'),n=0;let byTag={};
 for(let o of group.children){if(!o.isMesh||o.material.userData.hn1Material)continue;let tag=o.material.userData.heritageMaterial??o.material.type;let h=byTag[tag]||crypto.createHash('sha256');byTag[tag]=h;let p=o.geometry.attributes.position.array;
  for(let i=0;i<p.length;i+=9){let x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3;let V=new T.Vector3(x,y,z),target=[ps,pa].some(f=>{let [a,b,c]=local(V,f);return a>=-.95&&a<=f.L+.95&&c>=-1.6&&c<=2.9&&b>=-.30&&b<=45});
   if(target)continue;h.update(Buffer.from(p.buffer,p.byteOffset+i*4,36));n++;
  }
 }for(let k of Object.keys(byTag).sort()){hash.update(k);hash.update(byTag[k].digest('hex'))}return {n,digest:hash.digest('hex')}
}
let model;
test('exact native outside-target geometry preserved',()=>{
 let S=new T.Scene(),old=base(S,opts);model=candidate(S,{...opts,nanjingHotelStudy:createNanjingHotelApproach});let a=digestOutside(old),b=digestOutside(model);console.log('outside native geometry',a,b);
 assert.deepEqual(a,b);assert.equal(model.userData.nanjingHotelAudit.targetFaces.length,2);
 S.remove(old);S.updateMatrixWorld(true);
})
test('actual native aperture rays and body-space clearance on both Nanjing faces',()=>{
 assert(model);let R=new T.Raycaster(),probes=[];
 for(let {kind,ground} of plans){let f=home(kind);for(let o of ground){let p=world(f,o.x+o.w*.17,1.87,2.95);R.set(p,f.n.clone().negate());let hit=R.intersectObject(model,true)[0];let depth=hit?local(hit.point,f)[2]:null;probes.push({kind,x:o.x,portal:o.portal||false,depth});
  assert(hit&&depth<-.035&&depth> -1.6,`aperture has no actual recessed first hit ${kind} x=${o.x} depth=${depth}`);
 }
 }
 let count=0,maxLow=-Infinity;for(let o of model.children){if(!o.material.userData.hn1Material)continue;let p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){let v=new T.Vector3().fromBufferAttribute(p,i);if(v.y>2.65)continue;let f=[ps,pa].sort((a,b)=>Math.abs(local(v,a)[2])-Math.abs(local(v,b)[2]))[0],x=local(v,f);if(x[0]<-.5||x[0]>f.L+.5)continue;maxLow=Math.max(maxLow,x[2]);count++;}}
 console.log('recess rays',probes.length,'max low protrusion',maxLow,'vertices',count);assert(maxLow<.9,'low obstruction intrudes past reserved street edge');
})
test('mode setter exists and explicit off/on policy',()=>{assert.equal(typeof model.userData.setNanjingHotelMode,'function');model.userData.setNanjingHotelMode('day');model.userData.setNanjingHotelMode('dusk');model.userData.setNanjingHotelMode('night');})
