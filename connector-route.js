import data from './reference/ferry-bund-connector.json' with {type:'json'}
import {bundFrame,toWorld} from './bund-frame.js'
import {sampleTerminal} from './terminal-route.js'
export const connectorSource=data
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),EYE=1.65;
const path1=data.ways['909213000'],path2=data.ways['909084827'],nJoin='8440881676',nGate='10050169347',nSpur='8440881680';
function rowAt(rows,s){let i=rows.findIndex(r=>r[0]>=s);i=clamp(i<0?rows.length-1:i,1,rows.length-1);let a=rows[i-1],b=rows[i],t=clamp((s-a[0])/(b[0]-a[0]),0,1);return lerp(a,b,t)}
function edgeAt(s,old=false){return rowAt(old?bundFrame.shoreline:data.shore.rows,s)[1]}
export const rootConnectorStart=Object.freeze([edgeAt(bundFrame.frame.anchorEN[1]+160,true)-3,bundFrame.frame.anchorEN[1]+160])
// Join the mapped footway 10 m forward, avoiding a sudden 90° lateral
// correction from the existing route's authored 3 m shore-offset endpoint.
const sJoin=rootConnectorStart[1]+10;
function enAtSouthing(rows,s){let i=clamp(rows.findIndex(r=>r[1]>=s),1,rows.length-1);let a=rows[i-1],b=rows[i];return lerp(a,b,(s-a[1])/(b[1]-a[1]))}
const sourceJoin=enAtSouthing(path1.en,sJoin),firstNode=path1.en.findIndex(r=>r[1]>=sJoin);
const mappedA=path1.en.slice(firstNode).map((en,i)=>({en,node:path1.nodes[firstNode+i],role:'mapped east footway',source:'909213000'})),iJoin=path2.nodes.indexOf(nJoin),iGate=path2.nodes.indexOf(nGate),iSpur=path2.nodes.indexOf(nSpur)
if(path1.nodes.at(-1)!==nJoin||iJoin<0||iGate<iJoin||iSpur<iJoin)throw Error('OSM shared route nodes missing')
export const mappedGatePath=[{en:sourceJoin,role:'interpolated mapped footway',source:'909213000'},...mappedA,...path2.en.slice(iJoin+1,iGate+1).map((en,i)=>({en,node:path2.nodes[iJoin+1+i],role:'mapped shoreline footway',source:'909084827'}))]
// F02's virtual landward approach has a different heading than the actual
// shared OSM gate node. Preserve that literal gate connection above; this
// explicitly interpreted last forecourt turning spur instead joins arc 0.
const spurStart=data.ways['909084827'].en[iSpur],terminalEntry=sampleTerminal('west',0)
const rows=[{en:rootConnectorStart,role:'root authored start',source:'root-v11'},...mappedGatePath.slice(0,-1),{en:terminalEntry.en,role:'authored forecourt link to F02 west arc zero',source:'F02'}]
const sampleRoadIds=['40301368','448931482','1298040469','1201643770','1255099056','178487027','178487028','1327579143','1255099061','1298335699','1323097581']
function segmentDistance(p,a,b){let v=[b[0]-a[0],b[1]-a[1]],l=v[0]*v[0]+v[1]*v[1],t=l?clamp(((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])/l,0,1):0;return len(p,lerp(a,b,t))}
export function roadDistance(en){let d=Infinity;for(let id of sampleRoadIds){let r=data.ways[id]?.en||[];for(let i=1;i<r.length;i++)d=Math.min(d,segmentDistance(en,r[i-1],r[i]))}return d}
function inside(p,poly){let v=false;for(let i=1;i<poly.length;i++){let a=poly[i-1],b=poly[i];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
export function footprintDistance(en){let k=Infinity;for(let b of data.buildingContext){let r=b.en;if(inside(en,r))return -1;for(let i=1;i<r.length;i++)k=Math.min(k,segmentDistance(en,r[i-1],r[i]))}return k}
let arc=0;export const CONNECTOR_ROWS=rows.map((r,i)=>{if(i)arc+=len(rows[i-1].en,r.en);return {...r,arc,halfWidth:i===0?1.55:i===rows.length-1?1.55:2.20}})
export const CONNECTOR_LENGTH=CONNECTOR_ROWS.at(-1).arc
export const MAP_GATE_LENGTH=mappedGatePath.reduce((n,r,i)=>n+(i?len(r.en,mappedGatePath[i-1].en):0),0)
export const SPUR_LENGTH=len(spurStart,terminalEntry.en)
export const ROOT_TIE_LENGTH=len(rootConnectorStart,sourceJoin)
function lastY(s,rootY,deckY){return rootY+(sampleTerminal('west',0,0,deckY).floor-rootY)*clamp((s-(CONNECTOR_LENGTH-25))/25,0,1)}
export function connectorSample(arc,lateral=0,{rootY=0,deckY=-.13}={}){
 arc=clamp(arc,0,CONNECTOR_LENGTH);let i=clamp(CONNECTOR_ROWS.findIndex(r=>r.arc>=arc),1,CONNECTOR_ROWS.length-1),a=CONNECTOR_ROWS[i-1],b=CONNECTOR_ROWS[i],t=(arc-a.arc)/(b.arc-a.arc),c=lerp(a.en,b.en,t),de=b.en[0]-a.en[0],ds=b.en[1]-a.en[1],d=len(a.en,b.en),w=a.halfWidth+(b.halfWidth-a.halfWidth)*t,l=clamp(lateral,-w,w),en=[c[0]-ds/d*l,c[1]+de/d*l],y=lastY(arc,rootY,deckY);
 return {arc,lateral:l,en,floor:y,world:toWorld(...en,y),eyeY:y+EYE,heading:Math.atan2(de,-ds)*180/Math.PI,halfWidth:w,role:b.role,source:b.source,roadClearance:roadDistance(en),shoreClearance:edgeAt(en[1])-en[0],footprintClearance:footprintDistance(en)}
}
export function centerAtSouthing(s){s=clamp(s,CONNECTOR_ROWS[0].en[1],CONNECTOR_ROWS.at(-1).en[1]);let i=clamp(CONNECTOR_ROWS.findIndex(r=>r.en[1]>=s),1,CONNECTOR_ROWS.length-1),a=CONNECTOR_ROWS[i-1],b=CONNECTOR_ROWS[i],t=(s-a.en[1])/(b.en[1]-a.en[1]);return connectorSample(a.arc+(b.arc-a.arc)*t)}
// Conservative modeled ground band around measured map centerline. Width and
// grade are authored; never claim navigable entire plaza or survey curb widths.
export function connectorBand(s,{rootY=0,deckY=-.13}={}){
 const p=centerAtSouthing(s),e=p.en[0],shore=edgeAt(s),west=Math.max(e-15, Math.min(e-3.1, e-Math.max(3.1,p.roadClearance-6.0))),east=shore-.25;
 const y=lastY(p.arc,rootY,deckY);
 return {s,center:e,west,east,y,arc:p.arc,shore}
}
export function makeConnectorTraversal({rootY=0,deckY=-.13}={}){let state={arc:0,lateral:0,stage:'connector'};return {advance(ds=0,dx=0){if(![ds,dx].every(Number.isFinite))throw Error('finite input required');const arc=clamp(state.arc+ds,0,CONNECTOR_LENGTH),p=connectorSample(arc,state.lateral+dx,{rootY,deckY});if(p.roadClearance<6.2||p.shoreClearance<.65||p.footprintClearance<.65)return {...state,blocked:true};state={arc,lateral:p.lateral,stage:arc>=CONNECTOR_LENGTH-1e-8&&ds>0?'west-terminal':'connector'};return {...state,blocked:false}},inspect(p){state={...state,...p};return {...state}},get state(){return {...state}}}}
export function connectorAudit(){let minShore=Infinity,minRoad=Infinity,minFootprint=Infinity,fail=[];for(let a=0;a<CONNECTOR_LENGTH+.3;a+=.25)for(let l of [-1.0,0,1.0]){let p=connectorSample(a,l);minShore=Math.min(minShore,p.shoreClearance);minRoad=Math.min(minRoad,p.roadClearance);minFootprint=Math.min(minFootprint,p.footprintClearance);if(p.shoreClearance<.65||p.roadClearance<6.2||p.footprintClearance<.65)fail.push({arc:a,l,shore:p.shoreClearance,road:p.roadClearance,footprint:p.footprintClearance})}return {length:CONNECTOR_LENGTH,mappedGateLength:MAP_GATE_LENGTH,rootTie:ROOT_TIE_LENGTH,spur:SPUR_LENGTH,rootStart:rootConnectorStart,end:CONNECTOR_ROWS.at(-1).en,minShore,minRoad,minFootprint,fail};}

// Connector's final tangent differs from F02's initial tangent. Never copy a
// numeric lateral offset across two different local frames as a world position.
// Allow an exact projection on the first F02 segment only if it lies on the
// segment and within its width; otherwise let user align to the center/no snap.
export function connectorToTerminalJoin(lateral=0,{rootY=0,deckY=-.13}={}){
 const p=connectorSample(CONNECTOR_LENGTH,lateral,{rootY,deckY}),a=sampleTerminal('west',0,0,deckY),b=sampleTerminal('west',1,0,deckY),de=b.en[0]-a.en[0],ds=b.en[1]-a.en[1],d=len(a.en,b.en),v=[p.en[0]-a.en[0],p.en[1]-a.en[1]],arc=(v[0]*de+v[1]*ds)/d,l=(-v[0]*ds+v[1]*de)/d;
 if(arc < -1e-6||arc>1.55||Math.abs(l)>1.55)return {canTransition:false,reason:'align at connector centerline before entering F02; no lateral snap',connector:p,projectedArc:arc,projectedLateral:l};
 const t=sampleTerminal('west',Math.max(0,arc),l,deckY),distance=len(t.en,p.en),heightDifference=Math.abs(t.floor-p.floor);
 return {canTransition:distance<1e-6&&heightDifference<.08,connector:p,terminal:t,projectedArc:arc,projectedLateral:l,horizontalError:distance,heightDifference};
}
