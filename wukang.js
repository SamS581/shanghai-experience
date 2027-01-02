import * as T from 'three'
export const R=4.65, left=-Math.PI/3, right=Math.PI/2, pitch=4.1
const centerX=-18.25, station=28, arc=R*(right-left)
export function frame(u,out=0){
 const t=Math.max(0,Math.min(arc,u)),a=left+t/R
 return [centerX+(R+out)*Math.sin(a)+(u-t)*Math.cos(a),
 station-(R+out)*Math.cos(a)+(u-t)*Math.sin(a),a]
}
export function mansion({box,part,mat,tex,brick,iron,pole,arcade,arcadeSlot}){
 let seed=903
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const limestone=mat(0xcebea7),light=mat(0xe4d8c6),shadow=mat(0x756453),door=mat(0x4c2117)
 const panes=Array.from({length:5},(_,i)=>{
 const texture=tex(256,256,g=>{
 const sky=g.createLinearGradient(0,0,0,256)
 sky.addColorStop(0,['#272527','#3b3e40','#262a31','#867363','#1f242a'][i]);sky.addColorStop(.4,'#59636a');sky.addColorStop(1,'#93a2a3')
 g.fillStyle=sky;g.fillRect(0,0,256,256)
 g.fillStyle='#19232788'
 for(let x=0;x<256;x+=27){const y=152+rng()*95;g.fillRect(x,y,28,256-y)}
 for(let j=0;j<90;j++){g.fillStyle='#11231c66';g.beginPath();g.arc(rng()*256,210+rng()*75,4+rng()*18,0,7);g.fill()}
 if(i===3||i===4)for(let k=0;k<256;k+=4){g.fillStyle='rgba(232,209,172,'+(.21+rng()*.24)+')';g.fillRect(k,0,4,i===4?86:211)}
 for(let x=0;x<=256;x+=32){g.fillStyle='#332923';g.fillRect(x,0,3,256);g.fillStyle='#b9aa8d';g.fillRect(x+3,0,1,256)}
 for(let y=0;y<256;y+=48){g.fillStyle='#2c2521';g.fillRect(0,y,256,3)}
 })
 const glazing=mat(0xe0ebfa,{map:texture,roughness:.27,metalness:.18,emissiveMap:texture,emissive:0x606465})
 glazing.userData.room=i===3?1:i===4?.56:0
 return glazing
 })
 const bays=[]
 for(let i=0;i<3;i++)bays.push([(i+.5)*arc/3,arc/3,i-1,true])
 for(let i=0;i<15;i++)for(let side of [-1,1])bays.push([(side===1?arc:0)+side*(i+.5)*pitch,pitch,i+2,false])
 // Span a horizontal band along the arc, extending its width at larger radii.
 function band(c,u,y,out,w,h,d){
 const count=u>=0&&u<=arc?Math.max(3,Math.ceil(w/.36)):1
 for(let i=0;i<count;i++){
 const v=u+w*((i+.5)/count-.5),[x,s,a]=frame(v,out)
 const width=w/count*(v>0&&v<arc?1+(out+d*.5)/R:1)
 box(c,x,y,s,width+.009,h,d,a)
 }
 }
 function flat(c,u,y,out,w,h,d){
 const [x,s,a]=frame(u,out);box(c,x,y,s,w,h,d,a)
 }
 // Spandrels are a solid extrusion with a semicircular opening.
 const shape=new T.Shape()
 shape.moveTo(-2.05,0);shape.lineTo(-1.59,0)
 shape.absarc(0,0,1.59,Math.PI,0,true)
 shape.lineTo(2.05,0);shape.lineTo(2.05,2.1);shape.lineTo(-2.05,2.1);shape.closePath()
 const arch=new T.ExtrudeGeometry(shape,{depth:.75,bevelEnabled:false,curveSegments:18})
 for(let [u,w,n,nose] of bays){
 const [x,s,a]=frame(u,-.73)
 if(arcade){
  part(arcade.geometry,arcade.material,x,2.71,s,w/4.1,1,1,a).multiply(arcade.matrix)
  arcade.info.bays++
 }else if(arcadeSlot){
  arcadeSlot.place(x,2.71,s,w/4.1,1,1,a)
  arcadeSlot.fallback(()=>part(arch,limestone,x,2.71,s,w/4.1,1,1,a))
 }else part(arch,limestone,x,2.71,s,w/4.1,1,1,a)
 const pier=u-w/2
 flat(limestone,pier,1.35,-.3,.89,2.71,.98)
 for(let j=0;j<8;j++)flat(j===0?shadow:light,pier,.17+j*.335,-.28,j===0?1.05:.94,.31,1.03)
 for(let [y,ww] of [[.42,1.07],[2.52,1.02],[2.65,1.15],[2.74,1.24]])flat(limestone,pier,y,-.28,ww,.105,1.17)
 const archTrim=()=>{for(let j=0;j<19;j++){
 const b=(j+.5)*Math.PI/19,l=1.69*Math.cos(b)
 box(j===9?light:limestone,x+l*Math.cos(a)+.79*Math.sin(a),2.71+1.69*Math.sin(b),s+l*Math.sin(a)-.79*Math.cos(a),.276,j===9?.43:.22,.19,a,b+Math.PI/2)
 }}
 if(!arcade){if(arcadeSlot)arcadeSlot.fallback(archTrim);else archTrim()}
 band(shadow,u,2.31,-2.36,w,4.78,.31)
 flat(nose?door:panes[n%4],u,1.88,-1.96,nose?1.7:3.47,3.8,.26)
 for(let k=-1;k<=1;k++)flat(door,u+k*.79,1.9,-1.78,.082,3.78,.1)
 flat(light,u,3.46,-1.77,3.26,.12,.15)
 band(shadow,u,4.6,-1.13,w,.16,2.45)
 band(limestone,u,6.54,-.26,w,3.49,.55)
 for(let j=0;j<9;j++){
 for(let side of [-1,1])flat(light,u+side*1.59,4.96+j*.37,.04,.89,.34,.11)
 }
 const stack=nose?n===0:n%4===0||n%4===1
 for(let floor=1;floor<8;floor++){
 const y=floor===1?6.43:10.1+(floor-2)*3.66
 const top=floor===7,bal=floor===2||floor>2&&!top&&stack
 const projection=stack&&floor>=2&&!top?.32:0
 if(floor>1){
 // Rectangular masonry panels keep brick scale stable at grazing angles.
 flat(top?limestone:brick,u,y,-.45,w+.13,3.67,.98)
 if(projection)flat(brick,u,y,.14,3.05,3.65,.53)
 }
 const ww=nose&&n===0?2.54:stack?2.23:1.75,hh=floor===1?1.82:bal?2.6:1.98
 const wy=y-(bal?.18:0),out=projection+.12
 flat(shadow,u,wy,out,ww+.24,hh+.2,.19)
 flat(panes[Math.floor(rng()*5)],u,wy,out+.106,ww,hh,.066)
 for(let k of [-.5,0,.5])flat(iron,u+ww*k,wy,out+.155,.056,hh,.07)
 flat(iron,u,wy+.48,out+.161,ww,.066,.08)
 for(let side of [-1,1])flat(light,u+side*(ww/2+.088),wy,out+.08,.104,hh+.26,.25)
 flat(limestone,u,wy-hh/2-.09,out+.105,ww+.45,.15,.46)
 flat(light,u,wy+hh/2+.16,out+.09,ww+.38,.12,.31)
 if(bal||top){
 const by=y-1.6,bw=floor===2||top?w:3.25,depth=projection+(floor===2?.77:1.05)
 band(shadow,u,by-.1,depth*.5,bw,.14,depth+.19)
 band(light,u,by+.02,depth*.5,bw,.14,depth+.25)
 if(floor===2){
 for(let k=0;k<12;k++)flat(limestone,u+(k-5.5)*bw/12,by+.51,depth,.16,.89,.2)
 band(light,u,by+.96,depth,bw,.16,.32)
 }else{
 for(let k=0;k<=18;k++)flat(iron,u+(k/18-.5)*bw,by+.56,depth,.026,.99,.029)
 for(let dy of [.18,.83,1.04])band(iron,u,by+dy,depth,bw,.048,.054)
 for(let side of [-1,1])flat(iron,u+side*bw/2,by+1.04,depth/2,.055,.06,depth)
 }
 }
 }
 for(const [y,h,d] of [[4.7,.16,.53],[4.86,.1,.75],[8.05,.26,1.3],[8.23,.14,1.68],[26.5,.25,1.32],[26.72,.17,1.98],[29.87,.31,1.13],[30.13,.14,1.6],[30.46,.24,1.04]])band(light,u,y,.11,w,h,d)
 for(let j=0;j<8;j++)flat(limestone,u+(j-3.5)*w/8,26.26,.3,.19,.33,.57)
 if(n%4===0){
 const [px,ps]=frame(pier,.285)
 pole(shadow,px,15.55,ps,.106,21.3,.106)
 for(let k=0;k<10;k++)pole(iron,px,5.3+k*2.15,ps,.14,.08,.14)
 }
 }
}
