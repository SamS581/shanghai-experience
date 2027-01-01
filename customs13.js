// Optional registered river elevations, local +Z outward, metres. See docs/CUSTOMS13.md.
import * as T from 'three'
export const axisEN=[-58.859214180161025,114.73713118500305]
export const clockY=(52.21+59.605)/2
export const customsAxes=[.081,.263,.3815,.50,.6185,.737,.919]
export const unionAxes=[.073,.19,.27,.443,.557,.73,.81,.927]
const at=(f,x,y,z)=>f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z))
const shifted=(f,z)=>({...f,basis:at(f,0,0,z)})
const vector=(...a)=>new T.Vector3(...a)

export function customs13({m,stonePath,worldEN,material,append,box,band,subface,flute,column,face,solid,flagCloth,customsPavilion}){
 const stone=m.customsStone.clone()
 if(stonePath){
  const loader=new T.TextureLoader()
  for(const [key,id] of [['map','stone'],['normalMap','normal'],['roughnessMap','rough']]){
   const map=loader.load(stonePath+'/'+id+'.webp')
   map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
   if(key==='map')map.colorSpace=T.SRGBColorSpace
   stone[key]=map
  }
  stone.normalScale.set(.40,.40);stone.userData.metric=[2.65,2.65]
 }
 const tag=(mat,t)=>(mat.userData.heritageMaterial=t,mat)
 tag(stone,'C13')
 const shade=stone.clone(),trim=stone.clone(),buff=tag(stone.clone(),'C14')
 shade.color.multiplyScalar(.45);trim.color.multiplyScalar(1.14)
 buff.color.setHex(0xf3e5cd);buff.normalScale.set(.20,.20)
 const black=material(0x15191b,.35,.32),iron=material(0x37342f,.35,.53)
 const brass=material(0xc09753,.33,.52),patina=material(0x766c4a,.54,.37)
 const glass=tag(material(0x91a9bb,.19,.31),'glass')
 glass.transparent=true;glass.opacity=.34;glass.depthWrite=false
 const dial=m.clockFaceV3.clone()
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1536
  const g=canvas.getContext('2d');g.translate(768,768)
  g.fillStyle='#e4e6d9';g.fillRect(-768,-768,1536,1536)
  g.strokeStyle='#20292a';g.fillStyle='#101919';g.font='bold 143px serif';g.textAlign='center';g.textBaseline='middle'
  for(const radius of [170,494,683,734]){
   g.beginPath();g.arc(0,0,radius,0,2*Math.PI);g.lineWidth=9;g.stroke()
  }
  for(const mark of ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']){
   g.fillText(mark,0,-593,266)
   g.beginPath();g.moveTo(0,-167);g.quadraticCurveTo(132,-338,0,-494)
   g.quadraticCurveTo(-132,-338,0,-167);g.stroke()
   g.rotate(Math.PI/6)
  }
  dial.map=new T.CanvasTexture(canvas);dial.map.colorSpace=T.SRGBColorSpace;dial.map.anisotropy=8
 }
 dial.emissiveMap=dial.map;dial.emissive.setHex(0xfffbeb)
 const lamps=material(0xffe6af,.4),lantern=material(0xd3a545,.39,.28)
 const rooms=[0x1e2530,0x675748,0xaab2ac,0xf7cf92].map(c=>material(c,.9))
 const setMode=mode=>{
  const t=mode==='day'?0:mode==='dusk'?.83:1
  dial.emissiveIntensity=.89*t
  lamps.emissive.setHex(0xffcf80).multiplyScalar(2.1*t)
  lantern.emissive.setHex(0xff9f21).multiplyScalar(.75*t)
  rooms.forEach((r,i)=>r.emissive.copy(r.color).multiplyScalar([.05,.15,.23,.95][i]*t))
 }
 setMode('dusk')
 // Separate cased return, bronze transoms, reflected outer leaf, interior partitions.
 function casement(f,x,b,w,h,d,index,lights=3){
  const y=b+h/2,v=Math.abs(index*37+Math.round(b*17))%13
  box(f,rooms[v===3||v===8?3:v%3],x,y,-d-.39,w+.01,h+.02,.04)
  for(const a of [-1,1]){
   box(f,shade,x+a*(w/2-.024),y,-d*.5,.048,h,d)
   box(f,black,x+a*(w/2-.05),y,-d-.19,.1,h,.44)
   box(f,iron,x+a*(w/2-.074),y,-d+.07,.077,h,.126)
   if(v%2===1)for(let k=0;k<3;k++)
    box(f,rooms[1+k%2],x+a*(w*.43-k*.09),y,-d-.24+.015*k,.092,h-.13,.025)
  }
  box(f,glass,x,y,-d,w-.13,h-.06,.017)
  for(let i=1;i<lights;i++)box(f,iron,x+w*(i/lights-.5),y,-d+.062,.048,h,.087)
  for(const t of [.025,.74,.966])box(f,iron,x,b+h*t,-d+.067,w,.067,.092)
  box(f,trim,x,b+.018,-d*.43,w,.061,d*1.25)
  box(f,shade,x,b+h-.03,-d/2,w,.06,d)
 }
 // Shallow mortar beds and individual coursed blocks end at real openings.
 function masonry(f,x0,x1,lo,hi,mat=stone,rise=.76,depth=.8){
  const width=x1-x0;if(width<=.025||hi<=lo)return
  box(f,shade,(x0+x1)/2,(lo+hi)/2,-depth/2-.03,width,hi-lo,depth)
  const rows=Math.max(1,Math.round((hi-lo)/rise)),step=(hi-lo)/rows
  const span=width/Math.max(1,Math.round(width/1.68))
  for(let j=0;j<rows;j++){
   for(let x=x0-(j%2)*span/2;x<x1-.01;x+=span){
    const a=Math.max(x0,x),b=Math.min(x1,x+span)
    if(b-a>.025)box(f,mat,(a+b)/2,lo+step*(j+.5),-.04,b-a-.014,step-.021,.093+.009*Math.sin(j*14+x))
   }
  }
 }
 function field(f,slots,lo,hi,mat=stone,rise=.76){
  let a=0
  for(const [x,w] of slots){masonry(f,a,x-w/2,lo,hi,mat,rise);a=x+w/2}
  masonry(f,a,f.L,lo,hi,mat,rise)
 }
 function trimBand(f,y,mat=trim,projection=1){
  for(const [dy,h,d] of [[-.29,.13,.38],[-.096,.27,.58],[.119,.15,.96],[.235,.078,1.06]])
   band(f,mat,y+dy,h,d*projection,d*projection*.34)
 }
 function crest(f,c){
  // Each tier has four independent returns in the same rotated footprint frame.
  function tier(w,d,lo,hi,build){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>vector(c.x+u*w/2,0,c.z+v*d/2).applyMatrix4(f.basis))
   const center=c.clone().applyMatrix4(f.basis)
   solid(corners,hi-lo,m.shadow,lo,.62)
   for(let i=0;i<4;i++)build(face(corners[i],corners[(i+1)%4],center),lo,hi)
   solid(corners,.11,trim,hi-.11,1)
  }
  tier(14.75,9.6,36.55,41.937,(s,b,t)=>{
   masonry(s,0,s.L,b,t)
   for(let j=.52;j<s.L-.2;j+=.58){
    box(s,shade,j,40.97,.036,.45,.45,.095)
    box(s,trim,j,40.97,.10,.31,.31,.12)
   }
   trimBand(s,t-.25)
  })
  for(const [e,s] of [[-51.4699404,119.7174996],[-53.5478057,106.9990085]]){
   const p=worldEN(e,s).applyMatrix4(f.basis.clone().invert())
   box(f,stone,p.x,39.7445,p.z,2.24,6.389,2.23)
   box(f,stone,p.x,36.49,p.z,2.62,.37,2.64)
   for(let k=0;k<6;k++)box(f,shade,p.x,37.24+.64*k,p.z+1.117,2.19,.026,.014)
   for(const [y,w,h] of [[41.44,2.37,.19],[42.32,2.43,.23],[42.64,2.66,.35],[42.91,2.80,.17]])box(f,trim,p.x,y,p.z,w,h,w)
   for(let j=-2;j<=2;j++)box(f,shade,p.x+j*.39,41.91,p.z+1.12,.21,.52,.075)
  }
  tier(8.934,6.312,41.937,52.21,(s,b,t)=>{
   const slots=[.29,.5,.71].map(u=>[u*s.L,s.L*.106])
   masonry(s,0,s.L,b,43.14)
   field(s,slots,43.14,50.14)
   masonry(s,0,s.L,50.14,t)
   for(const [x,w] of slots){
    box(s,black,x,46.64,-.56,w,7,.1)
    for(let j=0;j<32;j++){
     const louver=new T.BoxGeometry(w-.07,.069,.32).rotateX(.43)
     append(patina,louver,at(s,x,43.25+j*.214,-.29))
    }
    for(const y of [43.2,45.48,47.76,50.06])box(s,iron,x,y,-.17,w,.102,.16)
   }
   trimBand(s,51.49);band(s,shade,51.94,.14,.49,.06)
  })
  tier(7.259,8.186,52.21,59.605,(s,b,t)=>{
   const x=s.L/2,y=clockY
   masonry(s,0,s.L,b,t)
   for(const a of [-1,1])box(s,trim,x+a*(x-.206),y,.071,.41,t-b,.24)
   for(const a of [-1,1])for(const b of [-1,1]){
    box(s,trim,x+a*2.87,y+b*2.84,.061,.65,.66,.118)
    append(patina,new T.TorusGeometry(.19,.038,6,16),at(s,x+a*2.87,y+b*2.84,.152))
   }
   for(const [r,w,z,mat] of [[2.97,.12,.07,trim],[2.795,.116,.146,iron],[2.681,.044,.216,black],[1.89,.022,.225,black]]){
    append(mat,new T.TorusGeometry(r,w,8,96),at(s,x,y,z))
   }
   append(dial,new T.CircleGeometry(2.7,96),at(s,x,y,.195))
   for(let j=0;j<60;j++){
    const a=j*Math.PI/30
    append(black,new T.BoxGeometry(j%5?.026:.059,j%5?.095:.204,.027).rotateZ(-a),at(s,x+2.521*Math.sin(a),y+2.521*Math.cos(a),.223))
   }
   for(const [a,len,w,z] of [[Math.PI,2.26,.096,.265],[Math.PI*13/12,1.53,.165,.322]]){
    const path=new T.Shape()
    path.moveTo(-w,-.34);path.lineTo(w,-.34);path.lineTo(w*.39,len*.7);path.lineTo(w*.92,len*.76);path.lineTo(0,len);path.lineTo(-w*.92,len*.76);path.lineTo(-w*.39,len*.7);path.closePath()
    append(black,new T.ExtrudeGeometry(path,{depth:.042,bevelEnabled:false}).rotateZ(-a),at(s,x,y,z))
   }
   append(brass,new T.SphereGeometry(.128,16,8),at(s,x,y,.389))
   trimBand(s,t-.38);band(s,brass,t-.057,.104,.72,.21)
  })
  // Recessed upper chamber and four lantern faces beneath a hip roof.
  tier(6.34,6.34,59.605,62.45,(s,b,t)=>{
   const x=s.L/2
   field(s,[[x,3.4]],b,t)
   box(s,stone,x,b+.41,-.31,3.4,.82,.62)
   box(s,stone,x,t-.31,-.31,3.4,.62,.62)
   casement(s,x,b+.82,3.4,t-b-1.44,.5,4,5)
   trimBand(s,t-.24,trim,.72)
  })
  tier(4.7,4.7,62.45,65.84,(s,b,t)=>{
   const slots=[.31,.5,.69].map(u=>[u*s.L,.65])
   field(s,slots,b,t,lantern)
   for(const [x,w] of slots){
    box(s,black,x,64.14,-.39,w,t-b,.1)
    for(let j=0;j<12;j++)box(s,brass,x,b+.15+j*.271,-.19,w,.061,.14)
   }
   trimBand(s,t-.18,lantern,.74)
  })
  const roof=new T.CylinderGeometry(1.08,3.61,1.94,4,1,false,Math.PI/4)
  append(lantern,roof,at(f,c.x,66.81,c.z))
  box(f,trim,c.x,68.29,c.z,1.52,1.024,1.52)
  column(f,iron,c.x,73.9751855,c.z,.069,10.3461514)
  flagCloth(f,c.x,79.04,c.z)
 }
 function customs(f){
  const L=f.L,x0=.16*L,span=.68*L
  const port=subface(f,x0,span)
  // Five contiguous dark portal openings, with four freestanding fluted shafts.
  for(const x of [0,L-x0]){
   const p=subface(f,x,x0)
   const slot=[[p.L/2,1.03]]
   for(const [lo,hi] of [[0,1.14],[3.35,5.05],[7.22,8.59]])masonry(p,0,p.L,lo,hi,stone,.50)
   for(const b of [1.14,5.05]){
    field(p,slot,b,b+2.21,stone,.5)
    casement(p,p.L/2,b,1.03,2.21,.66,2,2)
   }
  }
  box(port,shade,span/2,3.94,-1.48,span,7.88,.16)
  box(port,shade,span/2,7.87,-.22,span,.22,3.24)
  for(const a of [0,1])box(port,stone,span*a,3.87,-.67,.24,7.74,1.6)
  // Deep rear doors, stone jambs and cased transoms behind the separate grille.
  const gate=material(0x544737,.4,.32)
  for(let j=0;j<5;j++){
   const x=span*(j+.5)/5,w=span/5-.19
   box(port,shade,x,3.79,-1.32,w,7.29,.09)
   for(const side of [-1,1]){
    box(port,rooms[j===2?3:1],x+side*.73,2.11,-1.238,1.36,3.76,.05)
    box(port,iron,x+side*1.54,2.06,-1.159,.21,4.12,.17)
    box(port,iron,x+side*.7,.48,-1.124,1.41,.79,.15)
    box(port,gate,x+side*.63,2.28,-1.125,.043,2.89,.09)
    box(port,brass,x+side*.17,1.59,-1.077,.065,.74,.125)
   }
   box(port,iron,x,2.04,-1.118,.14,4.08,.13)
   box(port,iron,x,4.03,-1.13,3.33,.14,.16)
   box(port,rooms[0],x,5.84,-1.227,2.67,2.45,.072)
   for(let a=-3;a<=3;a++)box(port,gate,x+a*.413,5.84,-1.103,.052,2.46,.123)
   for(const y of [4.61,5.82,7.07])box(port,gate,x,y,-1.097,2.68,.076,.12)
   for(const a of [-1,1])box(port,trim,x+a*1.91,3.82,-1.18,.48,7.54,.21)
   for(let i=-7;i<=7;i++)box(port,gate,x+i*w/15,1.98,-.78,.05,3.48,.085)
   for(const y of [.29,1.02,2.66,3.68])box(port,gate,x,y,-.76,w,.076,.09)
   for(let i=-2;i<=2;i++)box(port,brass,x+i*.68,2.88,-.707,.046,.42,.087)
   box(port,lamps,x,7.67,-.75,.86,.06,.39)
  }
  for(let j=1;j<5;j++){
   const x=span*j/5
   flute(port,trim,x,.28,.39,.65,7.11)
   box(port,trim,x,.17,.39,1.57,.31,1.57)
   box(port,trim,x,7.74,.39,1.66,.26,1.66)
  }
  box(port,stone,span/2,8.24,.06,span+.1,.75,2.45)
  trimBand(f,8.94)
  const slots=customsAxes.map(u=>[L*u,L*.056])
  masonry(f,0,L,9.08,10.06)
  field(f,slots,10.06,13.45)
  for(const [x,w] of slots)casement(f,x,10.06,w,3.39,.59,2,4)
  masonry(f,0,L,13.45,15.16)
  trimBand(port,13.89)
  for(let i=0;i<29;i++){
   const x=(i+.5)*span/29
   box(port,patina,x,14.40,.42,.78,.66,.26)
   for(const r of [.19,.11])append(brass,new T.TorusGeometry(r,.023,5,14),at(port,x,14.40,.576))
   if(i%4===2){
    for(let j=-2;j<=2;j++)column(port,brass,x+j*.19,15.13,.4,.03,.91)
    for(const y of [14.72,15.15,15.52])box(port,brass,x,y,.4,1.1,.052,.17)
   }
  }
  field(f,slots,15.16,32.85)
  for(const [i,[x,w]] of slots.entries()){
   const d=.66
   for(let k=0;k<4;k++){
    const b=15.16+k*4.74,h=k===0?3.54:3.07
    casement(f,x,b,w,h,d,i+k,4)
    if(k===3)continue
    const gap=4.74-h,y=b+h+gap/2
    box(f,m.customsBronze,x,y,-.48,w,gap,.19)
    for(const a of [-1,1])box(f,patina,x,y+a*(gap/2-.07),-.333,w,.124,.135)
    for(let j=-2;j<=2;j++)for(const a of [-1,1])
     append(patina,new T.BoxGeometry(.041,gap*.71,.065).rotateZ(a*.34),at(f,x+j*.319,y,-.326))
   }
   masonry(f,x-w/2,x+w/2,32.45,32.85)
   for(const a of [-1,1])box(f,trim,x+a*(w/2+.09),24.03,.063,.164,17.69,.19)
   box(f,trim,x,32.56,.14,w+.47,.25,.39)
  }
  band(f,stone,33.93,2.16,.86,-.32)
  for(let i=0;i<38;i++){
   const x=(i+.5)*L/38
   box(f,m.customsFrieze,x,33.84,.174,L/38-.035,1.63,.253)
   for(const a of [-1,1])box(f,trim,x+a*.342,33.90,.33,.092,1.46,.16)
   box(f,trim,x,34.66,.47,.46,.44,.63)
  }
  band(f,stone,35.72,1.54,1.04,-.25)
  trimBand(f,35.29);trimBand(f,36.25)
  for(const a of [.109,.891]){
   customsPavilion(f,L*a,-4.44,36.55)
   box(f,trim,L*a,41.96,-4.44,5.94,.51,5.94)
   box(f,trim,L*a,42.29,-4.44,5.46,.17,5.46)
  }
  crest(f,worldEN(...axisEN).applyMatrix4(f.basis.clone().invert()))
 }
 function communications(f){
  const L=f.L,w=L*.063
  const slots=unionAxes.map((u,i)=>[u*L,i===0||i===7?w*.55:w])
  const lower=slots.filter(([x])=>Math.abs(x-L/2)>L*.20)
  masonry(f,0,L,0,1.24,m.blackGranite,1.24)
  field(f,lower,1.24,5.3,buff,2.03)
  for(const [x,d] of lower)casement(f,x,1.24,d,4.06,.59,2,3)
  masonry(f,0,L,5.3,6.8,buff,1.5)
  const X=L/2,W=L*.346
  for(const a of [-1,1])box(f,m.blackGranite,X+a*W*.4,3.54,.46,W*.21,7.07,1.22)
  box(f,m.blackGranite,X,6.49,.41,W,1.41,1.31)
  box(f,black,X,2.96,.167,W*.61,5.87,.24)
  for(const u of [-1,1]){
   box(f,iron,X+u*W*.31,2.88,.61,.185,5.72,.71)
   box(f,rooms[0],X+u*W*.148,1.30,.34,W*.28,2.39,.05)
   box(f,brass,X+u*.15,1.32,.39,.05,.71,.12)
   box(f,trim,X+u*W*.4,1.59,1.09,.46,.36,.051)
  }
  box(f,iron,X,2.4,.65,W*.623,.16,.62)
  for(let j=-3;j<=3;j++){
   box(f,brass,X+j*W*.076,4.07,.41,.092,3.18,.14)
   for(let k=0;k<5;k++)box(f,m.gold,X+j*W*.076,2.73+.62*k,.5,.147,.15,.086)
  }
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=2048;c.height=240
   const ctx=c.getContext('2d');ctx.fillStyle='#19191b';ctx.fillRect(0,0,c.width,c.height)
   ctx.font='bold 182px serif';ctx.textAlign='center';ctx.fillStyle='#ffcf77'
   Array.from('上海市总工会').forEach((s,i)=>ctx.fillText(s,174+i*338,188))
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
   box(f,new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x986338}),X,6.53,1.087,W*.84,.83,.06)
  }
  for(let i=0;i<4;i++){
   const b=6.8+i*3.8
   masonry(f,0,L,b,b+.67,buff,1)
   field(f,slots,b+.67,b+2.98,buff,2.31)
   slots.forEach(([x,w],j)=>casement(f,x,b+.67,w,2.31,.52,i+j,j===0||j===7?2:3))
   masonry(f,0,L,b+2.98,b+3.8,buff,1)
  }
  for(const a of [.039,.115,.149,.318,.392,.5,.608,.682,.851,.885,.961]){
   const h=a===.5?20.75:15.2
   box(f,buff,L*a,6.8+h/2,.15,.23,h,.45)
  }
  for(const a of [.115,.318,.392,.608,.682,.885]){
   for(const d of [-1,1])box(f,buff,a*L+d*.145,14.36,.18,.062,15.12,.33)
  }
  for(const a of [.073,.927]){
   box(f,buff,L*a,22.58,-.64,L*.139,1.16,2.24)
   box(f,buff,L*a,23.41,-.64,L*.035,.61,2.06)
  }
  const s=subface(f,L*.35,L*.3),cx=s.L/2
  for(const a of [-1,1]){
   const x=cx+a*.22*s.L
   for(const [y,h] of [[22.37,.74],[24.88,.61],[27.47,.95]])box(s,buff,x,y,-.44,1.32,h,1.16)
   for(const y of [22.74,25.185])casement(s,x,y,.69,1.83,.54,4,1)
   for(const e of [-1,1])box(s,buff,x+e*.54,24.63,-.47,.35,5.26,1.16)
   for(let j=0;j<3;j++)box(s,buff,cx+a*(2.44+j*.414),23.90-j*.62,-.88,.425,3.8-j*1.24,1.98)
  }
  box(s,buff,cx,25.31,-.87,1.94,6.62,2.42)
  box(s,buff,cx,29.19,-.82,.83,1.14,2.05)
  for(let k=0;k<6;k++)column(s,iron,cx,28.42-k*.26,.37,.19,.18)
 }
 return {customs,communications,setMode}
}
