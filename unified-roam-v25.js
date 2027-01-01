// Source-aligned diagnostic controller; constraints come from the modeled
// upper-deck / crosswalk profile. No real-world access certification.
// EN: +E east, +S south; compass bearing 0 north, 90 east.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const WALK_SPEED_MPS=1.35;
export const EYE_HEIGHT_M=1.65;
export const FERRY_DURATION_S=82; // Authored time compression, real crossing longer.
export function headingVector(bearing){
 const a=bearing*Math.PI/180;return [Math.sin(a),-Math.cos(a)];
}
export function normalizedInput(forward,right,bearing){
 const f=headingVector(bearing),r=headingVector(bearing+90);
 const d=Math.hypot(forward,right);if(d>1){forward/=d;right/=d}
 return [f[0]*forward+r[0]*right,f[1]*forward+r[1]*right];
}
export function deckEnvelope(x,z){
 // Verified F01 hull upper walking surface Y=0, 7.96m ×25m. Restrict
 // the cabin to the clear central aisle; narrower central door throat.
 const az=Math.abs(z),limit=az>=7.50&&az<=8.65?1.48:az>8.65?2.65:2.08;
 return Math.abs(x)<=limit&&az<=11.65;
}
export function nearestPathPoint(path,e,s){
 let best={d:Infinity,index:0,t:0,point:[path[0].e,path[0].s]};
 for(let i=0;i<path.length-1;i++){
  const a=path[i],b=path[i+1],dx=b.e-a.e,dy=b.s-a.s,q=dx*dx+dy*dy;
  const t=q?clamp(((e-a.e)*dx+(s-a.s)*dy)/q,0,1):0;
  const x=a.e+t*dx,y=a.s+t*dy,d=(x-e)**2+(y-s)**2;
  if(d<best.d)best={d,index:i,t,point:[x,y]};
 }
 return best;
}
export function guideTarget(path,e,s,lookahead=1.6){
 const n=nearestPathPoint(path,e,s);let i=n.index;let [pe,ps]=n.point;
 if(n.d>.36)return [pe,ps];
 let left=lookahead;
 while(i<path.length-1){const b=path[i+1],d=Math.hypot(b.e-pe,b.s-ps);if(d>left)return [pe+(b.e-pe)*left/d,ps+(b.s-ps)*left/d];left-=d;pe=b.e;ps=b.s;i++}
 return [pe,ps];
}
export function createRoamController({terrainPlan,mouth,reveal,footprintMargin,groundHeight,deckSupported,routePath,extraLandDomain=null}){
 const endpoint=terrainPlan.routeEnd;
 const state={area:'land',e:reveal[0],s:reveal[1],y:EYE_HEIGHT_M,x:0,z:9.6,bearing:95,pitch:4,guide:false,thread:false,ferryProgress:0,ferryMoving:false,elapsed:0,distanceM:0,blockedMoves:0};
 function landDomain(e,s){
  const upper=s>=terrainPlan.routeStart-.015&&s<=endpoint+.015&&terrainPlan.clearance(e,s).valid;
  const crossing=e>=mouth[0]+.65&&e<=reveal[0]+.06&&Math.abs(s-mouth[1])<=.85;
  return (upper||crossing||extraLandDomain?.(e,s))&&footprintMargin(e,s)>=.65;
 }
 function tryLand(e,s,init=false){
  if(!landDomain(e,s))return false;
  const floor=groundHeight(e,s);
  if(!Number.isFinite(floor))return false;
  if(!init&&Math.abs(floor-(state.y-EYE_HEIGHT_M))>.225)return false;
  state.distanceM+=init?0:Math.hypot(e-state.e,s-state.s);state.e=e;state.s=s;state.y=floor+EYE_HEIGHT_M;return true;
 }
 function tryDeck(x,z,init=false){
  if(!deckEnvelope(x,z)||!deckSupported(x,z))return false;
  state.distanceM+=init?0:Math.hypot(x-state.x,z-state.z);state.x=x;state.z=z;return true;
 }
 function startLand(e,s,bearing=95,pitch=4){
  state.area='land';state.guide=false;state.ferryMoving=false;state.bearing=bearing;state.pitch=pitch;state.distanceM=0;state.blockedMoves=0;
  if(!tryLand(e,s,true))throw Error('Start pose outside source-aligned modeled land domain');
  return {...state};
 }
 function startFerry(x=1.8,z=-9.6,progress=0,bearing=80,pitch=4){
  state.area='ferry';state.guide=false;state.ferryMoving=false;state.ferryProgress=clamp(progress,0,1);state.bearing=bearing;state.pitch=pitch;state.distanceM=0;state.blockedMoves=0;
  if(!tryDeck(x,z,true))throw Error('Start pose outside modeled ferry aisle/open deck');
  return {...state};
 }
 function look(dYaw,dPitch){state.bearing=(state.bearing+dYaw+3600)%360;state.pitch=clamp(state.pitch+dPitch,-86,86);return {...state};}
 function setGuide(enabled){if(state.area==='land'){state.guide=!!enabled;state.thread=!!enabled;}return {...state};}
 function setThread(enabled){state.thread=!!enabled;return {...state};}
 function cruise(enabled){state.ferryMoving=!!enabled&&state.area==='ferry'&&state.ferryProgress<1;return {...state};}
 function advance(seconds,input={},yaw=0){
  // Deterministic substeps protect floor/obstacle boundaries, including a
  // .17m surveyed-candidate crosswalk step. No frame-rate-dependent teleport.
  if(!Number.isFinite(seconds)||seconds<0||seconds>600)throw Error('Invalid elapsed time');
  let rem=seconds;
  while(rem>1e-8){
   const dt=Math.min(.05,rem);rem-=dt;state.elapsed+=dt;
   let fw=clamp(input.forward||0,-1,1),rt=clamp(input.right||0,-1,1);
   const moving=Math.abs(fw)+Math.abs(rt)>1e-7;
   if(moving&&state.guide)state.guide=false;
   let [de,ds]=normalizedInput(fw,rt,state.bearing),d=WALK_SPEED_MPS*dt;
   if(state.area==='land'){
    if(state.guide&&!moving){
     const t=guideTarget(routePath,state.e,state.s);de=t[0]-state.e;ds=t[1]-state.s;
     const l=Math.hypot(de,ds);
     const last=routePath.at(-1);
     if(l<.035&&Math.hypot(state.e-last.e,state.s-last.s)<.10){state.guide=false;de=ds=0;}
     else if(l>1e-8){d=Math.min(d,l);de/=l;ds/=l;}
    }
    if(Math.hypot(de,ds)>1e-8&&!tryLand(state.e+de*d,state.s+ds*d)){
     // Slide along allowed boundary, no crossing the rail/planting envelope.
     if(Math.abs(de)>1e-8&&tryLand(state.e+de*d,state.s)){}
     else if(Math.abs(ds)>1e-8&&tryLand(state.e,state.s+ds*d)){}
     else {state.blockedMoves++;if(state.guide)state.guide=false;}
    }
   }else{
    // World movement direction converted to vessel local X/Z.
    // toWorld reverses EN axes, so rotate inverse vessel Y.
    const wx=-de,wz=-ds,co=Math.cos(yaw),si=Math.sin(yaw);
    const dx=co*wx-si*wz,dz=si*wx+co*wz;
    if(Math.hypot(dx,dz)>1e-8&&!tryDeck(state.x+dx*d,state.z+dz*d)){
     if(Math.abs(dx)>1e-8&&tryDeck(state.x+dx*d,state.z)){}
     else if(Math.abs(dz)>1e-8&&tryDeck(state.x,state.z+dz*d)){}
     else state.blockedMoves++;
    }
    if(state.ferryMoving){state.ferryProgress=Math.min(1,state.ferryProgress+dt/FERRY_DURATION_S);if(state.ferryProgress>=1)state.ferryMoving=false;}
   }
  }
  return {...state};
 }
 return {state,landDomain,startLand,startFerry,look,setGuide,setThread,cruise,advance};
}
