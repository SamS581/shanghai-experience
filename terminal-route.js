import {bundFrame,toWorld,fromWorld,ferryTerminalPose} from './bund-frame.js'
import source from './reference/ferry-terminals.json' with {type:'json'}
export const terminalSource=source
export const EYE_M=1.65
export const VESSEL_LENGTH_M=25 // exact F01 modeled deck, not surveyed ship
export const TRIP_SECONDS=82
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const v=(a,b)=>[b[0]-a[0],b[1]-a[1]],unit=a=>{let l=Math.hypot(...a);return a.map(x=>x/l)},add=(a,b,d=1)=>[a[0]+b[0]*d,a[1]+b[1]*d],norm=a=>[-a[1],a[0]]
const westNode=bundFrame.piers.jinling.en,eastNode=bundFrame.piers.dongchang.en
const crossingUnit=unit(v(westNode,eastNode))
const W=source.data.west.ways['914661627'].en,E=source.data.east.ways['964420101'].en
// Hall placement uses observed entrance orientation/morphology, footprint only
// from OSM where present. All grades are explicitly authored; no tide survey.
const wHall=unit(v(W[3],W[2])),eHall=unit(v(E[2],E[0]))
export const HALLS={west:{origin:W[3],forward:wHall,depth:Math.hypot(...v(W[3],W[2])),width:14},east:{origin:E[2],forward:eHall,depth:Math.hypot(...v(E[2],E[0])),width:43.7}}
const westRows=[
 {en:add(W[3],wHall,-15.5),offset:-.05,halfWidth:1.55,role:'street approach (interpreted)'},
 {en:add(W[3],wHall,-1.7),offset:.70,halfWidth:1.45,role:'approach forecourt'},
 {en:W[3],offset:.70,halfWidth:.25,role:'ticket gate threshold'},
 {en:add(W[3],wHall,1.8),offset:.70,halfWidth:.25,role:'gate lane'},
 {en:add(W[3],wHall,3.8),offset:.70,halfWidth:1.42,role:'waiting aisle'},
 {en:W[2],offset:.70,halfWidth:1.42,role:'mapped west gangway start'},
 {en:W[1],offset:.10,halfWidth:1.35,role:'mapped gangway bend'},
 {en:add(westNode,crossingUnit,-2.4),offset:0,halfWidth:1.10,role:'articulated bridge hinge'},
 {en:westNode,offset:0,halfWidth:1.10,role:'west mapped stop, F01 stern seam'}]
const eastRows=[
 {en:eastNode,offset:0,halfWidth:1.10,role:'east mapped stop, F01 bow seam'},
 {en:add(eastNode,crossingUnit,1.3),offset:0,halfWidth:1.10,role:'articulated bridge hinge'},
 {en:E[4],offset:.15,halfWidth:1.35,role:'mapped gangway bend'},
 {en:E[3],offset:.57,halfWidth:1.35,role:'mapped upper gangway'},
 {en:E[2],offset:.70,halfWidth:1.42,role:'seaward hall threshold'},
 {en:add(E[2],eHall,4.0),offset:.70,halfWidth:1.42,role:'hall aisle'},
 {en:add(E[0],eHall,-1.7),offset:.70,halfWidth:.25,role:'exit gate lane'},
 {en:E[0],offset:.70,halfWidth:.25,role:'landward hall gate'},
 {en:add(E[0],eHall,3.4),offset:.70,halfWidth:1.55,role:'city forecourt'},
 {en:add(E[0],eHall,14.4),offset:.10,halfWidth:1.55,role:'city side approach (interpreted)'}]
