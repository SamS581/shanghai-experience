export const stops=['Wukang Mansion','Yuyuan','The Bund','Huangpu Ferry','Lujiazui']
export const times=['3:45 PM','5:15 PM','6:30 PM','7:15 PM (scripted)','8:00 PM']
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const ease=x=>(1-Math.cos(Math.PI*clamp(x)))/2
export function center(s){
 if(s>=110&&s<170)return 2.4*Math.asin(Math.sin((s-110)*Math.PI/6))*2/Math.PI
 if(s>=525&&s<=645)return 26*Math.sin(Math.PI*(s-525)/120)**2
 return 0
}
export const width=s=>s<94?2.85:s<106?1.55:s<171?1.19:s<182?1.5:s<466?3:s<481?1.4:s<483?2.65:s<486?1.4:s<499?2.65:s<502?1.4:s<504?2.65:s<518?1.4:s<525?1.5:s<645?3:s<652?1.8:10
export const act=s=>+(s>=100)+ +(s>=240)+ +(s>=480)+ +(s>=505)
export const height=(s,lift)=>1.8*clamp((s-468)/12)+3*clamp((s-505)/12)+3.2*clamp((s-517)/8)+538*ease(lift/15)
export function advance(p,dx,ds,dt){
 const lo=p.lift>0?645.4:p.boat>0?480.4:-4
 const hi=p.boat<82?504.6:p.lift<15?651.6:671
 const candidate=clamp(p.s+ds,lo,hi)
 // Slide against the door jamb instead of pulling the passenger sideways.
 const allowed=Math.abs(p.x+dx-center(candidate))<=width(candidate)
 if(candidate<465||candidate>519||allowed||width(candidate)>=width(p.s))p.s=candidate
 if(p.s>=484||p.boat>0)p.boat=Math.min(82,p.boat+dt)
 if(p.s>=648||p.lift>0)p.lift=Math.min(15,p.lift+dt)
 const c=center(p.s),w=width(p.s)
 p.x=clamp(p.x+dx,c-w,c+w)
 return p
}
export function drift(p,dt){
 const step=.74*dt
 if(p.boat>0&&p.boat<82){
  // Walk through the cabin to the open viewing area. Leave room at the gate.
  // Manual walking cancels the guide and can explore the entire upper deck.
  const goal=502.65
  const dx=clamp(-p.x,-step,step)
  const ds=Math.min(Math.max(0,goal-p.s),Math.sqrt(Math.max(0,step*step-dx*dx)))
  return [dx,ds]
 }
 const slope=(center(p.s+.1)-center(p.s))/.1
 const ds=step/Math.hypot(1,slope)
 const dx=center(p.s+ds)-p.x
 return [clamp(dx,-step,step),ds*Math.max(0,1-Math.max(0,Math.abs(dx)-step))]
}
