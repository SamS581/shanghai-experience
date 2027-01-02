import {rayToNativeFacePixel} from './native-storefront-probe-depth-r188.js';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';import {preparePalaceV37} from '../palace-surface-v39.js';import {customs13} from '../.slice-c13/customs13.js';import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';import {boundedProfile} from '../joined-terrain.js';import {hotelFacadePlan} from '../nanjing-hotel-approach-v42.js';import {localReflectionHit,installLocalFacadeReflection} from '../heritage-local-reflection-v46.js';
import pins from '../reference/local-reflection-v46-pins.json' with {type:'json'};import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
const out=process.argv[2];if(!out)throw Error('usage native reflection report dir');
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);

// Offline probe planning, not color/radiance capture. Use actual opaque native
// source geometry; prior predicted opposite depth is only a target for validation.
const input=JSON.parse(fs.readFileSync(path.join(out,'native-reflection-gates.json'),'utf8'));
const opaque=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.material.opacity>=.95&&o.material.userData.heritageMaterial!=='shadow');
const V=a=>new T.Vector3(...a),ray=new T.Raycaster(),map=Object.fromEntries(pins.rows.map(x=>[x.kind,x]));
function firstHit(from,to,near=.018,extra=.45){const d=to.clone().sub(from),len=d.length();ray.set(from,d.normalize());ray.near=near;ray.far=len+extra;return ray.intersectObjects(opaque,false)[0]??null;}
const truths=[],rejects=[];
for(const v of input.actualSourceProjectedReflectionRays)for(const sample of v.acceptedRays){
 const P=V(sample.target),H=V(sample.opposite),hit=firstHit(P,H);
 // Conservative test: expected bounded opposite surface must be the first actual
 // opaque geometry along the reflected ray. Do not silently skip intervening hits.
 const err=hit?.point.distanceTo(H)??Infinity;
 if(!hit||err>.45){rejects.push({view:v.label,source:sample.kind,error:Number.isFinite(err)?err:null});continue;}
 truths.push({view:v.label,source:sample.kind,from:P,actual:hit.point.clone(),mesh:hit.object,face:hit.faceIndex,error:err});
}
const pinnedWitnessOnly=process.argv.includes('--pinned-witness-only');
const plans=pinnedWitnessOnly?JSON.parse(fs.readFileSync(path.join(out,'native-probe-anchor-plan.json'),'utf8')).plans:[];
for(const kind of pinnedWitnessOnly?[]:['peace','palace']){
 const f=map[kind],origin=V(f.origin),U=V(f.u),N=V(f.n),samples=truths.filter(t=>t.source===kind),xs=samples.map(t=>t.from.clone().sub(origin).dot(U));
 if(!samples.length)throw Error('No actual opposite hits for '+kind);
 const candidates=[];
 for(let x=Math.max(3,Math.floor(Math.min(...xs)/8)*8);x<=Math.min(f.length-3,Math.ceil(Math.max(...xs)/8)*8);x+=8){
  // The capture point is on the outside of its source frontage, not inside glazing.
  const A=origin.clone().addScaledVector(U,x).addScaledVector(N,.75);A.y=f.grade+3.1;
  let clearance=Infinity;
  for(const d of [U,U.clone().negate(),N,N.clone().negate(),new T.Vector3(0,1,0),new T.Vector3(0,-1,0)]){const h=firstHit(A,A.clone().addScaledVector(d,.22),0,.0);if(h)clearance=Math.min(clearance,h.distance);}
  if(clearance<.22)continue;
  const matches=[];for(let i=0;i<samples.length;i++){
   const h=samples[i],s=h.from.clone().sub(origin).dot(U);
   if(Math.abs(s-x)>20)continue; // intentionally bounded source span
   const test=firstHit(A,h.actual,.018,.12);
   if(test&&test.object===h.mesh&&test.point.distanceTo(h.actual)<.10)matches.push(i);
  }
  candidates.push({x,anchor:A.toArray(),coverage:matches.length,sourceSpan:[Math.max(0,x-20),Math.min(f.length,x+20)],matches,clearanceM:Number.isFinite(clearance)?clearance:.22});
 }
 candidates.sort((a,b)=>b.coverage-a.coverage||a.x-b.x);
 if(!candidates.length||!candidates[0].matches.length)throw Error('No conservative probe candidate '+kind);
 const selected=[candidates[0]];
 for(const c of candidates){if(Math.abs(c.x-selected[0].x)<12)continue;const gain=c.matches.filter(x=>!selected[0].matches.includes(x)).length;if(gain>=Math.max(4,Math.ceil(samples.length*.15))){selected.push(c);break;}}
 plans.push({kind,actualOppositeSamples:samples.length,actualRange:[Math.min(...xs),Math.max(...xs)],candidates,selected,matchedUnique:new Set(selected.flatMap(c=>c.matches)).size});
}
// Exact nearest-pixel native witness preflight for the first actual Palace
// capture, at both candidate resolutions. Opposite source mesh identity
// and 0.10 m anchor correspondence must still hold after angular sampling.
const firstPlan=plans.find(p=>p.kind==='palace').selected[0],palaceTruth=truths.filter(t=>t.source==='palace'),anchor=V(firstPlan.anchor),witnessChecks={};
for(const size of [256,512]){
 const checks=[];
 for(const index of firstPlan.matches){
  const item=palaceTruth[index];
  const p=rayToNativeFacePixel(item.actual.clone().sub(anchor),size);
  ray.set(anchor,p.direction);ray.near=.08;ray.far=160;
  const hit=ray.intersectObjects(opaque,false)[0];
  const error=hit?.point.distanceTo(item.actual)??Infinity;
  if(!hit||hit.object!==item.mesh||error>.35)continue;
  checks.push({view:item.view,face:p.face,x:p.pixelX,y:p.pixelY,direction:p.direction.toArray(),expectedDepthM:hit.distance,point:hit.point.toArray(),predictedSourceMismatchM:error});
 }
 witnessChecks[size]=checks;
}
fs.writeFileSync(path.join(out,'native-probe-palace-depth-witness.json'),JSON.stringify({anchor:firstPlan.anchor,sourceSpan:firstPlan.sourceSpan,witnessChecks,limits:'Actual full-scene native color/depth must independently pass closest source witness. This preflight uses native opaque heritage only; intervening full-scene objects may invalidate witness and must never be treated as support.'},null,2));
const report={schema:1,sourceRoot:'b6bed0521bf5c1bd2d662c67da7180b3652d135d',priorAccepted:input.actualSourceProjectedReflectionRays.reduce((n,r)=>n+r.acceptedRays.length,0),trueFirstOppositeHits:truths.length,rejects,plans,limits:'Native geometric anchor test only. Predicted opposite depths must match first actual opaque hit within .45m; selected anchor ray must match mesh and point within .10m, source bounded ±20m. Does not establish all visible pixels, actual material response, probe color, overlap, translated view fidelity, performance or shader parity.'};
if(!pinnedWitnessOnly)fs.writeFileSync(path.join(out,'native-probe-anchor-plan.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({prior:report.priorAccepted,actual:truths.length,plans:plans.map(p=>({kind:p.kind,samples:p.actualOppositeSamples,matched:p.matchedUnique,selected:p.selected.map(c=>({anchor:c.anchor,x:c.x,coverage:c.coverage,sourceSpan:c.sourceSpan}))}))},null,2));
