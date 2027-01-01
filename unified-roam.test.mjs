import test from 'node:test';import assert from 'node:assert/strict';
import {headingVector,normalizedInput,deckEnvelope,guideTarget,createRoamController,WALK_SPEED_MPS} from './unified-roam.js';
const terrainPlan={routeStart:0,routeEnd:20,clearance(e,s){return {valid:e>=8&&e<=12&&s>=0&&s<=20}}};
const route=[{e:0,s:0},{e:10,s:0},{e:10,s:20}],opts={terrainPlan,mouth:[-1,0],reveal:[10,0],footprintMargin:()=>10,groundHeight:()=>0,deckSupported:()=>true,routePath:route};
test('compass heading and diagonal normalization',()=>{assert.deepEqual(headingVector(0),[0,-1]);assert.ok(Math.abs(normalizedInput(1,1,0).reduce((a,v)=>a+v*v,0)-1)<1e-10);});
test('manual walking is continuous at modeled speed and eye height',()=>{const r=createRoamController(opts);r.startLand(0,0,90);const a=r.advance(2,{forward:1});assert.ok(Math.abs(a.e-2*WALK_SPEED_MPS)<1e-8);assert.equal(a.y,1.65);});
test('guide crosses corner then follows shore without changing gaze',()=>{const r=createRoamController(opts);r.startLand(0,0,270);r.setGuide(true);const a=r.advance(40);assert.ok(Math.hypot(a.e-10,a.s-20)<.12);assert.equal(a.bearing,270);assert.equal(a.guide,false);});
test('reject off-route and rail encroachment',()=>{const r=createRoamController(opts);r.startLand(10,10,90);const a=r.advance(10,{forward:1});assert.ok(a.e<=12&&a.e>=11.9);assert.ok(a.blockedMoves>0);});
test('F01 aisle and open ends constrained, throat narrower',()=>{assert.ok(deckEnvelope(2.6,10));assert.ok(!deckEnvelope(2.6,8));assert.ok(!deckEnvelope(0,12));const r=createRoamController(opts);r.startFerry(0,0,0,90);r.cruise(true);const a=r.advance(82,{});assert.equal(a.ferryProgress,1);assert.equal(a.bearing,90);assert.equal(a.x,0);});
