/** HR3: Native revised upper south facade. Only face-local architecture; no photo projection. */
import * as T from 'three';
import evidence from './reference/peace-hotel-hr3.json' with {type:'json'};
const pos=(x,y,z)=>new T.Vector3(x,y,z);
const hash=(x,y)=>{const a=Math.sin(x*12.9898+y*78.233)*43758.5453;return a-Math.floor(a)};
export function peaceUpperPlan(plan,L,h){
  const annexEnd=plan.ground.filter(o=>o.west).at(-1)?.x+3.015;
  if(!Number.isFinite(annexEnd))throw Error('HR3 western annex boundary unavailable');
  const channels=plan.ground.flatMap(o=>{const span=o.w*.94,count=3,spacing=span/count;return Array.from({length:count},(_,i)=>({x:o.x+((i+.5)/count-.5)*span,w:Math.min(1.20,spacing*.70),annex:!!o.west,group:o.x}));});
  const row=(i,n,lo,hi)=>{let pitch=(hi-lo)/n,y=lo+i*pitch;return {lo:y+.30,hi:y+.30+pitch*.55};};
  const annex=Array.from({length:6},(_,i)=>row(i,6,8.48,h-.95));
  const main=Array.from({length:7},(_,i)=>row(i,7,8.48,h-4.9));
  const crown={lo:h-3.85,hi:h-2.25};
  return {annexEnd,channels,annex,main,crown,lo:8.42,h};
}
export function emitPeaceUpperHR3({f,h,grade,plan,box,append,make,mineral,cleanMineral,granite,installWash,glass,iron,modeMats}){
 const p=peaceUpperPlan(plan,f.L,h),lo=p.lo,mainTop=h-4.42,annexTop=h-.73;
 // Same local metric stone as HR2B lower. Source grain regenerated independently, no photographic wall maps.
 const stone=mineral(cleanMineral||granite,cleanMineral?0xe9e5d9:0xcfbfab,[1.6,1.6],.79),trim=mineral(cleanMineral||granite,cleanMineral?0xf9f3e7:0xd9cdb6,[1.6,1.6],.77),recess=mineral(cleanMineral||granite,cleanMineral?0xb7b0a1:0x9a8b76,[1.6,1.6],.84),spandrel=mineral(cleanMineral||granite,cleanMineral?0xb6b1a6:0x998e7c,[1.6,1.6],.85);
 for(let [m,s] of [[stone,.70],[trim,.84],[recess,.52],[spandrel,.45]]){installWash(m,f,grade,'peace',s);m.normalScale?.set(.42,.42);}
 const sash=make(0x302d28,.57,.30),windowBack=make(0x343a3b,.93),v1=make(0x9a978b,.96),v2=make(0xbdb6a4,.96),v3=make(0x666d6a,.97),night=make(0xaaa18d,.85,0,{emissive:0xd9a96f,emissiveIntensity:0});modeMats.push([night,.16]);
 const curtains=[v1,v2,v3],surface=(m,x,y,z,w,H)=>append(m,new T.PlaneGeometry(w,H),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)));
 const block=(m,a,b,y0,y1,z=.0,depth=.68)=>box(f,m,(a+b)*.5,(y0+y1)*.5,z-depth*.5,b-a,y1-y0,depth);
 const window=(c,r,i,j,upper=false)=>{
  const w=c.w,H=r.hi-r.lo,mid=(r.lo+r.hi)/2,d=c.annex?.28:.34;
  // Actual protective recess, opaque backing and independent reflective glass.
  surface(windowBack,c.x,mid,-d-.21,w+.014,H+.014);
  const v=hash(i+1,j+37),wCurtain=w*(v>.83?.91:.37+hash(i,j+98)*.31),dir=hash(i,j+6)>.5?1:-1;
  const cm=v>.91?night:curtains[Math.floor(hash(i+3,j+11)*curtains.length)];
  surface(cm,c.x+dir*(w-wCurtain)*.5,mid,-d-.15,wCurtain,H-.045);
  if(v>.69&&v<.83)surface(v2,c.x-dir*w*.32,mid,-d-.135,w*.19,H*.90);
  surface(glass,c.x,mid,-d,w-.045,H-.045);
  for(let k of [-1,1])box(f,sash,c.x+k*(w*.5-.032),mid,-d+.035,.048,H,.075);
  for(let yy of [r.lo+.035,r.hi-.035])box(f,sash,c.x,yy,-d+.035,w,.060,.075);
  box(f,sash,c.x,mid,-d+.038,.044,H,.075);
  if(!upper)box(f,sash,c.x,r.lo+H*.66,-d+.038,w,.043,.075);
  block(trim,c.x-w*.51,c.x+w*.51,r.lo-.034,r.lo+.018,.025,.095);
 };
 // Western extension continuous stone planes with six separately recessed slots;
 // historic portion uses tall sunken spandrel/window channels with real pilasters.
 for(let isAnnex of [true,false]){
  const a=isAnnex?0:p.annexEnd,b=isAnnex?p.annexEnd:f.L,top=isAnnex?annexTop:mainTop,rows=isAnnex?p.annex:p.main,cols=p.channels.filter(c=>c.annex===isAnnex);
  let x0=a;for(let [i,c] of cols.entries()){let aa=c.x-c.w*.5,bb=c.x+c.w*.5;
   block(stone,x0,aa,lo,top);x0=bb;
   let y0=lo;for(let [j,r] of rows.entries()){
    const faceZ=isAnnex?-.04:-.235;block(isAnnex?stone:spandrel,aa,bb,y0,r.lo,faceZ,.42);
    // Source-observed thin horizontal spandrel rectangle with inset outline, primarily in main vertical channels.
    if(!isAnnex&&r.lo-y0>.4){const inset=.085;block(recess,aa+inset,bb-inset,y0+.11,r.lo-.10,faceZ+.018,.055);}
    window(c,r,i+(isAnnex?0:100),j);y0=r.hi;
   }
   block(isAnnex?stone:spandrel,aa,bb,y0,top,isAnnex?-.04:-.235,.40);
   if(!isAnnex)for(let k of [-1,1])block(trim,c.x+k*(c.w*.5+.032)-.028,c.x+k*(c.w*.5+.032)+.028,lo,top,.06,.12);
  }block(stone,x0,b,lo,top);
  if(!isAnnex){
   // Three-channel groups separated by substantial granite pilasters, accurate visible motif rather than unrelated ornaments.
   const groups=[...new Set(cols.map(c=>c.group))];for(let j=1;j<groups.length;j++){
    const x=(groups[j-1]+groups[j])*.5;const w=(j%4===0?.34:.19);block(trim,x-w*.5,x+w*.5,lo,top,.112,.22);
    if(j%4===0){block(trim,x-.27,x+.27,lo,lo+.36,.18,.32);block(trim,x-.25,x+.25,top-.30,top+.018,.22,.35);}
   }
  }
 }
 // Distinct western transition and the main top horizontal window band. Main roof source retains existing planar roof and eastern pyramid.
 block(stone,p.annexEnd-.21,p.annexEnd+.21,lo,h-.21,.17,.74);
 let prev=p.annexEnd;for(let [i,c] of p.channels.filter(c=>!c.annex).entries()){
   const a=c.x-c.w*.45,b=c.x+c.w*.45;block(stone,prev,a,mainTop,h-1.6);block(stone,a,b,mainTop,p.crown.lo);block(stone,a,b,p.crown.hi,h-1.6);window({...c,w:c.w*.90},p.crown,i+200,9,true);prev=b;
 }block(stone,prev,f.L,mainTop,h-1.6);block(stone,0,p.annexEnd,annexTop,h-.17);
 // Profiles are continuous square Deco compositions; omit unverifiable rooftop machine rooms and exact sculptural relief.
 const band=(m,a,b,y,H,d,z)=>box(f,m,(a+b)*.5,y,z,b-a,H,d);
 for(let [y,H,d,z] of [[mainTop+.02,.17,.38,.095],[mainTop+.18,.15,.46,.12],[h-1.56,.23,.55,.13],[h-1.35,.17,.65,.17],[h-.14,.22,.55,.095]])band(trim,p.annexEnd,f.L,y,H,d,z);
 band(trim,0,p.annexEnd,h-.415,.29,.45,.10);band(trim,0,p.annexEnd,h-.16,.18,.49,.11);
 // Source upper parapet dark inset panels and shorter vertical slots, not fabricated sky-cut holes.
 block(stone,p.annexEnd,f.L,h-1.27,h-.25,-.06,.40);
 for(let x=p.annexEnd+.38;x<f.L-.35;x+=1.36){block(trim,x-.15,x+.15,h-1.18,h-.25,.090,.18);for(let dx of [-.43,-.12,.19,.50]){if(x+dx+.075<f.L)block(recess,x+dx-.075,x+dx+.075,h-1.08,h-.38,.025,.04);}}
 return {source:evidence.scope,annexRows:p.annex.length,mainRows:p.main.length,crownRows:1,channels:p.channels.length,mainChannels:p.channels.filter(c=>!c.annex).length,westernBoundary:p.annexEnd,apertures:p.channels.length*8-p.channels.filter(c=>c.annex).length*2,limits:evidence.uncertainty};
}
