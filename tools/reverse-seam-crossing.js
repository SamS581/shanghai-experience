// Reverse join between two authored native route frames at a sharp turn.
// Intersect the *actual* final connector cross-section independent of which
// signed side the terminal approaches from; caller still verifies exact
// forward projection, native supports and height tolerances.
const finite2=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const normalize=v=>{const n=Math.hypot(...v);return n>1e-10?v.map(x=>x/n):null};
export function reverseSeamCrossing({origin,previous,lateralOne,from,to,along,epsilon=.001}){
 if(![origin,previous,lateralOne,from,to].every(finite2)||!(along<0)||!Number.isFinite(epsilon)||epsilon<=0)return null;
 const u=normalize(sub(origin,previous)),v=sub(lateralOne,origin),vv=dot(v,v);if(!u||vv<1e-10||Math.abs(dot(u,v))>1e-5)return null;
 const t0=dot(sub(from,origin),u),t1=dot(sub(to,origin),u);
 if((t0>epsilon&&t1>epsilon)||(t0< -epsilon&&t1< -epsilon))return null;
 let f;
 if(Math.abs(t0-t1)<1e-10){if(Math.abs(t0)>epsilon)return null;f=1;}
 else {const raw=t0/(t0-t1);if(raw>=0&&raw<=1)f=raw;else if(Math.abs(t1)<=epsilon)f=1;else if(Math.abs(t0)<=epsilon)f=0;else return null;}
 const world=from.map((x,i)=>x+(to[i]-x)*f),lateral=dot(sub(world,origin),v)/vv;
 if(Math.abs(dot(sub(world,origin),u))>epsilon+1e-8)return null;
 return {world,lateral,f,t0,t1};
}
// A sharp-turn transfer may carry a held movement key whose world
// direction projects *toward* the terminal in the newly active connector
// frame. Hold this same intent at the seam rather than bounce/re-enter.
// Direction change, movement away from seam or explicit Guide releases it.
export function reverseTurnIntent(direction){return finite2(direction)?normalize(direction):null;}
export function reverseTurnGate(intent,{direction,guide,along,arc,length}){
 if(!intent)return {hold:false,intent:null};
 if(guide||arc<length-.05||along< -1e-8)return {hold:false,intent:null};
 if(!finite2(direction))return {hold:false,intent:null};
 const d=normalize(direction);if(!d)return {hold:false,intent};
 if(dot(d,intent)<Math.cos(15*Math.PI/180))return {hold:false,intent:null};
 return {hold:along>=0&&arc>=length-.05,intent};
}
