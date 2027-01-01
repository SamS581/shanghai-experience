import test from 'node:test';
import assert from 'node:assert/strict';
import {createStreetProfile} from './heritage-street.js';
const c={centralGuard:[[-10,-4,-2,1.25],[76,5,-1.8,1.25]],roadRows:[[-40,-50,-35,-3.4],[160,-30,-16,-3.4]],southCamera:[[45,2.05,194],[59,2.13,229]],trees:[{group:'southern',center:[29,-3.4,163],radius:2},{group:'southern',center:[23,-3.4,166],radius:2}]};
test('near-field grade translates the old local upper-deck datum, no whole-scene shift',()=>{
 const p=createStreetProfile(c,true);
 assert.equal(p.grade(-80),0);assert.equal(p.grade(101),0);assert.ok(p.grade(0)<-1&&p.grade(0)>-2);
 assert.ok(p.grade(194)<-3.7&&p.grade(194)>-4.1);
});
test('refined southern edge protects neighboring candidate crowns, with minimum promenade width',()=>{
 const p=createStreetProfile(c,true);
 assert.ok(p.edge(166,22,45)>=32);assert.ok(p.edge(166,22,32)<=28.2);
});
import * as T from 'three';
import {rimSeparationM,addCapturedPlazaFeature} from './heritage-plaza.js';
test('capture-era feature can be disabled; old tilted rim fit is mathematically verified',()=>{
 const scene=new T.Scene();assert.equal(addCapturedPlazaFeature(scene,null,null,{enabled:false}),null);assert.equal(scene.children.length,0);
 const b={topRingCenterWorldM:[0,1.7,0],lowerRingHeightM:.4,topRadiusM:3.6,lowerRadiusM:3.5,topRimPlaneSlopeXZ:[.12,.06],lowerRimPlaneSlopeXZ:[.28,.13]};
 b.minimumRimSeparationM=rimSeparationM(b);assert.ok(b.minimumRimSeparationM>.3);
 assert.throws(()=>addCapturedPlazaFeature(scene,{bowl:{...b,minimumRimSeparationM:99},surround:{corroboratedVoxelCenters:1}},{oldDeck:()=>0},{enabled:true}),/rim separation/);
 const result=addCapturedPlazaFeature(scene,{bowl:b,surround:{corroboratedVoxelCenters:133}},{oldDeck:()=>0},{enabled:true});assert.ok(result.group.children.length>15);assert.equal(result.stats.temporary,true);
});
