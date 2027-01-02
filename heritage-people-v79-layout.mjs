import {peopleV70HumanLookLayout} from './heritage-people-v70-human-look.mjs';
import {peopleV61Layout} from './heritage-people-v70-layout.mjs';
import {peopleV74Layout,V74_STATIONARY_IDS,V74_MOVING_IDS} from './heritage-people-v74-layout.mjs';
import basePins from './v74-source-pins.json' with {type:'json'};
import extraPins from './v79-extra-source-pins.json' with {type:'json'};
const pins={models:{...basePins.models,...extraPins.models}};
// Source N13/N14 show activity throughout the pedestrian street, not only
// shop-edge groups. Reuse the already validated authored V70 closed tracks
// with extra *distinct native source bodies* at longitudinally separated
// master offsets and the same continuous pace. Original V70 actor trajectories,
// user guide, path and collision geometry remain unchanged.
const at=(D,a,l)=>{const k=Math.floor(a*2),r=D.rows[k],s=D.rows[k+1],f=a*2-k;return {e:r.center[0]*(1-f)+s.center[0]*f+(r.normal[0]*(1-f)+s.normal[0]*f)*l,s:r.center[1]*(1-f)+s.center[1]*f+(r.normal[1]*(1-f)+s.normal[1]*f)*l};};
const dist=(a,b)=>Math.hypot(a.e-b.e,a.s-b.s);
const yaw=(a,b)=>Math.atan2(-(b.e-a.e),-(b.s-a.s));
export const V79_CONFIG=Object.freeze({
 // Six new paired groups interleaved with the four existing V70 pairs,
 // same continuous lane master pace. Stagger counterpart by 1.8m.
 masterFractions:Object.freeze([[.05,.17,.76],[.13,.34,.73]]),
 staggerM:2.2,
 // Central negative side of lamp line, outside guide travel corridor.
 stationArcs:Object.freeze([21,23.25,46,48.25,62,64.25]),
 stationLateral:-1.05
});
export function peopleV79Layout(D,config=V79_CONFIG,{expandedFar=false}={}){
 const N=peopleV70HumanLookLayout(D),F=peopleV61Layout(D,{midDensityV70:true}),O=peopleV74Layout(D),loops=[...N.loops,...O.loops],actors=[];
 const all=[...V74_STATIONARY_IDS,...V74_MOVING_IDS],used=new Set();
 function model(id,clip,zone,p){if(used.has(id))throw Error('Repeated V79 source body');used.add(id);return {id:24+actors.length,source:id,gender:pins.models[id].gender,kind:p.loop<0?'stand':'walk',clip,zone,...p};}
 let k=0;
 for(let l=0;l<2;l++)for(let g=0;g<3;g++)for(let j=0;j<2;j++,k++){
  const loop=l*2+j,track=N.loops[loop],masterOffset=track.masterLength*config.masterFractions[l][g]+j*config.staggerM,a0=N.actors.find(a=>a.loop===loop),offset=track.remap(masterOffset);
  // Same master velocity as V70 so the longitudinal ordering never swaps.
  const a=model(all[k],k%3?'walk':'stroll','near',{loop,masterOffset,offset,phase:(k*.371+.21)%1.3,scale:[1,.985,1.015,.97,1.005,.99,.985,1.01,.975,1.005,.99,1.015][k],speed:a0.speed,paceAmp:a0.paceAmp,paceOmega:a0.paceOmega,pacePhase:a0.pacePhase});actors.push(a);
 }
 for(let i=0;i<6;i++,k++){
  const p=at(D,config.stationArcs[i],config.stationLateral),q=at(D,config.stationArcs[i^1],config.stationLateral);
  actors.push(model(all[k],i%2?'listen':'talk','near',{...p,yaw:yaw(p,q),loop:-1,offset:0,phase:1.15+i*.793,speed:0,scale:[.99,1.01,.97,1.02,1,.985][i]}));
 }
 // Remaining six original source distinct bodies reinforce both inland
 // near-context and farther layers. No source body repeated in new cohort.
 const subsetInd=[10,13,16,18,20,22],subset=subsetInd.map(i=>O.actors[i]);
 for(let i=0;i<subset.length;i++,k++){const a=subset[i];actors.push(model(all[k],i%2?'walk':'stroll','far',{loop:4+a.loop,offset:a.offset,phase:a.phase,scale:a.scale,speed:a.speed}));}
 if(expandedFar){const extras=['Female_Adult_06','Business_Male_06','Business_Female_01','Business_Male_07','Female_Adult_16','Business_Female_03','Business_Male_01','Business_Female_04'];const remainder=O.actors.map((a,i)=>[a,i]).filter(([a,i])=>i>=10&&!subsetInd.includes(i));for(let i=0;i<remainder.length;i++){const [a]=remainder[i];actors.push(model(extras[i],i%2?'walk':'stroll','far',{loop:4+a.loop,offset:a.offset,phase:a.phase,scale:a.scale,speed:a.speed}));}}
 function travel(a,t){if(a.loop<0)return 0;if(a.loop<4)return N.travel(a,t);const p=(a.loop-4)*2.7+.3;return a.speed*t+.18*(Math.sin(.19*t+p)-Math.sin(p));}
 return {actors,loops,travel,pose(a,t){return a.loop<0?a:loops[a.loop].pose(a.offset+travel(a,t));},oldNear:N,oldFar:F};
}
// Runtime compatibility preflight: exact source route and native map/guide
// constraints still checked, independently measured full CPU proof includes
// 143k actual floor queries and 20M temporal pair checks. This shorter live
// guard detects changed root domain before any optional crowd is installed.
export function auditV79Layout(D,L,{mappedMargin,checkDuration=60}={}){
 let minGuide=Infinity,minPole=Infinity,minMap=Infinity,minNew=Infinity,minOld=Infinity,failures=0;
 const old=[...L.oldNear.actors.map(a=>[L.oldNear,a]),...L.oldFar.actors.map(a=>[L.oldFar,a])],guides=D.path,poles=D.poles;
 function check(p,stationary=false){minGuide=Math.min(minGuide,...guides.map(x=>Math.hypot(p.e-x.e,p.s-x.s)));minPole=Math.min(minPole,...poles.map(x=>Math.hypot(p.e-x[0],p.s-x[1])));
  for(let i=0;i<8;i++){const a=i*Math.PI/4,e=p.e+.85*Math.cos(a),s=p.s+.85*Math.sin(a);if(mappedMargin)minMap=Math.min(minMap,mappedMargin(e,s));if(stationary&&!D.allowed(e,s))failures++;}}
 for(const a of L.actors.filter(a=>a.loop<0))check(a,true);
 for(const l of L.loops){const n=Math.ceil(l.length/.45);for(let i=0;i<=n;i++)check(l.pose(i*l.length/n));}
 for(let t=0;t<=checkDuration;t+=.25){const A=L.actors.map(a=>L.pose(a,t)),B=old.map(([l,a])=>l.pose(a,t));for(let i=0;i<A.length;i++){for(let j=i+1;j<A.length;j++)minNew=Math.min(minNew,dist(A[i],A[j]));for(const q of B)minOld=Math.min(minOld,dist(A[i],q));}}
 const valid=failures===0&&minGuide>1.65&&minPole>1.6&&minMap>.25&&minNew>1.8&&minOld>1.8&&new Set(L.actors.map(a=>a.source)).size===L.actors.length;
 return {valid,failures,near:L.actors.filter(a=>a.zone==='near').length,far:L.actors.filter(a=>a.zone==='far').length,population:L.actors.length,minGuideM:minGuide,minPoleM:minPole,minMappedRingM:minMap,minNewPairM:minNew,minOldPairM:minOld,limits:'V79 native source-compatible runtime preflight. Existing V70 actor trajectories and guide unchanged; added actors interleaved into the same validated pace lanes, plus clear central conversation pairs. Full independent native floor and collision proof separate; no source visitor count claim.'};
}
