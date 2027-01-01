import * as T from 'three'
import {frame,R,left,right} from './wukang.js'
export function streetscape({box,pole,oval,mat,tex,part,beam,planeTree}){
 const steel=0x323638,cream=0xd2c5ad,yellow=0xe1b13b
 let seed=127
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function paving(road){
 return tex(1024,1024,(g,w,h)=>{
 g.fillStyle=road?'#4b4d51':'#746f68';g.fillRect(0,0,w,h)
 if(!road)for(let y=0;y<16;y++)for(let x=-1;x<8;x++){
 const a=x*128+64*(y%2),b=y*64
 g.fillStyle='hsl(35 6% '+(51+random()*11)+'%)';g.fillRect(a+1,b+1,126,62)
 g.fillStyle='#eee6d478';g.fillRect(a+1,b+1,126,1)
 }
 let pixels=g.getImageData(0,0,w,h)
 for(let i=0;i<pixels.data.length;i+=4){
 const n=(random()+random()-1)*(road?53:33)
 for(let j=0;j<3;j++)pixels.data[i+j]+=n
 }
 g.putImageData(pixels,0,0)
 if(road){
 for(let j=0;j<32;j++){
 let x=random()*w,y=random()*h
 g.strokeStyle='#19191948';g.beginPath();g.moveTo(x,y)
 for(let k=0;k<14;k++){x+=random()*10-4;y+=random()*9;g.lineTo(x,y)}
 g.stroke()
 }
 for(let x of [159,361,670,864]){
 const gradient=g.createLinearGradient(x-62,0,x+62,0)
 gradient.addColorStop(0,'#00000000');gradient.addColorStop(.5,'#00000022');gradient.addColorStop(1,'#00000000')
 g.fillStyle=gradient;g.fillRect(x-62,0,124,h)
 }
 }
 })
 }
 const road=mat(0xffffff,{map:paving(true),roughness:.88}),slabs=mat(0xffffff,{map:paving(false)})
 const curb=mat(0xb5aa98),paint=mat(0xe4ddca)
 for(let x=-76;x<62;x+=8)for(let s=-32;s<105;s+=8)box(road,x,-.224,s,8,.208,8)
 for(let i=-20;i<=99;i+=8)box(slabs,0,-.1,i,8,.2,8)
 for(let side of [-1,1]){
 for(let s=-18;s<99;s+=1.2)box(curb,side*3.94,-.061,s,.19,.16,1.19)
 for(let s=27;s<89;s+=6)box(paint,side*7,-.112,s,.118,.008,2.4)
 for(let s=25;s<89;s+=4)box(yellow,side*4.18,-.109,s,.112,.015,4)
 for(let s=-17;s<94;s+=.4){
 const x=side*2.15
 box(0xc5ac78,x,.004,s,.36,.011,.392)
 for(let i=-1;i<=1;i++)box(0xdac394,x+i*.102,.014,s,.038,.009,.34)
 }
 }
 const end=R*(right-left)
 for(let i=-62;i<end+62;i+=.5){
 const [x,s,a]=frame(i,0)
 box(slabs,x,-.085,s,.72,.155,4.35,a)
 const [xx,ss]=frame(i,2.13)
 box(curb,xx,-.054,ss,.5*(i>0&&i<end?1.49:1),.138,.19,a)
 const [px,ps]=frame(i,2.36)
 box(yellow,px,-.11,ps,i>0&&i<end?.78:.51,.016,.14,a)
 }
 for(let i=0;i<8;i++)box(paint,-4.58-i*.89,-.109,26.4,.51,.014,3.98)
 for(let i=0;i<18;i++)box(paint,-17.4,-.107,3+i*.97,4.4,.018,.56)
 for(let k=0;k<2;k++)box(paint,-7.72,-.11,23.75-k*.28,6.99,.016,.156)
 for(let s=9;s<87;s+=8)for(let x of [-4.56,4.56]){
 box(steel,x,-.109,s,.56,.018,.78)
 for(let k=0;k<9;k++)box(0x756f66,x,-.092,s-.34+k*.084,.52,.02,.031)
 }
 function signal(x,s,a){
 pole(steel,x,2.01,s,.129,4.19,.129)
 pole(steel,x,.32,s,.235,.64,.235)
 box(steel,x,3.34,s,.41,1.29,.34,a)
 for(let i=0;i<3;i++){
 const y=3.73-i*.39
 oval(i===0?new T.MeshBasicMaterial({color:0xff3820}):0x191c1e,x+.185*Math.sin(a),y,s-.185*Math.cos(a),.28,.28,.09,a)
 box(steel,x+.23*Math.sin(a),y+.156,s-.23*Math.cos(a),.354,.04,.32,a)
 }
 }
 signal(-11.89,29.3,.57);signal(-17.88,21.68,.16);signal(-3.45,22.64,-.38)
 function plaque(label,en,x,s,a){
 const map=tex(1024,288,(g,w,h)=>{
 g.fillStyle='#d5dedf';g.fillRect(0,0,w,h);g.fillStyle='#126143';g.fillRect(8,8,w-16,h-16)
 g.fillStyle='#fffbec';g.font='bold 119px sans-serif';g.textAlign='center';g.fillText(label,w/2,142,845)
 g.font='54px sans-serif';g.fillText(en,w/2,226,930)
 })
 box(mat(0xffffff,{map}),x,2.83,s,2.31,.685,.081,a)
 }
 pole(steel,-3.39,1.67,15,.082,3.35,.082)
 plaque('淮 海 中 路','HUAIHAI RD. (M)',-3.39,14.95,.36)
 pole(steel,-22.87,1.67,23,.082,3.35,.082)
 plaque('武 康 路','WUKANG RD.',-22.87,22.94,.64)
 for(let x of [-3.61,3.61])for(let s=2;s<94;s+=18){
 if(s===20&&x<0)continue
 pole(steel,x,2.87,s,.108,5.74,.108)
 pole(steel,x,.34,s,.27,.68,.27)
 beam(steel,[x,5.6,-s],[x*1.41,6.14,-s],.09)
 oval(steel,x*1.42,6.12,s,.88,.17,.35)
 oval(cream,x*1.42,6.04,s,.71,.12,.27)
 }
 for(let i=0;i<8;i++){
 const x=-3.52,s=16.95+i*1.05
 pole(steel,x,.38,s,.12,.75,.12);pole(cream,x,.617,s,.128,.077,.128)
 oval(steel,x,.77,s,.126,.09,.126)
 }
 // Background shophouses occupy the far sidewalk and stay clear of the wedge.
 for(let i=0;i<13;i++){
 const s=i*8-22,x=-42-Math.max(0,s-20)*.69,h=8.5+random()*7
 box(i%2?0xa78a73:0xc9bca5,x-3,h/2,s,6,h,8.05)
 box(cream,x,h,s,.77,.31,8.07)
 box(0x52423a,x+.42,3.38,s,1.15,.24,7.99,0,-.21)
 for(let j=-1;j<2;j++){
 const z=s+j*2.48
 box(0x30363c,x+.05,1.54,z,.14,2.99,2.22)
 for(let k=5.1;k<h-.8;k+=3.14){
 box(cream,x+.09,k,z,.23,2.33,1.67)
 box(0x46525b,x+.226,k,z,.086,2.08,1.44)
 box(steel,x+.28,k,z,.06,2.09,.065)
 box(cream,x+.22,k-1.11,z,.55,.13,1.95)
 }
 }
 if(i<10)planeTree(x+2,s)
 }
}
