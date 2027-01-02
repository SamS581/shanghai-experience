// Dimensions public; detailed deck circulation is an interpretation, not surveyed.
export const F04={length:27,beam:10.6,depth:2.4,draft:1.6,upperY:0,lowerY:-2.72,waterY:-3.52,eye:1.65,upperHalfZ:13.33,upperHalfX:5.22,deckCorner:2.30,
  cabin:{x:3.72,z0:-7.35,z1:7.8},bridge:{x:3.76,z0:-10.30,z1:-7.35},stair:{x0:-1.64,x1:-.10,z0:7.9,z1:11.54,n:16}};
export function roundedInside(x,z,hw,hl,r,margin=0){
 const rx=hw-r,rz=hl-r,a=Math.max(0,Math.abs(x)-rx),b=Math.max(0,Math.abs(z)-rz);
 return Math.hypot(a,b)<=r-margin;
}
const within=(x,a,b)=>x>=a&&x<=b;
export function stairFloor(z){const s=F04.stair,t=Math.max(0,Math.min(1,(z-s.z0)/(s.z1-s.z0)));return F04.lowerY+(Math.min(s.n,Math.floor(t*s.n)+1)/s.n)*(-F04.lowerY)}
export function isStair(x,z,margin=0){const s=F04.stair;return within(x,s.x0+margin,s.x1-margin)&&within(z,s.z0,s.z1);}
export function sideBoardingSeam(side){if(side!==1&&side!==-1)throw Error('side must be +/-1');return {x:side*F04.upperHalfX,y:F04.lowerY,z:0,openingWidth:2.1,doorX:side*4.74,role:'Interpreted central lower side opening; align to a surveyed/articulated terminal at actual berth.'};}
export function canOccupy(level,x,z,openSide=0){
 if(!roundedInside(x,z,F04.upperHalfX,F04.upperHalfZ,F04.deckCorner,.20))return false;
 const a=Math.abs(x),c=F04.cabin,b=F04.bridge,s=F04.stair;
 if(level==='stair')return x>s.x0+.16&&x<s.x1-.16&&z>=s.z0-.05&&z<=s.z1+.12;
 if(level==='upper'){
  if(z>b.z0-.15&&z<b.z1+.12&&a<b.x+.16)return false;
  if(z>c.z0-.12&&z<c.z1+.12){
   // Broad cabin wall with two side openings between seat groups.
   if(a>c.x-.18&&a<c.x+.18&&!within(z,.26,1.74))return false;
   if(z>c.z1-.17&&z<c.z1+.16&&a<c.x&&!within(x,1.00,2.38))return false;
   if(z<c.z1-.20&&z>c.z0+.2&&a>2.42&&a<c.x-.19&&!within(z,-.18,1.95))return false;
  }
  if(x>s.x0-.16&&x<s.x1+.16&&z>s.z0-.14&&z<s.z1-.05)return false;
  return true;
 }
 if(level==='lower'){
  // Lower side seating/display zone and pilot bow equipment. Wide flat central aisle.
  if(z< -10.6&&a>3.0)return false;
  // The actual door is lower, midship and side-facing. It is not a
  // shortcut to open water, and closing the gate blocks the approach.
  if(z>-9.55&&z<9.55&&a>4.49&&(!within(z,-.83,.83)||Math.sign(x)!==openSide))return false;
  if(a>3.24&&a<4.64&&!within(z,-1.15,1.15)&&z>-9.4&&z<8.0)return false;
  if(z>7.90&&z<11.55&&x>F04.stair.x0-.16&&x<F04.stair.x1+.16)return false;
  return true;
 }
 return false;
}
export function navFloor(level,x,z){if(level==='upper')return 0;if(level==='lower')return F04.lowerY;if(level==='stair')return stairFloor(z);throw Error('invalid floor');}
export function initialF04(){return {level:'lower',x:0,z:0}}
export function advanceF04(state,dx,dz,openSide=0){
 // Fixed small substeps prevent thin panel tunneling; no teleport between decks.
 let cur={...state},n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035)),stepX=dx/n,stepZ=dz/n;
 for(let i=0;i<n;i++){
   let x=cur.x+stepX,z=cur.z+stepZ,l=cur.level,s=F04.stair;
   if(l==='lower'&&isStair(x,z,.17)&&cur.z<=s.z0+.035)l='stair';
   if(l==='upper'&&isStair(x,z,.17)&&cur.z>=s.z1-.035)l='stair';
   if(l==='stair'&&z>s.z1){l='upper';z=Math.max(z,s.z1+.02);}
   if(l==='stair'&&z<s.z0){l='lower';}
   if(canOccupy(l,x,z,openSide))cur={level:l,x,z};
 }
 return cur;
}

