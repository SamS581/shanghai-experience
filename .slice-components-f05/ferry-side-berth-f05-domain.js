// F05 map-constrained contemporary side berth interpretation; not surveyed.
// The OSM route/stop coordinates are fixed. One inferred side-contact point
// is offset on the mapped pontoon to avoid intersecting mapped pier geometry.
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
import {TERMINAL_ROUTES,terminalSource} from './terminal-route.js';
import {F04 as D,canOccupy,advanceF04,navFloor} from './ferry-f04-domain.js';
export const F05={duration:82,halfHullBeam:5.30,halfHullLength:13.50,nominalGap:.55,pontoonDelta:.12,maxTide:.925,
  transferX:4.88,transferHalfWidth:.72,pontoonWidth:3.72,plateInboard:1.04,plateHalfWidth:1.00};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],norm=a=>Math.hypot(...a),unit=a=>a.map(x=>x/norm(a)),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),smooth=t=>t*t*(3-2*t),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const data={
 west:{marker:bundFrame.piers.jinling.en,way:'160033700',edge:[[266.169,556.303],[287.841,580.373]],outSign:1,shift:10,side:1,strip:[-10,24]},
 east:{marker:bundFrame.piers.dongchang.en,way:'165246084',edge:[[1178.366,857.007],[1219.131,895.801]],outSign:-1,shift:0,side:-1,strip:[-11.0,15]}
};
export function tideValue(tide=0){if(!Number.isFinite(tide)||Math.abs(tide)>F05.maxTide+1e-10)throw Error('F05 authored tide envelope is ±0.925 m from nominal; not actual dated prediction');return tide}
export function berthFrame(bank){
 const d=data[bank];if(!d)throw Error('bank');let tangent=unit(sub(d.edge[1],d.edge[0])),out=[tangent[1]*d.outSign,-tangent[0]*d.outSign],contact=add(d.marker,tangent,d.shift),center=add(contact,out,F05.halfHullBeam+F05.nominalGap),yaw=Math.atan2(tangent[0],tangent[1]);
 return {...d,tangent,out,contact,center,yaw,localRight:[-Math.cos(yaw),Math.sin(yaw)],localAft:[-Math.sin(yaw),-Math.cos(yaw)]};
}
export function pontoonEN(bank,along,outward){const f=berthFrame(bank);return add(add(f.marker,f.tangent,along),f.out,outward)}
function boatEN(bank,x,z){const f=berthFrame(bank);return add(add(f.center,f.localRight,x),f.localAft,z)}
export function boatLocalAtDock(bank,en){const f=berthFrame(bank),p=sub(en,f.center);return [dot(p,f.localRight),dot(p,f.localAft)]}
export function fixedSideSeam(bank,deckY=-.11,tide=0){
 const f=berthFrame(bank),x=f.side*D.upperHalfX,y=deckY+tideValue(tide)+D.lowerY;
 return {bank,en:boatEN(bank,x,0),world:toWorld(...boatEN(bank,x,0),y),side:f.side,local:[x,D.lowerY,0],height:y};
}
export function safeSideHandoff(bank,deckY=-.11,tide=0){
 const f=berthFrame(bank),x=f.side*F05.transferX,y=deckY+tideValue(tide)+D.lowerY;
 return {bank,en:boatEN(bank,x,0),world:toWorld(...boatEN(bank,x,0),y),side:f.side,local:[x,D.lowerY,0],height:y};
}
export function sideDockPlate(bank,deckY=-.11,tide=0){
 const f=berthFrame(bank),top=deckY+tideValue(tide)+D.lowerY+F05.pontoonDelta,seam=fixedSideSeam(bank,deckY,tide);
 let start=add(f.contact,f.out,-F05.plateInboard);
 return {start:{en:start,y:top},end:{en:seam.en,y:seam.height},width:F05.plateHalfWidth*2,
  horizontalM:norm(sub(seam.en,start)),grade:(top-seam.height)/norm(sub(seam.en,start))};
}
export function localAlong(side,localZ){if(side!==1&&side!==-1)throw Error('side');return side*localZ}
export function dockedSide(progress){return Math.abs(progress)<=1e-9?berthFrame('west').side:Math.abs(progress-1)<=1e-9?berthFrame('east').side:0}
export function berthOpen(bank,t){return bank==='west'?t<=1e-9:t>=1-1e-9}
export function crossingF05(t){
 // Authored center path begins/ends at collision-tested side-berth centers.
 // Clear berth sideways with dock yaw before turning into chord. Preserve
 // world-scale geographic positions, not exact historic maneuvers/speed.
 const a=berthFrame('west'),b=berthFrame('east'),u=clamp(t,0,1),wc=add(a.center,a.out,21),ec=add(b.center,b.out,21),dir=unit(sub(ec,wc)),midYaw=Math.atan2(dir[0],dir[1]);
 const lerpYaw=(r,s,k)=>r+Math.atan2(Math.sin(s-r),Math.cos(s-r))*k;
 let en,yaw;
 if(u<.045){en=mix(a.center,wc,smooth(u/.045));yaw=a.yaw;}
 else if(u>.955){en=mix(ec,b.center,smooth((u-.955)/.045));yaw=b.yaw;}
 else {let k=(u-.045)/.91;en=mix(wc,ec,smooth(k));yaw=k<.095?lerpYaw(a.yaw,midYaw,smooth(k/.095)):k>.905?lerpYaw(midYaw,b.yaw,smooth((k-.905)/.095)):midYaw}
 const w=toWorld(...en,0);return {en,x:w[0],z:w[2],yaw};
}
function row(en,y,halfWidth,role,kind){return {en:[...en],y,halfWidth,role,kind}}
function addArc(r){let arc=0;return r.map((v,i)=>{if(i)arc+=norm(sub(v.en,r[i-1].en));return {...v,arc}})}
function bridgePoint(A,B,C,firstY,lastY){return firstY+(lastY-firstY)*norm(sub(B,A))/(norm(sub(B,A))+norm(sub(C,B)))}
export function f05Routes(deckY=-.11,tide=0){
 tide=tideValue(tide);let lower=deckY+tide+D.lowerY,pont=lower+F05.pontoonDelta;
 let w=TERMINAL_ROUTES.west,e=TERMINAL_ROUTES.east,fw=berthFrame('west'),fe=berthFrame('east');
 // Original mapped shore and hall coordinates unchanged. Floating entry
 // chosen on mapped pier strip; exact deck elevation and fit are authored.
 const wp=dot(sub(w[6].en,fw.marker),fw.tangent),wEntry=pontoonEN('west',wp,-3.50),wMid=pontoonEN('west',wp,-1.80),wBerth=pontoonEN('west',fw.shift,-1.80),wPlate=sideDockPlate('west',deckY,tide),wSafe=safeSideHandoff('west',deckY,tide),wSeam=fixedSideSeam('west',deckY,tide);
 const ep=dot(sub(e[2].en,fe.marker),fe.tangent),eEntry=pontoonEN('east',ep,-3.50),eMid=pontoonEN('east',ep,-1.80),eBerth=pontoonEN('east',fe.shift,-1.80),ePlate=sideDockPlate('east',deckY,tide),eSafe=safeSideHandoff('east',deckY,tide),eSeam=fixedSideSeam('east',deckY,tide);
 const west=[
  ...w.slice(0,6).map(v=>row(v.en,deckY+v.offset,v.halfWidth,v.role,'fixed')),
  row(w[6].en,bridgePoint(w[5].en,w[6].en,wEntry,deckY+w[5].offset,pont),1.2,'original mapped west gangway bend','gangway'),
  row(wEntry,pont,1.24,'floating platform landward landing','gangway'),
  row(wMid,pont,1.1,'floating walkway turn','pontoon'),
  row(wBerth,pont,1.1,'+10 m seaward-edge side berth (inferred)','pontoon'),
  row(wPlate.start.en,pont,.80,'articulated plate hinge','pontoon'),
  row(wSeam.en,lower,F05.transferHalfWidth,'F04 exact lower side floor edge','plate'),
  row(wSafe.en,lower,F05.transferHalfWidth,'inside lower deck handoff','boat')
 ];
 const east=[
  row(eSafe.en,lower,F05.transferHalfWidth,'inside lower deck handoff','boat'),
  row(eSeam.en,lower,F05.transferHalfWidth,'F04 exact lower side floor edge','boat'),
  row(ePlate.start.en,pont,.80,'articulated plate hinge','plate'),
  row(eBerth,pont,1.10,'floating side berth (inferred)','pontoon'),
  row(eMid,pont,1.10,'floating walkway turn','pontoon'),
  row(eEntry,pont,1.24,'floating platform landing','pontoon'),
  row(e[2].en,bridgePoint(eEntry,e[2].en,e[3].en,pont,deckY+e[3].offset),1.2,'original mapped east gangway bend','gangway'),
  ...e.slice(3).map((v,i)=>row(v.en,deckY+v.offset,v.halfWidth,v.role,i===0?'gangway':'fixed'))
 ];
 // Avoid tiny turn from eBerth to eMid: because they lie at same cross-shore
 // coordinate, the two distinct recorded positions remain 0.36m apart.
 return {west:addArc(west),east:addArc(east),deckY,tide,pontoonY:pont,lowerFloorY:lower};
}
export function f05Length(bank,deckY=-.11,tide=0){return f05Routes(deckY,tide)[bank].at(-1).arc}
export function sampleF05(bank,arc,lateral=0,deckY=-.11,tide=0,routes=null){
 const a=(routes||f05Routes(deckY,tide))[bank];arc=clamp(arc,0,a.at(-1).arc);
 let i=Math.max(1,a.findIndex(r=>r.arc>=arc)),A=a[i-1],B=a[i],f=clamp((arc-A.arc)/(B.arc-A.arc),0,1),d=unit(sub(B.en,A.en)),right=[-d[1],d[0]],width=A.halfWidth+(B.halfWidth-A.halfWidth)*f,left=clamp(lateral,-width,width),en=add(mix(A.en,B.en,f),right,left),y=A.y+(B.y-A.y)*f;
 return {bank,arc,lateral:left,halfWidth:width,segment:i-1,en,y,eyeY:y+D.eye,heading:Math.atan2(d[0],-d[1])*180/Math.PI,world:toWorld(...en,y),kind:B.kind};
}
export function f05MaxGrade(bank,deckY=-.11,tide=0){
 return Math.max(...f05Routes(deckY,tide)[bank].slice(1).map((p,i)=>{let a=f05Routes(deckY,tide)[bank][i];return Math.abs((p.y-a.y)/(p.arc-a.arc))}))
}
const pointInside=(q,p)=>{let v=false;for(let i=0;i<p.length-1;i++){let a=p[i],b=p[i+1];if((a[1]>q[1])!== (b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])v=!v}return v};
function hullTest(pose,polys,step=.32){
 const tangent=[Math.sin(pose.yaw),Math.cos(pose.yaw)],out=[-Math.cos(pose.yaw),Math.sin(pose.yaw)];let n=0,intersects=0;
 for(let z=-F05.halfHullLength;z<=F05.halfHullLength;z+=step)for(let x=-F05.halfHullBeam;x<=F05.halfHullBeam;x+=step){
  if(Math.hypot(Math.max(0,Math.abs(z)-(F05.halfHullLength-2.3)),Math.max(0,Math.abs(x)-(F05.halfHullBeam-2.3)))>2.3)continue;
  const en=add(add(pose.en,tangent,z),out,x);n++;if(polys.some(poly=>pointInside(en,poly)))intersects++;
 }
 return {samples:n,intersections:intersects};
}
export function f05MapAudit(){
 let rs={},polys=[];
 for(let bank of ['west','east']){let d=data[bank];for(let [id,v] of Object.entries(terminalSource.data[bank].ways))if(v.tags.man_made==='pier'&&v.en.length>=4&&norm(sub(v.en[0],v.en.at(-1)))<.03)polys.push(v.en)}
 for(let bank of ['west','east']){
  let f=berthFrame(bank),p=terminalSource.data[bank].ways[f.way].en,stripN=0,stripBad=0;
  for(let a=f.strip[0]+.10;a<f.strip[1]-.10;a+=.25)for(let x=-3.52;x<-.045;x+=.25){stripN++;if(!pointInside(pontoonEN(bank,a,x),p))stripBad++}
  rs[bank]={marker:f.marker,contact:f.contact,shiftM:f.shift,side:f.side,stripSamples:stripN,stripOutside:stripBad,
   hull:hullTest({en:f.center,yaw:f.yaw},polys,.19),grade:[-F05.maxTide,0,F05.maxTide].map(t=>[t,f05MaxGrade(bank,-.11,t)]),plateGrade:sideDockPlate(bank).grade,
   seamM:norm(sub(fixedSideSeam(bank).en,f.contact))};
 }
 let sampled=0,overlap=0,first=null;
 for(let i=0;i<=120;i++){let t=i/120,h=hullTest(crossingF05(t),polys,.55);sampled+=h.samples;overlap+=h.intersections;if(h.intersections&&first===null)first=t;}
 return {banks:rs,passage:{samples:sampled,intersections:overlap,firstBadT:first},note:'Horizontal sampled rounded nominal hull vs mapped pier areas only; not a survey or navigation safety test.'};
}
// Transfer state carries exact position across the seam; not a camera teleport.
// Route positive longitudinal motion is west land->boat, east boat->land.
// World gaze is independent. Afloat never opens either ramp/side gate.
export function makeF05Traversal({deckY=-.11,tide=0,advanceDeck=advanceF04}={}){
 if(typeof advanceDeck!=='function')throw Error('F05 advanceDeck must be a native-compatible function');
 const routes=f05Routes(deckY,tide);let s={stage:'west',arc:0,lateral:0,level:'lower',x:0,z:0,progress:0,riding:false};
 function routeAdvance(ds,dl=0){
  if(s.stage==='deck')return {...s};const bank=s.stage,a=routes[bank],len=a.at(-1).arc,old=s.arc;
  if(!berthOpen(bank,s.progress)){
   const stopArc=bank==='west'?a[a.findIndex(r=>r.role==='articulated plate hinge')].arc:a[a.findIndex(r=>r.role==='articulated plate hinge')].arc;
   s.arc=bank==='west'?Math.min(stopArc,clamp(old+ds,0,len)):Math.max(stopArc,clamp(old+ds,0,len));
  } else s.arc=clamp(old+ds,0,len);
  const p=sampleF05(bank,s.arc,s.lateral+dl,deckY,tide,routes);s.lateral=p.lateral;
  if(berthOpen(bank,s.progress)&&((bank==='west'&&ds>0&&s.arc>=len-1e-8)||(bank==='east'&&ds<0&&s.arc<=1e-8))){
   const [x,z]=boatLocalAtDock(bank,p.en);s={...s,stage:'deck',level:'lower',x,z};
   const extra=bank==='west'?Math.max(0,ds-(len-old)):Math.max(0,-ds-old);
   if(extra>0){const next=advanceDeck(s,-berthFrame(bank).side*extra,0,berthFrame(bank).side);Object.assign(s,next)}
  }
  return {...s};
 }
 function deckAdvance(dx,dz,dt=0){
  if(s.stage!=='deck')return {...s};if(dt<0||![dx,dz,dt].every(Number.isFinite))throw Error('finite movement');
  if(s.riding){s.progress=clamp(s.progress+dt/F05.duration,0,1);if(s.progress>=1)s.riding=false}
  const side=dockedSide(s.progress),n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.03));
  for(let i=0;i<n;i++){
   let x=s.x+dx/n,z=s.z+dz/n;
   if(side&&s.level==='lower'&&side*dx>0&&side*x>=F05.transferX&&side*s.x<F05.transferX+1e-7&&Math.abs(z)<=F05.transferHalfWidth){
    const bank=s.progress<=1e-9?'west':'east',arc=bank==='west'?routes.west.at(-1).arc:0,
      en=boatEN(bank,side*F05.transferX,z),center=sampleF05(bank,arc,0,deckY,tide,routes);
    const stepDir=bank==='west'?unit(sub(routes.west.at(-1).en,routes.west.at(-2).en)):unit(sub(routes.east[1].en,routes.east[0].en));
    const lateral=dot(sub(en,center.en),[-stepDir[1],stepDir[0]]);
    s={...s,stage:bank,arc,lateral};let extra=Math.max(0,Math.abs(dx)*(1-i/n)-Math.abs(F05.transferX-Math.abs(x-dx/n)));
    if(extra>0)routeAdvance(bank==='west'?-extra:extra,0);break;
   }
   Object.assign(s,advanceDeck(s,dx/n,dz/n,side));
  }
  return {...s};
 }
 function depart(){if(s.stage==='deck'&&s.progress<=1e-9&&Math.abs(s.x)<=4.40){s.riding=true;return true}return false}
 function inspect(p){s={...s,...p};return {...s}}
 return {routes,routeAdvance,deckAdvance,depart,inspect,get state(){return {...s}}};
}
