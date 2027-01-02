import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {nativeFloor} from './tools/inland-lod-native-fixture.mjs';
import {makeNanjingDomainV40} from './nanjing-approach-v40.js';
import {prepareNanjingInlandContext} from './nanjing-inland-context-v1.js';
import {peopleV61Layout} from './heritage-people-v69-layout.mjs';
import {continuationLampPlanV71,attachNanjingContinuationLightrowV71} from './nanjing-continuation-lightrow-v71.js';
test('exact source row 13 lamps at published nominal spacing, continuation before mapped Sichuan crossing only',()=>{
 const p=continuationLampPlanV71();assert.equal(p.sourceCount,13);assert.deepEqual(p.arcs,[12,26,40,54,68,82,96,110,124,138,152,166,180]);assert(p.sectionEndArcM>204&&p.sectionEndArcM<205);assert.equal(p.placements.length,8);assert(p.placements.every(r=>r.limits[0]<-1&&r.limits[1]>1));assert.deepEqual(p.physicalLightArcs,[82,96,110]);
 const D=makeNanjingDomainV40(),L=peopleV61Layout(D);let margin=Infinity,checks=0;
 for(let t=0;t<=1200;t+=.25)for(const a of L.actors){const pos=L.pose(a,t);for(const q of p.placements){checks++;margin=Math.min(margin,Math.hypot(pos.e-q.center[0],pos.s-q.center[1]));}}
 assert(margin>1.2);console.log(JSON.stringify({farActorCenterClearanceM:margin,checks,sourceSectionEndArcM:p.sectionEndArcM}));
});
test('actual native paver ray supports every pole; visible mode, unchanged floor and guide, six bounded real spots only',()=>{
 const scene=new T.Scene(),n={...nativeFloor(),...makeNanjingDomainV40()},floor=n.floor,material=floor.material,geometry=floor.geometry,path=n.path;
 scene.add(floor);const inland=prepareNanjingInlandContext(scene,n,{noTextures:true,baseFloor:()=>0,enabled:false});
 const mesh=inland.group.getObjectByName('Visual continuation of native paver surface'),source=mesh.geometry.attributes.position.array.slice(),lamps=attachNanjingContinuationLightrowV71(scene,inland,n);
 const a=lamps.audit();assert(!a.active&&a.sourcePaverUnchanged&&a.routeUnchanged);assert.equal(a.fixture.poles,8);assert.equal(a.fixture.projectorCount,6);assert.equal(a.fixture.fixtureMeshes,9);assert(a.minGuideClearanceM>1.2);assert.equal(a.fixture.lightsCastShadows,false);
 lamps.setEnabled(true);assert(!lamps.audit().active);inland.setEnabled(true);lamps.setMode('dusk');assert(lamps.audit().active);assert(lamps.group.children.filter(l=>l.isLight).every(l=>l.intensity===54));lamps.setMode('day');assert(lamps.group.children.filter(l=>l.isLight).every(l=>l.intensity===0));inland.setEnabled(false);lamps.setMode('dusk');assert(!lamps.audit().active);
 assert.equal(n.floor, floor);assert.equal(n.floor.geometry,geometry);assert.equal(n.floor.material,material);assert.equal(n.path,path);assert.deepEqual(mesh.geometry.attributes.position.array,source);
 lamps.dispose();assert(!scene.getObjectByName('optional source-shaped continuation central axis lighting row'));
});
