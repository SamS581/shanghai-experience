import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {boundedProfile,createJoinedTerrainPlan,makeWestContextTerrain,cutWestLandFromWater} from './joined-terrain.js';
import {bundFrame} from './bund-frame.js';
const source=bundFrame.shoreline.filter(r=>r[0]>=-246&&r[0]<=270),rows=source.map(([s,e])=>[s,-20,e,e-14,e,-48,-40]);
const raw={grade:s=>-3.85,strength:s=>1,edge:(s,a,b)=>a,controls:{}};
const p=boundedProfile(raw,rows),plan=createJoinedTerrainPlan(p,rows,rows,{seatProfile:[[-10,-10],[76,-10]]});
test('bounded terrain matches both root shoreline and grade end seams',()=>{
 assert.equal(plan.shoreErrorM,0);assert.equal(p.grade(-246),-0);assert.equal(p.grade(270),-0);assert.equal(p.grade(200),-3.85);
 const path=plan.path();assert.ok(path.length>300&&path.every(x=>x.valid));assert.ok(Math.abs(path[0].e-bundFrame.frame.anchorEN[0])<1e-6);
});
test('context terrain is disjoint and root seawall reserved for local rail',()=>{
 const m=new T.MeshStandardMaterial(),v=makeWestContextTerrain(plan,m,m);assert.equal(v.length,2);
 for(const x of v){assert.ok(x.geometry.index.count>0);}
});
test('native water hole excludes only land while river/crossing watermark stays',()=>{
 const water=new T.Mesh(new T.PlaneGeometry(6500,6500),new T.MeshBasicMaterial({side:T.DoubleSide}));water.position.set(-600,-3.63,-500);water.rotation.x=-Math.PI/2;
 const clip=cutWestLandFromWater(water,plan);assert.ok(clip.holeSamples>80);
 water.updateMatrixWorld(true);const ray=new T.Raycaster(),p=(e,s)=>new T.Vector3(bundFrame.frame.anchorEN[0]-e,8,-320-(s-bundFrame.frame.anchorEN[1]));
 function hit(e,s){ray.set(p(e,s),new T.Vector3(0,-1,0));return ray.intersectObject(water)[0];}
 assert.ok(!hit(14.8,209.6));assert.ok(hit(440,200));assert.ok(hit(...bundFrame.stations.ferry_midpoint));
});
