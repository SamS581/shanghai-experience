import {peopleV19Layout} from './heritage-people-v19-layout.mjs';
// Authored initial phase positions only, selected from mapped source domain
// clearance + camera occupancy probes. Actual source visitor trajectories
// and counts are not measured; no climate, demographic or identity inference.
export const V65_NEAR_DENSITY=Object.freeze({
 offsets:Object.freeze([0.5336658153682947,0.32739388360641897,0.5401779473759234,0.93392388173379]),
 stationaryArcs:Object.freeze([58,6.5])
});
export function peopleV65NearLayout(D,config=V65_NEAR_DENSITY){
 const L=peopleV19Layout(D);const at=(arc,l)=>{const r=D.rows[Math.round(arc*2)];return{e:r.center[0]+r.normal[0]*l,s:r.center[1]+r.normal[1]*l};};
 for(const a of L.actors){
  if(a.loop>=0){const j=a.id%2,loop=L.loops[a.loop];a.masterOffset=loop.masterLength*config.offsets[a.group]+j*.16;a.offset=loop.remap(a.masterOffset);}
  else{const group=a.group-4,j=a.id%2,arc=config.stationaryArcs[group]+j*1.3,l=group?(j?6.70:6.65):(j?-9.10:-9.15);Object.assign(a,at(arc,l));}
 }
 for(let i=8;i<12;i+=2){const a=L.actors[i],b=L.actors[i+1];a.yaw=Math.atan2(-(b.e-a.e),-(b.s-a.s));b.yaw=Math.atan2(-(a.e-b.e),-(a.s-b.s));}
 return L;
}
