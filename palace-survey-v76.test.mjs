import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';
import {preparePalaceV37} from './palace-surface-v39.js';
import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import {palaceSurveyHeightV76,palaceSurveyPlanV76,PALACE_SURVEY_V76} from './palace-survey-v76.js';
import {hotelFacadePlan} from './nanjing-hotel-approach-v42.js';
test('exact source drawing-normalized six rectangular, two small flanks, central arch, five large western arch openings',()=>{
 let p=palaceSurveyPlanV76(69.9678161728662);assert.equal(p.retail.length,6);assert.equal(p.west.length,5);assert.equal(p.flank.length,2);assert.equal(p.bays.length,14);assert.equal(p.ground.length,14);
 assert(p.portal.x>35&&p.portal.x<37);assert(p.west.every(o=>o.shape==='arch'&&!o.retail));assert(p.retail.every(o=>o.shape==='rect'));
 assert.throws(()=>palaceSurveyPlanV76(70.1));let pre=hotelFacadePlan('palace',69.9678161728662);assert.equal(pre.retail.length,10);
 assert(p.ground.every((g,i)=>!i||g.x-g.w/2>p.ground[i-1].x+p.ground[i-1].w/2));
 let min=Infinity,max=0;for(let y=0;y<35;y+=.002){let a=palaceSurveyHeightV76(y);min=Math.min(min,a.slope);max=Math.max(max,a.slope);assert(a.slope>0);}
 PALACE_SURVEY_V76.legacyBandM.forEach((v,i)=>assert(Math.abs(palaceSurveyHeightV76(v).y-PALACE_SURVEY_V76.candidateBandM[i])<1e-10));
 assert.equal(palaceSurveyHeightV76(33.2).y,33.2);console.log(JSON.stringify({profileDerivativeRange:[min,max],rectangular:6,westArches:5,sideArches:2,central:1,oldPortalX:pre.portal.x,newPortalX:p.portal.x}));
});
const sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
function build(survey){
 let scene=new T.Scene(),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),factory=createPeaceHotelV42({scene,useLocalProbe:false,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceControl:ctrl,palaceSurveyV76:survey});
 const hash=new Map(),cnt=new Map();const hook=(id,m,g)=>{if(!id)throw Error('Missing native building tag');if(!hash.has(id))hash.set(id,crypto.createHash('sha256'));const h=hash.get(id);h.update(m.userData.heritageMaterial??m.type);for(const k of Object.keys(g.attributes).sort()){const a=g.attributes[k];h.update(k).update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));}cnt.set(id,(cnt.get(id)||0)+g.attributes.position.count/3);};
 let native=createHeritage(scene,{detail:true,block3:true,frontage10:true,nanjingHotelStudy:factory.factory,groundElevation:()=>0,palaceSurveyV76:survey,buildingProofHook:hook});
 let audit=native.userData.nanjingHotelAudit,pc=applyPalaceCornerPC1Core(native,{worldEN,grade:0,h:survey?palaceSurveyHeightV76(28.65).y+.05:28.7});
 return {scene,native,audit,pc,hash:Object.fromEntries([...hash].map(([k,v])=>[k,v.digest('hex')])),cnt:Object.fromEntries(cnt)};
}
test('construction candidate preserves every other building source attribute and native exact shadow repair; changed openings occur in physical geometry',()=>{
 let a=build(false),b=build(true),p=b.audit.targetFaces.find(t=>t.kind==='palace');assert(p.engineeringSurveyV76);assert.equal(p.retail,6);assert.equal(p.westArches,5);assert.equal(p.centralFlankArches,2);assert.equal(p.upperBays,14);
 for(let [k,v]of Object.entries(a.hash)){if(k!=='177998982'){assert.equal(b.hash[k],v,k);assert.equal(a.cnt[k],b.cnt[k],k)}}assert.notEqual(b.hash['177998982'],a.hash['177998982']);assert(b.pc.applied&&a.pc.applied);assert.equal(b.audit.palaceRetailV41.retail,6);assert.equal(b.audit.palaceRetailV41.grilleHoles,36);
 // Native transformed geometry ordinary raycast; all physical wall openings remain uncluttered by source generic shadow.
 const A=worldEN(-85.93,-119.46),B=worldEN(-154.2,-104.14),u=B.clone().sub(A).normalize(),n=u.clone().cross(new T.Vector3(0,1,0));const W=(x,y,z)=>A.clone().addScaledVector(u,x).addScaledVector(new T.Vector3(0,1,0),palaceSurveyHeightV76(y).y).addScaledVector(n,z),ray=new T.Raycaster();
 const expected=p.groundOpenings.filter(o=>o.retail||o.westArch);b.scene.updateMatrixWorld(true);let passes=0,arch=0,rect=0;
 for(let o of expected){let y=(o.lo+o.hi)/2-.22,x=o.x+.20,origin=W(x,y,1.3);ray.set(origin,n.clone().negate());ray.far=3;let hits=ray.intersectObject(b.native,true);assert(hits.length>0,JSON.stringify(o));let hit=hits[0],local=hit.point.clone().sub(A).dot(n);assert(local<-.32,JSON.stringify({o,hit:hit.object.material.userData,local}));if(o.westArch)arch++;else rect++;passes++;}
 assert.equal(rect,6);assert.equal(arch,5);console.log(JSON.stringify({beforePalaceTriangles:a.cnt['177998982'],afterPalaceTriangles:b.cnt['177998982'],unrelatedBuildingCount:Object.keys(a.hash).length-1,nativeApertureRays:passes,cornerRepairVertices:b.pc.changedVertices,groundOpenings:p.groundOpenings}));
});