function build(rows){let arc=0;return rows.map((r,i)=>{if(i)arc+=Math.hypot(...v(rows[i-1].en,r.en));return {...r,arc}})}
export const TERMINAL_ROUTES={west:build(westRows),east:build(eastRows)}
export function routeLength(bank){return TERMINAL_ROUTES[bank].at(-1).arc}
export function sampleTerminal(bank,arc,lateral=0,deckY=-.13){
 const a=TERMINAL_ROUTES[bank];arc=clamp(arc,0,a.at(-1).arc);let i=Math.max(1,a.findIndex(r=>r.arc>=arc)),A=a[i-1],B=a[i],f=clamp((arc-A.arc)/(B.arc-A.arc),0,1),d=unit(v(A.en,B.en)),w=A.halfWidth+(B.halfWidth-A.halfWidth)*f,left=clamp(lateral,-w,w),en=add(add(A.en,v(A.en,B.en),f),norm(d),left),floor=deckY+A.offset+(B.offset-A.offset)*f
 return {bank,arc,en,floor,eyeY:floor+EYE_M,heading:Math.atan2(d[0],-d[1])*180/Math.PI,halfWidth:w,lateral:left,segment:i-1,world:toWorld(en[0],en[1],floor)}
}
export function terminalPositionFromDeck(bank,deckY=-.13){const en=bank==='west'?westNode:eastNode;return toWorld(...en,deckY)}
// Articulated bridges are absent during passage. A caller must not let
// the player leave local vessel coordinates until corresponding endpoint.
export function bridgeIsOpen(bank,progress){return bank==='west'?progress<=1e-6:progress>=1-1e-6}
// Deck and terminal endpoints are identical metric map points; navigation
// never scales the skyline. F01's vessel pose uses an authored chord.
export function crossingUnitEN(){return [...crossingUnit]}
export function terminalFrame(bank){const h=HALLS[bank];return {origin:h.origin,forward:h.forward,right:norm(h.forward)}}
export function frameEN(frame,x,z){return add(add(frame.origin,frame.right,x),frame.forward,z)}
export function frameXZ(frame,x,z){const en=frameEN(frame,x,z);const p=toWorld(...en);return [p[0],p[2]]}
export function routeSeams(){return {west:TERMINAL_ROUTES.west.at(-1),east:TERMINAL_ROUTES.east[0],timeCompression:TRIP_SECONDS,geoDistance:Math.hypot(...v(westNode,eastNode))}}
// A portable traversal state for root integration. Positive longitudinal
// input is along the local route, not a forced gaze; caller owns view axes.
// This models an open transfer only while moored, and never teleports bank
// coordinates across the river. Actual ferry turns/docking remain authored.
export function makeTerminalTraversal(){let state={stage:'west',arc:0,lateral:0,localX:0,localZ:12.499,progress:0,riding:false};
 function advance(ds=0,dx=0,dt=0){let s=state;if(![ds,dx,dt].every(Number.isFinite)||dt<0)throw Error('Traversal requires finite distances and nonnegative time');
  if(s.stage==='west'){s.arc=clamp(s.arc+ds,0,routeLength('west'));s.lateral=sampleTerminal('west',s.arc,s.lateral+dx).lateral;if(ds>0&&s.arc>=routeLength('west')-1e-8){s.stage='deck';s.localX=clamp(s.lateral,-1.10,1.10);s.localZ=12.499;s.progress=0;s.riding=false}}
  else if(s.stage==='east'){s.arc=clamp(s.arc+ds,0,routeLength('east'));s.lateral=sampleTerminal('east',s.arc,s.lateral+dx).lateral;if(ds<0&&s.arc<=1e-8){s.stage='deck';s.localX=clamp(s.lateral,-1.10,1.10);s.localZ=-12.499;s.progress=1;s.riding=false}}
  else{if(s.riding){s.progress=clamp(s.progress+dt/TRIP_SECONDS,0,1);if(s.progress>=1)s.riding=false}let newZ=clamp(s.localZ-ds,-12.499,12.499),oldX=s.localX,limit=Math.abs(newZ)>11.8?1.10:Math.abs(newZ)>7.6&&Math.abs(newZ)<8.7?1.20:2.55;let newX=oldX+dx; // stop longitudinal motion at a narrowing rather than snap sideways
   if(Math.abs(newX)>limit&&Math.abs(oldX)>limit){newZ=s.localZ;limit=Math.abs(newZ)>11.8?1.10:Math.abs(newZ)>7.6&&Math.abs(newZ)<8.7?1.20:2.55;}
   s.localZ=newZ;s.localX=clamp(newX,-limit,limit);
   if(s.progress<=0&&ds<0&&s.localZ>=12.499){s.stage='west';s.arc=routeLength('west');s.lateral=s.localX}else if(s.progress>=1&&ds>0&&s.localZ<=-12.499){s.stage='east';s.arc=0;s.lateral=s.localX}
  }return {...s};
 }
 function depart(){if(state.stage==='deck'&&state.progress<1){state.riding=true;return true}return false}
 function inspect(p){state={...state,...p};return {...state}}
 return {advance,depart,inspect,get state(){return {...state}}};
}
