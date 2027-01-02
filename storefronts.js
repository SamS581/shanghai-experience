import * as T from 'three'
import {surface} from './materials.js'
import {businesses,shops} from './shops.js'

export function storefronts({box,pole,oval,part,beam,tex,mat}){
 const lime=surface('white_plaster_02',1,0xeee1cd,.55)
 const apricot=surface('white_plaster_02',1,0xe2bb9d,.49)
 const glaze=mat(0xacc5cd,{transparent:true,opacity:.135,roughness:.08,depthWrite:false})
 const glow=new T.MeshBasicMaterial({color:0xffdd9d})
 glow.userData.fixture=true
 const pane=new T.PlaneGeometry()
 const foliage=new T.IcosahedronGeometry(.5,0)
 const rear=tex(512,256,(g,w,h)=>{
 g.fillStyle='#37221b';g.fillRect(0,0,w,h)
 for(let x of [115,373]){
 const grad=g.createRadialGradient(x,58,0,x,96,171)
 grad.addColorStop(0,'#ffdea7');grad.addColorStop(.52,'#d69953aa');grad.addColorStop(1,'#98603400')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 }
 for(let x=0;x<w;x+=11){g.fillStyle='#2810001b';g.fillRect(x,0,1,h)}
 })
 const backlit=new T.MeshBasicMaterial({map:rear})
 const signs=businesses.map(([cn,en,hue])=>{
 const map=tex(1024,180,(g,w,h)=>{
 g.fillStyle='#'+hue.toString(16);g.fillRect(0,0,w,h)
 g.strokeStyle='#c9ab7f';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18)
 g.fillStyle='#fff0d6';g.font='600 92px serif';g.textAlign='center'
 g.fillText([...cn].join(' '),512,101)
 g.font='34px Georgia,serif';g.fillText([...en].join('   '),512,152)
 })
 return new T.MeshBasicMaterial({map})
 })
 const shades=Array.from({length:4},(_,i)=>{
 const map=tex(256,512,(g,w,h)=>{
 g.fillStyle=['#a3afb4','#6c7278','#91938e','#3f454a'][i]
 g.fillRect(0,0,w,h)
 for(let j=0;j<w;j+=3){g.fillStyle='rgba(20,21,32,'+(.16+.15*Math.sin(j*3.747))+')';g.fillRect(j,0,2,h)}
 const grad=g.createLinearGradient(0,0,0,h)
 grad.addColorStop(0,'#16191dd9');grad.addColorStop(.57,'#40516938');grad.addColorStop(1,'#122c28ac')
 g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let x=0;x<w;x+=64){g.fillStyle='#1f1b1b';g.fillRect(x,0,6,h)}
 for(let y=0;y<h;y+=104){g.fillStyle='#2d2926';g.fillRect(0,y,w,5)}
 })
 const glazing=mat(0xe3e1da,{map,emissiveMap:map,emissive:0x56595c,roughness:.2})
 glazing.userData.room=i===1?.66:i===2?.28:0
 return glazing
 })
 const face=(material,x,y,s,w,h)=>part(pane,material,x,y,s,w,h,1,-Math.PI/2)
 const leaf=(...args)=>part(foliage,...args)
 shops({box,pole,oval,beam,leaf,face,lime,apricot,glaze,glow,signs,backlit,shades})
}
