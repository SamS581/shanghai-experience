// East elevation of Bund No.12. Local x along frontage, z toward river.
import * as T from 'three'
export const shafts=[.045,.289,.362,.638,.711,.955]
export function bank12(face,{stonePath,axis,m,box,band,subface,flute,archRow,column,append,ornateCornice,hsbcDome,material}){
 const stone=m.hsbcStone.clone(),bronze=m.darkMetal
 if(stonePath){
  const loader=new T.TextureLoader()
  for(const [key,id] of [['map','stone'],['normalMap','normal'],['roughnessMap','rough']]){
   const t=loader.load(stonePath+'/'+id+'.webp')
   t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping
   if(key==='map')t.colorSpace=T.SRGBColorSpace
   stone[key]=t
  }
  stone.userData.metric=[2.8,2.8]
  stone.normalScale.set(.41,.41)
 }
 const shadow=stone.clone()
 shadow.color.multiplyScalar(.54)
 const joint=material(0x7e7161,.87),trim=stone.clone(),deep=material(0x201a18,.58,.18)
 trim.color.multiplyScalar(1.12)
 const glint=material(0x7e9aab,.21,.22)
 glint.userData.heritageMaterial="glass";glint.transparent=true;glint.opacity=.39;glint.depthWrite=false
 const rooms=[0x252321,0x4b4240,0x8a765b,0xf9cf88].map((color,i)=>{
  const mat=material(color,.78)
  mat.emissive.set(color);mat.emissiveIntensity=[.04,.14,.28,.82][i]
  return mat
 })
 const L=face.L,midWidth=20.2,wing=axis-midWidth/2
 const mid=subface(face,wing,midWidth)
 const shift=(f,z)=>({...f,basis:f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,z))})
 function blocks(f,l,r,b,t,base,course){
  const h=t-b
  if(h<=.001||r-l<=.001)return
  box(f,joint,(l+r)/2,(b+t)/2,-.38,r-l,h,.68)
  const n=Math.max(1,Math.round((r-l)/1.63))
  const step=(r-l)/n
  for(let i=0;i<=n;i++){
   const a=Math.max(l,l+step*(i-(course%2)*.5)),d=Math.min(r,l+step*(i+1-(course%2)*.5))
   if(d-a>.035)box(f,(course*11+i*3)%13===0?trim:base,(a+d)/2,(b+t)/2,-.035,d-a-.018,h-.024,.076+.012*Math.sin(i*31+course))
  }
 }
 function windowBay(f,x,b,w,h,index,order){
  const y=b+h/2
  // Reveal extends back from the joint bed. Separate interior, glass and frames.
  const state=(index*17+Math.floor(b)*13)%11
  box(f,rooms[state===0||state===7?3:state%3],x,y,-1.18,w+.03,h+.03,.05)
  for(const d of [-1,1]){
   box(f,deep,x+d*(w*.5-.04),y,-.90,.09,h,.58)
   box(f,bronze,x+d*(w*.5-.062),y,-.53,.115,h,.15)
   box(f,shadow,x+d*(w*.5-.018),y,-.27,.038,h,.55)
   if(state%3!==0)for(let i=0;i<3;i++)
    box(f,rooms[(i+index)%2+1],x+d*(w*.42-i*.088),y,-.93+i*.017,.093,h-.14,.035)
  }
  box(f,glint,x,y,-.63,w-.11,h-.09,.024)
  for(const u of [-.22,0,.22])box(f,bronze,x+w*u,y,-.52,.043,h,.09)
  for(const a of [.02,.69,.75,.98])box(f,bronze,x,b+h*a,-.50,w,.063,.10)
  box(f,trim,x,b-.055,.08,w+.36,.17,.42)
  if(order===1){
   for(const d of [-1,1]){
    box(f,stone,x+d*(w*.5+.115),y,.056,.21,h,.19)
    box(f,shadow,x+d*(w*.5+.035),y,.055,.035,h,.21)
   }
   for(const [j,d] of [[.09,.35],[.24,.49],[.36,.67]])box(f,trim,x,b+h+j,.12,w+d,.133,d)
   for(let i=-4;i<=4;i++)box(f,stone,x+i*w/9,b+h+.18,.255,.091,.105,.12)
   for(let j=-2;j<=2;j++)for(const sign of [-1,1]){
    const g=new T.BoxGeometry(.024,.41,.04).rotateZ(sign*.69)
    append(bronze,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x+j*w*.158,b+h*.85,-.445)))
   }
  }else if(order===2){
   box(f,shadow,x,b-.34,.028,w*.74,.22,.095)
   for(let j=-2;j<=2;j++)box(f,stone,x+j*w*.145,b-.34,.105,.14,.19,.135)
   box(f,trim,x,b+h+.075,.052,w+.27,.13,.21)
  }
 }
 function storey(f,b,t,sill,H,xs,w,order,base=stone){
  const courses=Math.round((t-b)/(order===0?.56:.67))
  for(let i=0;i<courses;i++){
   const lo=b+i*(t-b)/courses,hi=lo+(t-b)/courses
   const cut=[lo,...[sill,sill+H].filter(y=>lo<y&&y<hi),hi]
   for(let j=1;j<cut.length;j++){
    const a=cut[j-1],e=cut[j]
    let prev=0
    if((a+e)*.5>sill&&(a+e)*.5<sill+H)for(const x of xs){
     blocks(f,prev,x-w/2,a,e,base,i);prev=x+w/2
    }
    blocks(f,prev,f.L,a,e,base,i)
   }
  }
  xs.forEach((x,i)=>windowBay(f,x,sill,w,H,i+Math.floor(f.basis.elements[12]+300),order))
 }
 function upper(f,xs,w,recess=false){
  const wall=recess?shadow:stone
  storey(f,8.36,13.78,9.62,3.38,xs,w,1,wall)
  storey(f,13.78,18.04,14.42,2.77,xs,w,2,wall)
  storey(f,18.04,22.95,18.8,2.47,xs,w,2,wall)
 }
 for(const [offset,wing] of [[0,axis-midWidth/2],[axis+midWidth/2,L-axis-midWidth/2]]){
  const f=subface(face,offset,wing)
  const xs=[.085,.245,.3725,.5,.6275,.755,.915].map(u=>u*wing)
  storey(f,0,4.56,.83,2.72,xs,1.65,0)
  storey(f,4.56,8.36,5.32,1.42,xs,1.65,0)
  band(f,trim,4.51,.18,.34,.09)
  upper(f,xs,1.62)
  for(const u of [.014,.154,.846,.986]){
   for(let j=0;j<22;j++)box(f,stone,u*wing,8.72+.628*j,.13,.86,.602,.47)
   for(const y of [8.7,21.97,22.21])box(f,trim,u*wing,y,.21,1.04,.15,.58)
  }
  for(const i of [0,6]){
   const x=xs[i]
   for(const d of [-1,1]){
    box(f,stone,x+d*1.08,2.24,.14,.38,3.59,.52)
    box(f,stone,x+d*1.03,9.04,.24,.38,.73,.62)
   }
   for(let j=-3;j<=3;j++)column(f,trim,x+j*.25,9.01,.31,.075,.57,.052)
   box(f,trim,x,9.34,.32,2.41,.135,.42)
   box(f,trim,x,4.05,.21,2.85,.25,.65)
  }
  storey(f,23.31,29.3,24.53,2.06,xs,1.5,0)
  for(const i of [0,6]){
   const x=xs[i]
   for(const a of [-1,1])box(f,trim,x+a*1.57,26.14,.28,.39,4.65,.72)
   box(f,trim,x,27.13,.3,3.7,.27,.93)
  }
 }
 const portals=[.18,.5,.82].map(u=>u*midWidth)
 archRow(mid,portals,.08,3.51,6.23,8.36,stone)
 // Recessed metal door pairs and stepped impost blocks inside the masonry.
 for(const x of portals){
  for(const side of [-1,1]){
   const leaf=x+side*.846
   box(mid,deep,leaf,2.272,-.391,1.686,4.39,.068)
   for(const dx of [-.707,.707])box(mid,bronze,leaf+dx,2.28,-.302,.089,4.29,.132)
   for(const y of [.3,1.04,3.76,4.32])box(mid,bronze,leaf,y,-.305,1.48,.11,.14)
   for(let j=-2;j<=2;j++)box(mid,bronze,leaf+j*.232,2.38,-.305,.047,2.68,.12)
   box(mid,deep,leaf,.655,-.289,1.21,.56,.136)
   box(mid,bronze,x+side*1.69,2.27,-.204,.108,4.5,.35)
   box(mid,trim,x+side*1.97,4.55,.12,.61,.14,.42)
  }
  for(const d of [-1,1])for(let j=0;j<8;j++)box(mid,trim,x+d*1.98,.37+j*.56,.086,.44,.534,.31)
  for(let j=0;j<17;j++){
   const a=Math.PI*(j+.5)/17,rad=2.01
   const g=new T.BoxGeometry(j===8?.72:.51,.34,.36).rotateZ(a)
   append(trim,g,mid.basis.clone().multiply(new T.Matrix4().makeTranslation(x+rad*Math.cos(a),4.555+rad*Math.sin(a),.126)))
  }
  for(const d of [-1,1])box(mid,m.gold,x+d*.16,1.31,-.19,.06,.66,.09)
  for(let j=0;j<3;j++)box(mid,stone,x,.036*j,.52-.23*j,3.49,.07,1.14-j*.23)
 }
 for(let j=0;j<13;j++){
  const y=.42+j*.54
  const reach=y<4.55?2.24:Math.sqrt(Math.max(0,2.31**2-(y-4.55)**2))
  let l=0
  for(const x of portals){
   box(mid,joint,(l+x-reach)/2,y,.009,x-reach-l,.025,.025)
   l=x+reach
  }
  box(mid,joint,(l+midWidth)/2,y,.009,midWidth-l,.025,.025)
 }
 for(const u of [.34,.66]){
  box(mid,deep,midWidth*u,2.06,.12,1.58,.76,.21)
  for(const y of [1.76,2.36])box(mid,m.gold,midWidth*u,y,.239,1.47,.032,.045)
 }
 box(mid,m.blackGranite,midWidth/2,7.67,.32,midWidth,.83,.43)
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=144
  const ctx=canvas.getContext('2d');ctx.fillStyle='#202523';ctx.fillRect(0,0,2048,144)
  ctx.font='bold 114px serif';ctx.textAlign='center';ctx.fillStyle='#fed67d'
  Array.from('上海浦东发展银行').forEach((s,i)=>ctx.fillText(s,128+i*256,115))
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const label=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x928254,roughness:.44})
  box(mid,label,midWidth/2,7.67,.591,9.7,.86,.126)
 }
 const recessed=shift(mid,-2.4)
 upper(recessed,portals,1.92,true)
 for(const x of [.23,midWidth-.23])box(mid,stone,x,15.6,-1.2,.46,14.48,2.4)
 box(mid,shadow,midWidth/2,22.6,-1.24,midWidth,.24,2.5)
 for(const a of shafts){
  const x=midWidth*a
  flute(mid,trim,x,8.57,.16,.633,13.85,'corinthian')
  box(mid,trim,x,8.52,.12,1.53,.24,1.6)
  for(const [y,r] of [[8.82,.71],[8.99,.65],[21.85,.612],[22.05,.677]])column(mid,trim,x,y,.16,r,.108)
 }
 for(const x of portals){
  for(let j=-3;j<=3;j++)column(mid,stone,x+.29*j,9.01,.4,.086,.59,.055)
  for(const d of [-1,1])box(mid,stone,x+1.27*d,9.01,.38,.39,.76,.52)
  box(mid,trim,x,9.37,.38,2.98,.14,.56)
 }
 box(mid,stone,midWidth/2,22.92,-.82,midWidth,.72,3.66)
 storey(mid,23.31,29.3,24.53,2.06,portals,1.56,0)
 for(const y of [8.32,23.18,29.14])ornateCornice(face,y,trim)
 for(let x=.19;x<L;x+=.36)box(face,trim,x,7.98,.29,.15,.163,.21)
 hsbcDome(face)
}
