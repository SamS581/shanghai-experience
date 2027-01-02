// Source-supported visual continuation of prior central-axis fixture family.
// Source district report: 13 integrated posts to Sichuan Middle Road.
// Existing exact mapped arc ends 204.64m; V40 selected 12..68m, 14m cadence.
// New source-informed authored placement 82..180m is not a pole survey.
// No route extension or secondary crossing pole; no extra shadow passes.
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import plan from './reference/nanjing-inland-context-v1.json' with {type:'json'};
import {NANJING_LIGHTROW} from './nanjing-lightrow-v40.js';
import {makeContinuationFixtureBatchV71} from './nanjing-lightrow-v71-fixtures.js';
export const CONTINUATION_ARCS_V71=Object.freeze([82,96,110,124,138,152,166,180]);
export const CONTINUATION_PHYSICAL_ARCS_V71=Object.freeze([82,96,110]);
export function continuationLampPlanV71(mapPlan=plan){
 const original=NANJING_LIGHTROW.selectedArcsM,arcs=[...original,...CONTINUATION_ARCS_V71];
 const section=mapPlan.groundCrossings.find(c=>c.name==='四川中路');
 if(!section||arcs.length!==NANJING_LIGHTROW.sourceCountEastSection||arcs.some((a,i)=>i&&a-arcs[i-1]!==NANJING_LIGHTROW.sourceNominalSpacingM)||arcs.at(-1)>=section.arc-section.halfWidthM-1)throw Error('Continuation lamp phase/section mismatch');
 const placements=CONTINUATION_ARCS_V71.map(a=>{
   const r=mapPlan.rows.find(x=>Math.abs(x.arc-a)<1e-6);
   if(!r||mapPlan.groundCrossings.some(c=>Math.abs(c.arc-a)<c.halfWidthM+.75))throw Error('Lamp not on exact mapped crossing-free row '+a);
   return {arc:a,center:r.center,normal:r.normal,limits:r.limits};
 });
 return {arcs,placements,sectionEndArcM:section.arc,sourceCount:arcs.length,nominalSpacingM:14,physicalLightArcs:CONTINUATION_PHYSICAL_ARCS_V71};
}
export function attachNanjingContinuationLightrowV71(scene,inland,nanjing,{mapPlan=plan}={}){
 const mesh=inland?.group?.getObjectByName('Visual continuation of native paver surface');
 if(!mesh?.isMesh||mesh.material!==nanjing?.floor?.material)throw Error('Exact mapped paver and material required for extension lamps');
 mesh.updateWorldMatrix(true,false);if(!mesh.matrixWorld.equals(new T.Matrix4()))throw Error('Mapped paver needs exact world identity');
 const p=continuationLampPlanV71(mapPlan),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),heights=new Map(),routeMarg=[];
 for(const a of p.placements){
   const [e,s]=a.center;if(nanjing.allowed(e,s))throw Error('New lamp would intrude in native walkable domain');
   const [x,y,z]=toWorld(e,s,20);ray.set(new T.Vector3(x,y,z),down);
   const hits=ray.intersectObject(mesh,false);if(!hits.length)throw Error('No actual paver support at extension arc '+a.arc);
   heights.set(e+':'+s,hits[0].point.y-.018);routeMarg.push(Math.min(...nanjing.path.map(q=>Math.hypot(q.e-e,q.s-s))));
 }
 const fixture=makeContinuationFixtureBatchV71(scene,mapPlan.rows,(e,s)=>heights.get(e+':'+s),{arcs:CONTINUATION_ARCS_V71,physicalLightArcs:CONTINUATION_PHYSICAL_ARCS_V71});
 let requested=false;
 function sourceVisible(){for(let m=mesh;m;m=m.parent)if(!m.visible)return false;return true;}
 function sync(){fixture.setVisible(requested&&sourceVisible());return fixture.group.visible}
 return {group:fixture.group,setEnabled(on){requested=!!on;sync();return this.audit();},setMode(mode){fixture.setMode(mode);sync();},audit(){return {requested,active:fixture.group.visible,sourceVisible:sourceVisible(),sourcePaverUnchanged:true,routeUnchanged:true,minGuideClearanceM:Math.min(...routeMarg),mappedSectionEndArcM:p.sectionEndArcM,sourceCount:p.sourceCount,allArcs:p.arcs,fixture:fixture.audit(),noNewShadows:true};},dispose(){fixture.dispose();}};
}
