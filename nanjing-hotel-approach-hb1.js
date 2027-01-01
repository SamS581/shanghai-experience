/** HN1 source-conditioned, optional Nanjing-facing wall replacements only.
 * Distinct actual OSM edges, preserved neighbours/Bund crowns/route. No photographic
 * projection, surveyed elevation claim, actual interiors or new locomotion area.
 */
import * as T from 'three';
import evidence from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
const EPS=1e-6, UP=new T.Vector3(0,1,0),V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t;
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<2e-6;
export const HOTEL_EDGE_EVIDENCE=evidence;
const exact={peace:evidence.peace,palace:evidence.palace};
export const matchHotelApproach=(id,index)=>Object.values(exact).find(q=>q.id===id&&q.edge===index)||null;
export function hotelFacadePlan(kind,L){
 const s=exact[kind];if(!s||!(L>0))throw Error('Unknown hotel approach face');
 if(kind==='peace'){
  const [a,b]=s.planFrontPx,centres=s.planEntranceCenterPx.map(x=>(x-a)/(b-a)*L);
  const portals=centres.map((x,i)=>({x,w:s.openingWidthM[i],lo:.18,hi:s.portalTopM,shape:'arch',portal:true}));
  // A verified three-portal layout, with broad vertically divided retail
  // openings between. Far/inferred west and east ends documented as authored.
  let bays=[],last=.45;
  for(let i=0;i<=portals.length;i++){
   let edge=i<portals.length?portals[i].x-portals[i].w/2-.65:L-.45;
   const span=edge-last, count=i===1||i===2?3:Math.max(1,Math.round(span/5.75));
   for(let j=0;j<count;j++){let x=last+(j+.5)*span/count;let w=Math.min(5.15,span/count*.79);bays.push({x,w,lo:.34,hi:6.60,shape:'rect',retail:true,west:i===0&&x<(s.westAnnexTransitionPx-a)/(b-a)*L})}
   if(i<portals.length)last=portals[i].x+portals[i].w/2+.65;
  }
  let ground=[...portals,...bays].sort((a,b)=>a.x-b.x);
  // Upper narrow vertical channels align to actual lower bay axes.
  const channels=ground.flatMap(o=>{let count=o.portal?2:o.w>4.5?3:2,span=o.w*.85;return Array.from({length:count},(_,i)=>({x:o.x+((i+.5)/count-.5)*span,w:Math.min(1.02,span/count*.52)}));});
  return {portals,bays,ground,channels,lo:8.42,h:41.2,roof:null}
 }
 const centres=s.approxBayCentersPx.map(x=>Math.max(1.7,Math.min(L-1.6,x/1500*L))),entrance=s.mainPortalCenterPx/1500*L;
 // The two small visible central upper axes flank the principal entrance;
 // preserve the photographed irregularity instead of repeating all bays.
 const bays=centres.map((x,i)=>({x,w:i===6||i===7?1.64:1.75,i,archPair:s.upperPairArchIndices.includes(i)}));
 const retail=bays.filter(q=>Math.abs(q.x-entrance)>3.4&&q.x<L-2.6).map(q=>({x:q.x,w:Math.min(3.35,Math.min(q.x, L-q.x)*1.6),lo:.30,hi:4.85,shape:'rect',retail:true,omega:q.i<6&&q.i%2===1,index:q.i}));
 // prevent overlap with the actual entrance, and avoid invented far-west signs
 let portal={x:entrance,w:4.6,lo:.18,hi:5.0,shape:'arch',portal:true};
 return {bays,retail,portal,ground:[...retail,portal].sort((a,b)=>a.x-b.x),h:28.7,lo:5.25};
}
export function createNanjingHotelApproachHB1({m,box,append,material,worldEN,band,subface,column,face,solid,flagCloth,heroPlacement=null}){
 let placed=null;
 const factor={value:.62},tracks=[],signMats=[],mode='dusk';
 const make=(color,rough=.7,metal=0,extra={})=>{let v=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});v.userData.hn1Material=true;return v};
 const mineral=(src,color,metric,rough=.78)=>{
  const mat=make(color,rough,0,{map:src?.map||null,normalMap:src?.normalMap||null,roughnessMap:src?.roughnessMap||null,normalScale:new T.Vector2(.34,.34),side:T.DoubleSide});
  if(metric)mat.userData.metric=metric;return mat;
 };
 // All textures inherited from prior permissible source/CC0 material files.
 // No newly copied site photograph or reference-plan pixel appears in a map.
 const peaceStone=mineral(m.peaceStone||m.granite,0xd4c9b6,[2.8,15.3],.78),peaceTrim=mineral(m.peaceStone||m.granite,0xd9cfbe,[2.8,15.3],.74),peaceBase=mineral(m.granite,0xb7afa0,[1.95,1.3],.75),peaceRecess=mineral(m.peaceStone||m.granite,0x9d8e76,[2.8,15.3],.86);
 const palaceCream=mineral(m.creamBrick||m.stone,0xe3ded1,[2.0,2.0],.83),palaceRed=mineral(m.terracotta||m.stone,0xb9866e,[1.6,1.6],.77),palaceTrim=mineral(m.terracotta||m.stone,0xc89474,[1.6,1.6],.73),palaceBase=mineral(m.granite,0x8b877d,[1.95,1.3],.83);
 const mortar=make(0x756958,.89),iron=make(0x252928,.48,.65),bronze=make(0x745a3e,.40,.64),gold=make(0xd0a361,.42,.55),dark=make(0x252724,.82),rubber=make(0x34362f,.66),canopyGreen=make(0x214f3c,.73),canopyEdge=make(0xd7d3b9,.65);
 const darkGlass=new T.MeshPhysicalMaterial({color:0x445661,roughness:.16,metalness:.15,envMapIntensity:1.25,transparent:true,opacity:.67,depthWrite:false,clearcoat:.65,side:T.DoubleSide});
 darkGlass.userData.heritageMaterial='glassDark';darkGlass.userData.hn1Material=true;
 const clearGlass=new T.MeshPhysicalMaterial({color:0x9babb0,roughness:.13,metalness:.04,envMapIntensity:1.15,transparent:true,opacity:.27,depthWrite:false,clearcoat:.72,side:T.DoubleSide});
 clearGlass.userData.heritageMaterial='v10ShopGlass';clearGlass.userData.hn1Material=true;
 const backdrop=make(0x6a563e,.78,0,{emissive:0xd9a768,emissiveIntensity:.31}),interiorCream=make(0xb7a787,.67,0,{emissive:0xffc875,emissiveIntensity:.44}),lightPanel=make(0xf6e4c4,.40,0,{emissive:0xffd69a,emissiveIntensity:.72}),displayMat=make(0x6d5f48,.59,0,{emissive:0xa78a59,emissiveIntensity:.18}),windowCurtain=make(0x98958b,.96),windowDeep=make(0x303a3f,.81),warmCurtain=make(0xb7a88f,.76,0,{emissive:0xefb46a,emissiveIntensity:.29});
 const hungLamp=make(0xf0dda0,.32,0,{emissive:0xffdb94,emissiveIntensity:.8});
 const darkBronze=make(0x4c4840,.57,.45),creamStone=make(0xe4d8c6,.82);
 const signage=(lines,ink,bg=null)=>{
  if(typeof document==='undefined')return make(ink,.55,.12,{side:T.DoubleSide});
  const c=document.createElement('canvas');c.width=1024;c.height=256;let ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
  const n=lines.length;lines.forEach((v,i)=>{ctx.font=`${v.style||'bold'} ${v.size||80}px ${v.family||"'Noto Serif CJK SC', Georgia, serif"}`;ctx.fillText(v.text,512,(i+.5)*256/n,960)});
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  let mat=make(0xffffff,.48,.1,{map,transparent:true,alphaTest:.20,depthWrite:false,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.28});signMats.push(mat);return mat;
 };
 // Actual source text, independently authored as typography, no brand image.
 const peaceName=signage([{text:'PEACE HOTEL',size:102}], '#d3ac6e'),fairmont=signage([{text:'Fairmont　和平饭店',size:86,style:'italic'}],'#e9edd6');
 const peaceHan=signage([{text:'和平饭店',size:160}], '#eac18a');
 const omega=signage([{text:'Ω OMEGA',size:125,family:'Georgia, serif'}],'#d23936');
 const artPeace=signage([{text:'斯沃琪和平饭店艺术中心',size:85},{text:'THE SWATCH ART PEACE HOTEL',size:58,family:'Georgia, serif'}],'#e3bd82');
 const year1906=signage([{text:'1906',size:142,family:'Georgia, serif'}],'#e2c99e');
 // Restrained physical source-guided wash: Lambertian indirect contribution,
 // not full-masonry emissive or a camera-space photo. Uniforms only on new
 // bounded face materials. Day deliberately disables the dusk wash.
 function installWash(mat,f,grade,kind,role=1){
  const origin=f.a.clone();const axis=f.b.clone().sub(f.a).normalize(),normal=f.n.clone();
  const old=mat.onBeforeCompile;mat.onBeforeCompile=function(sh){
   old.call(this,sh);sh.uniforms.hnAmount=factor;sh.uniforms.hnOrigin={value:origin};sh.uniforms.hnAxis={value:axis};sh.uniforms.hnNormal={value:normal};sh.uniforms.hnGrade={value:grade};
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 hnWorld,hnNorm;').replace('#include <project_vertex>','#include <project_vertex>\nhnWorld=(modelMatrix*vec4(transformed,1.)).xyz;hnNorm=normalize(mat3(modelMatrix)*normal);');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 hnWorld,hnNorm;uniform float hnAmount,hnGrade;uniform vec3 hnOrigin,hnAxis,hnNormal;')
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      float xx=dot(hnWorld-hnOrigin,hnAxis), yy=max(0.,hnWorld.y-hnGrade);
      float forward=max(.08,dot(normalize(hnNorm),hnNormal));
      float relief=max(0.,-hnNorm.y);
      float bands=0.;
      ${kind==='palace'?`
       bands=.35+ .76*exp(-abs(yy-5.3)*2.)+.82*exp(-abs(yy-9.75)*1.9)+.85*exp(-abs(yy-14.33)*1.9)+.89*exp(-abs(yy-18.91)*1.8)+.70*exp(-abs(yy-23.49)*1.8)+.65*exp(-abs(yy-28.10)*1.8);
       float cadence=.72+.28*cos(xx*1.13);
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.55,.24)*(hnAmount*${(role*2.9).toFixed(3)}*bands*cadence*(forward*.81+relief*.65)*RECIPROCAL_PI);
      `:`
       bands=.27+.42*exp(-abs(yy-8.5)*.51)+.14*exp(-abs(yy-4.1)*.52);
       reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.76,.49)*(hnAmount*${(role*1.4).toFixed(3)}*bands*(forward*.88+relief*.46)*RECIPROCAL_PI);
      `}
    `);
  };mat.customProgramCacheKey=()=> 'hn1-wash-'+kind+'-'+role.toFixed(2);
  mat.needsUpdate=true;
 }
 function text(f,mat,x,y,z,w,h){append(mat,new T.PlaneGeometry(w,h),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)));}
 function pipe(f,mat,a,b,r=.04,n=9){let A=V(...a),B=V(...b),D=B.clone().sub(A),geom=new T.CylinderGeometry(r,r,D.length(),n);let tr=new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(UP,D.normalize()),V(1,1,1));append(mat,geom,f.basis.clone().multiply(tr))}
 function curve(f,mat,pts,r=.055,n=8){let g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),Math.max(8,pts.length*2),r,n,false);append(mat,g,f.basis);}
 function disk(f,mat,x,y,z,r){let g=new T.CircleGeometry(r,32);g.translate(x,y,z);append(mat,g,f.basis)}
 function trimBand(f,mat,y,H=.15,depth=.34,z=.08){box(f,mat,f.L*.5,y,z,f.L+.012,H,depth)}
 function apertureWidth(o,y){if(y<o.lo||y>o.hi)return 0;if(o.shape!=='arch')return o.w;let r=o.w/2,s=o.hi-r;if(y<s)return o.w;return 2*Math.sqrt(Math.max(0,r*r-(y-s)**2))}
 function cutWall(f,wall,lo,hi,open,depth=.62,rusticated=false){
  let ys=[lo,hi];if(rusticated)for(let y=lo+.45;y<hi;y+=.45)ys.push(y);
  for(let o of open){ys.push(o.lo,o.hi);if(o.shape==='arch'){let r=o.w/2;for(let i=0;i<=22;i++)ys.push(o.hi-r+r*i/22)}}
  ys=ys.filter(y=>y>=lo-EPS&&y<=hi+EPS).sort((a,b)=>a-b);
  for(let j=1;j<ys.length;j++){let a=ys[j-1],b=ys[j],y=(a+b)/2;if(b-a<.0005)continue;let intervals=[[0,f.L]];
   for(let o of open){let w=apertureWidth(o,y);if(w<.001)continue;let l=o.x-w/2,r=o.x+w/2;intervals=intervals.flatMap(([p,q])=>q<=l||r<=p?[[p,q]]:[[p,Math.min(q,l)],[Math.max(p,r),q]].filter(t=>t[1]-t[0]>.0001));}
   // Fine shallow mortar joint only on full regular base courses; retain the
   // physical 0.62m wall thickness and backing behind the wire-thin joints.
   for(let [p,q] of intervals){let cut=rusticated&&Math.abs((b-lo)/.45-Math.round((b-lo)/.45))<.001?.009:0;box(f,wall,(p+q)/2,y,-depth/2,q-p,b-a-cut,depth);if(cut)box(f,mortar,(p+q)/2,b-.004,-depth*.62,q-p,.009,depth*.72)}
  }
 }
 function archShape(o,depth,mat,f){
  let r=o.w/2,cy=o.hi-r,S=new T.Shape();S.moveTo(o.x-r,o.lo);S.lineTo(o.x+r,o.lo);S.lineTo(o.x+r,cy);for(let i=0;i<=28;i++){let t=i*Math.PI/28;S.lineTo(o.x+r*Math.cos(t),cy+r*Math.sin(t))}S.lineTo(o.x-r,o.lo);S.closePath();let g=new T.ShapeGeometry(S);append(mat,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-depth)))
 }
 function moldingArch(f,o,mat,z=.07,width=.18){
  const r=o.w/2,cy=o.hi-r;
  for(let i=0;i<28;i++){let a=i*Math.PI/28,b=(i+1)*Math.PI/28,rr=r+width,S=new T.Shape();S.moveTo(o.x+r*Math.cos(a),cy+r*Math.sin(a));S.lineTo(o.x+rr*Math.cos(a),cy+rr*Math.sin(a));S.lineTo(o.x+rr*Math.cos(b),cy+rr*Math.sin(b));S.lineTo(o.x+r*Math.cos(b),cy+r*Math.sin(b));S.closePath();append(mat,new T.ExtrudeGeometry(S,{depth:.20,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,z-.10)))}
  for(let q of [-1,1])box(f,mat,o.x+q*(r+width/2),lerp(o.lo,cy,.5),z,width,cy-o.lo,.24);
 }
 function glassWindow(f,o,{depth=.57,warm=false,split=true,frame=iron,trim=null,curtain=true,arched=false}={}){
  const h=o.hi-o.lo,mid=(o.hi+o.lo)/2,w=o.w;
  if(arched){archShape(o,depth+.22,warm?backdrop:dark,f);archShape(o,depth,darkGlass,f);}
  else{box(f,warm?backdrop:windowDeep,o.x,mid,-depth-.23,w+.035,h+.035,.07);if(curtain){let side=(Math.floor(o.x*7+o.lo*13)%2===0)?-1:1, cw=w*(.28+(.08*((Math.floor(o.x*11+o.lo*7)%4+4)%4)));box(f,warm?warmCurtain:windowCurtain,o.x+side*(w-cw)/2,mid,-depth-.12,cw,h-.06,.04);}box(f,darkGlass,o.x,mid,-depth,w-.065,h-.065,.035);}
  let cy=arched?o.hi-w/2:o.hi,lowH=cy-o.lo;
  for(let q of [-1,1])box(f,frame,o.x+q*(w/2-.045),o.lo+lowH/2,-depth+.05,.073,lowH,.10);
  box(f,frame,o.x,o.lo+.04,-depth+.05,w,.08,.11);box(f,frame,o.x,cy-.025,-depth+.05,w,.08,.10);
  if(split){box(f,frame,o.x,o.lo+lowH/2,-depth+.05,.066,lowH,.10);box(f,frame,o.x,o.lo+lowH*.61,-depth+.05,w,.06,.10)}
  if(arched){for(let j=1;j<7;j++){let a=j*Math.PI/7;pipe(f,frame,[o.x,cy,-depth+.05],[o.x+w*.49*Math.cos(a),cy+w*.49*Math.sin(a),-depth+.05],.027,6)}moldingArch(f,o,trim||peaceTrim,.035,.15);}
  else if(trim){box(f,trim,o.x,o.lo-.055,.035,w+.20,.13,.31);box(f,trim,o.x,o.hi+.07,.04,w+.20,.16,.29);}
 }
 function display(f,o,{palace=false,door=false}={}){
  let h=o.hi-o.lo,mid=(o.hi+o.lo)/2,w=o.w,d=.43;
  if(o.shape==='arch'){glassWindow(f,o,{depth:.62,arched:true,warm:false,trim:palace?palaceTrim:peaceTrim});}
  else{
   // True recess: bronze frames and clear suspended glazing. A shallow,
   // non-traversable display box only (actual interior design unknown).
   box(f,backdrop,o.x,mid,-1.04,w+.07,h,.12);
   box(f,interiorCream,o.x,o.hi-.12,-.75,w-.1,.17,.65);
   box(f,lightPanel,o.x,o.hi-.20,-.61,w*.82,.045,.36);
   box(f,displayMat,o.x,o.lo+.23,-.76,w*.96,.22,.52);
   if(palace){for(let j=0;j<3;j++){let xx=o.x+(j-1)*w*.28;box(f,interiorCream,xx,o.lo+1.18,-.78,w*.22,1.55,.20);box(f,displayMat,xx,o.lo+.63,-.52,w*.22,.90,.38);box(f,lightPanel,xx,o.lo+1.21,-.57,w*.19,.035,.31);}}
   else{for(let j=0;j<3;j++)box(f,windowCurtain,o.x+(j-1)*w*.28,mid-1.10,-.79,w*.085,h*.52,.06);}
   box(f,clearGlass,o.x,mid,-d,w-.09,h-.08,.048);
   const div=palace?Math.max(3,Math.floor(w/.72)):Math.max(6,Math.floor(w/.75));
   for(let i=0;i<=div;i++)box(f,iron,o.x-w/2+w*i/div,mid,-d+.045,.069,h,.12);
   for(let y of [o.lo+.05,o.hi-.05,o.lo+h*(palace?.68:.47),o.lo+h*(palace?.87:.70)])box(f,iron,o.x,y,-d+.048,w,.13,.13);
   if(!palace){box(f,darkBronze,o.x,o.lo+h*.57,-d+.08,w-.02,h*.19,.12);for(let y of [o.lo+h*.49,o.lo+h*.64])box(f,iron,o.x,y,-d+.12,w-.01,.045,.11); for(let j=0;j<3;j++)box(f,iron,o.x,o.lo+h*.515+j*.09,-d+.13,w*.91,.035,.09);}
   if(o.omega)text(f,omega,o.x,o.lo+h*.52,-d+.10,w*.78,.61);
  }
  if(o.portal){let lowerH=o.shape==='arch'?o.hi-o.w/2-o.lo:h*.8;for(let k of [-1,1]){box(f,bronze,o.x+k*w*.23,o.lo+lowerH/2,-.41,w*.43,lowerH,.10);box(f,iron,o.x+k*w*.23,o.lo+lowerH/2,-.33,w*.36,lowerH*.91,.10);box(f,darkGlass,o.x+k*w*.23,o.lo+lowerH/2,-.30,w*.31,lowerH*.83,.04);box(f,gold,o.x+k*.13,o.lo+1.06,-.17,.055,.47,.12);}box(f,peaceBase,o.x,o.lo*.5,-.05,w+.12,o.lo,.53);}
 }
 function canopy(f,o,main=false){
  // Three source documented restored flat wrought-iron canopies, green
  // textile hem and modest downlights; no support columns in walk path.
  const width=o.w+.90,D=2.24,y=3.64;
  box(f,iron,o.x,y, D*.5,width,.19,D);
  box(f,canopyGreen,o.x,y-.20,D-.06,width,.33,.15);
  for(let side of [-1,1])box(f,canopyGreen,o.x+side*(width/2-.06),y-.20,D*.52,.15,.33,D-.08);
  // Scalloped visible lower green edge without detached cloth quads.
  for(let j=0;j<Math.round(width/.16);j++){let p=o.x-width/2+.08+j*.16;column(f,canopyGreen,p,y-.35,D-.025,.082,.08,.082);box(f,canopyEdge,p,y-.37,D+.035,.146,.018,.02);}
  for(let z of [D-.04,.20]){box(f,iron,o.x,y+.30,z,width,.35,.13);for(let j=0;j<Math.ceil(width/.43);j++){let x=o.x-width/2+j*.43+.15;curve(f,bronze,[[x-.12,y+.29,z+.08],[x,y+.39,z+.08],[x+.12,y+.29,z+.08],[x,y+.20,z+.08],[x-.12,y+.29,z+.08]],.014,6)}}
  for(let side of [-1,1]){box(f,iron,o.x+side*width/2,y+.30,D*.50,.12,.35,D);pipe(f,iron,[o.x+side*(width*.38),y+.12,.03],[o.x+side*(width*.38),y+1.0,1.27],.034,8)}
  for(let j=0;j<Math.round(width/.48);j++)for(let v=0;v<3;v++)column(f,hungLamp,o.x-width/2+.23+j*.48,y-.10,.35+v*.63,.062,.060,.062);
  text(f,peaceName,o.x,y+.34,D+.028,width*.75,.40);text(f,fairmont,o.x,y-.21,D+.027,width*.65,.24);
  if(main){text(f,peaceHan,o.x,y+.93,.24,width*.77,.60);for(let j=0;j<3;j++){let xx=o.x+(j-1)*width*.36;pipe(f,bronze,[xx,y+.88,.18],[xx,y+2.35,.90],.035,8);if(j===1&&m.flagRed)flagCloth?.(f,xx,y+2.35,.90,1.15,.82,m.flagRed);else{let G=new T.PlaneGeometry(1.05,.72,12,5),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.10*Math.sin((p.getX(i)+.52)*6+p.getY(i)*3));G.computeVertexNormals();let mat=creamStone;mat.side=T.DoubleSide;append(mat,G,f.basis.clone().multiply(new T.Matrix4().makeTranslation(xx+.51,y+1.98,.90)));}}}
 }
 function pediment(f,x,y,w,mat,type='segment'){
  box(f,mat,x,y,.13,w,.18,.38);
  if(type==='triangle'){let h=.36;curve(f,mat,[[x-w*.5,y+.13,.19],[x,y+h+.13,.19],[x+w*.5,y+.13,.19]],.085,8);}
  else{let r=w*.45;let pts=[];for(let i=0;i<=24;i++){let a=Math.PI*i/24;pts.push([x+r*Math.cos(a),y+.11+r*.43*Math.sin(a),.18])}curve(f,mat,pts,.080,8);for(let k=0;k<6;k++){let a=k*Math.PI/5;pipe(f,mat,[x+r*Math.cos(a)*.10,y+.11+r*.10*Math.sin(a),.17],[x+r*.82*Math.cos(a),y+.11+r*.34*Math.sin(a),.18],.023,6);}}
 }
 function peace(f,h,grade){
  const plan=hotelFacadePlan('peace',f.L);for(let [mat,role] of [[peaceStone,.85],[peaceTrim,1.0],[peaceBase,.72],[peaceRecess,.53]])installWash(mat,f,grade,'peace',role);
  cutWall(f,peaceBase,.02,8.42,plan.ground,.62,true);
  for(let o of plan.ground){if(o===plan.portals[1]&&heroPlacement){placed=heroPlacement(f,o,grade);if(!placed)throw Error('HB1 central entrance placement unavailable');continue;}display(f,o);if(o.portal)canopy(f,o,o===plan.portals[1]);else{
    // Stone pilaster shoulder and real vertical side reveals; rectangular
    // storefronts, not an endless series of decorative arches.
    for(let s of [-1,1])box(f,peaceTrim,o.x+s*(o.w/2+.065),3.49,.045,.13,6.35,.20);
    box(f,peaceTrim,o.x,6.73,.04,o.w+.21,.13,.26);
   }}
  // Sculpted continuous Deco frieze actually seen above the base, including
  // simple square medallions and projecting consoles.
  for(let [y,hh,depth,z] of [[7.57,.14,.53,.12],[7.82,.35,.58,.15],[8.16,.19,.85,.25],[8.40,.19,.48,.13]])trimBand(f,peaceTrim,y,hh,depth,z);
  for(let x=.60;x<f.L-.25;x+=1.17){box(f,peaceTrim,x,7.83,.41,.69,.27,.11);box(f,peaceBase,x,7.83,.49,.46,.13,.075);for(let d of [-1,1])pipe(f,peaceTrim,[x-.15,7.83+d*.05,.535],[x+.15,7.83-d*.05,.535],.025,6);}
  for(let o of plan.ground){box(f,peaceTrim,o.x-o.w/2-.15,7.49,.24,.31,.44,.47);box(f,peaceTrim,o.x+o.w/2+.15,7.49,.24,.31,.44,.47);}
  // Full-height vertical channels correspond to authentic grouped windows.
  const channels=plan.channels,lo=8.42,top=h-.33;
  let prev=0;for(let c of channels){let l=c.x-c.w*.5,r=c.x+c.w*.5;box(f,peaceStone,(prev+l)/2,(lo+top)/2,-.32,l-prev,top-lo,.64);prev=r;}
  box(f,peaceStone,(prev+f.L)/2,(lo+top)/2,-.32,f.L-prev,top-lo,.64);
  const windows=Array.from({length:8},(_,i)=>[8.91+i*4.08,2.03]);
  for(let [i,c] of channels.entries()){
   let y0=lo;for(let [j,[bot,W]] of windows.entries()){
    if(bot+W>top)continue;
    box(f,peaceRecess,c.x,(y0+bot)/2,-.32,c.w,bot-y0,.26);
    glassWindow(f,{x:c.x,w:c.w,lo:bot,hi:bot+W},{depth:.52,warm:(i*17+j*7)%19===0,split:true,curtain:true});y0=bot+W;
   }
   box(f,peaceRecess,c.x,(y0+top)/2,-.31,c.w,top-y0,.28);
   for(let q of [-1,1])box(f,peaceTrim,c.x+q*(c.w/2+.055),(lo+top)/2,.035,.10,top-lo,.21);
  }
  for(let p of plan.ground){let x=p.x-p.w/2-.29;if(x>.15)box(f,peaceTrim,x,24.3,.09,.19,31.0,.28);}
  trimBand(f,peaceTrim,h-.54,.30,.67,.22);trimBand(f,peaceBase,h-.18,.20,.43,.09);
  tracks.push({kind:'peace',length:f.L,portals:plan.portals.map(o=>({x:o.x,w:o.w,depth:2.24,soffitY:3.34})),retail:plan.bays.length,channels:channels.length,rows:8,grade});
 }
 function palaceGable(f,x,w,h){
  const y=h-.06,apex=y+2.55;let S=new T.Shape();S.moveTo(x-w/2,y-.09);S.lineTo(x-w/2,y+1.25);S.lineTo(x,apex);S.lineTo(x+w/2,y+1.25);S.lineTo(x+w/2,y-.09);S.closePath();
  const aperture=new T.Path(),rr=w*.28,cy=y+.42;aperture.moveTo(x-rr,y+.03);aperture.lineTo(x+rr,y+.03);aperture.lineTo(x+rr,cy);for(let j=0;j<=24;j++){let t=j*Math.PI/24;aperture.lineTo(x+rr*Math.cos(t),cy+rr*Math.sin(t)*.67)}aperture.closePath();S.holes.push(aperture);
  append(palaceRed,new T.ExtrudeGeometry(S,{depth:.41,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.43)));
  for(let sign of [-1,1]){curve(f,palaceTrim,[[x+sign*w/2,y+1.25,.04],[x,apex,.04]],.12,8);box(f,palaceTrim,x+sign*w*.43,y+.55,.02,.35,1.9,.26);}
  let sk=new T.Shape(aperture.getPoints(28));append(darkGlass,new T.ShapeGeometry(sk),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.40)));for(let j=-2;j<=2;j++)box(f,iron,x+j*rr*.36,y+.62,-.35,.065,1.04,.10);
 }
 function palace(f,h,grade){
  const plan=hotelFacadePlan('palace',f.L);for(let [mat,role] of [[palaceCream,.70],[palaceRed,.95],[palaceTrim,1.12],[palaceBase,.33]])installWash(mat,f,grade,'palace',role);
  cutWall(f,palaceBase,.02,5.25,plan.ground,.65,true);for(let o of plan.ground)display(f,o,{palace:true});
  // Banded cornices, timber/metal shop mullions and vaulted middle entry
  // rather than generic arch-row facade. Source curved iron-and-glass canopy.
  const portal=plan.portal,x=portal.x,D=1.72,width=portal.w+.35,cy=3.42;
  let G=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  for(let i=0;i<=20;i++){let t=Math.PI*i/20;let xx=x+width/2*Math.cos(t),yy=cy+.62*Math.sin(t);
   for(let z of [0,D]){pos.push(xx,yy,z);uv.push(i/20,z/D)}if(i){let j=(i-1)*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}}
  G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('uv',new T.Float32BufferAttribute(uv,2));G.setIndex(idx);G.computeVertexNormals();append(clearGlass,G,f.basis);for(let z of [0,.45,.90,1.32,D]){let pts=[];for(let i=0;i<=20;i++){let t=Math.PI*i/20;pts.push([x+width/2*Math.cos(t),cy+.62*Math.sin(t),z]);}curve(f,bronze,pts,.042,7)}
  for(let j=0;j<=12;j++){let t=j*Math.PI/12;pipe(f,bronze,[x+width/2*Math.cos(t),cy+.62*Math.sin(t),.02],[x+width/2*Math.cos(t),cy+.62*Math.sin(t),D],.028,6)}
  for(let j=0;j<7;j++)for(let v=0;v<3;v++)column(f,hungLamp,x+(j-3)*width*.12,cy+.36,.30+v*.47,.055,.04,.055);
  text(f,year1906,x,5.13,.14,1.05,.34);text(f,artPeace,x,5.53,.20,width+.65,.64);
  trimBand(f,palaceTrim,5.16,.22,.74,.22);trimBand(f,palaceBase,4.96,.14,.40,.10);
  const rows=[[6.03,2.77],[10.61,2.82],[15.20,2.78],[20.01,2.68],[24.46,2.82]],open=[];
  for(let [i,b] of plan.bays.entries()){for(let [j,[y,hh]] of rows.entries()){
   if(j===4){let wide=i===6||i===7?1.2:1.02;for(let k of [-1,1])open.push({x:b.x+k*(wide*.64),w:wide,lo:y,hi:y+hh,shape:b.archPair?'arch':'rect',bay:i,row:j})}
   else open.push({x:b.x,w:b.w,lo:y,hi:y+hh,shape:'rect',bay:i,row:j});
  }}
  // Filter adjacent channels only if exact authored apertures overlap.
  let valid=[];for(let o of open){if(o.x-o.w/2<.10||o.x+o.w/2>f.L-.10||valid.some(v=>Math.abs(v.x-o.x)<(v.w+o.w)*.5+.04&&Math.max(v.lo,o.lo)<Math.min(v.hi,o.hi)))continue;valid.push(o)}
  cutWall(f,palaceCream,5.25,h,valid,.62,false);
  for(let o of valid){glassWindow(f,o,{depth:.52,warm:(o.bay*7+o.row*19)%17===0,split:true,trim:null,arched:o.shape==='arch'});
   const y=(o.lo+o.hi)/2,H=o.hi-o.lo,w=o.w,base=o.lo;
   // Actual rusticated red-terracotta surrounds with depth and pale inset face.
   if(o.shape==='arch'){moldingArch(f,o,palaceRed,.055,.22)}else{
    for(let sign of [-1,1]){box(f,palaceRed,o.x+sign*(w*.5+.15),y,.055,.24,H+.12,.34);for(let t=0;t<6;t++)box(f,palaceTrim,o.x+sign*(w*.5+.15),base+.20+t*(H-.40)/5,.10,.26,.055,.31)}
    box(f,palaceTrim,o.x,base-.075,.15,w+.40,.17,.50);box(f,palaceTrim,o.x,o.hi+.055,.08,w+.35,.14,.29)
   }
   if(o.row===0&&o.bay%3!==2)pediment(f,o.x,o.hi+.10,w+.30,palaceRed,'segment');
   if(o.row===3)pediment(f,o.x,o.hi+.07,w+.62,palaceTrim,o.bay%3===2?'triangle':'segment');
  }
  // Principal columns/quoins separate the pair modules, authentic
  // alternating red-white brick composition and source-observed cornices.
  let bounds=[0,...plan.bays.slice(1).map((b,i)=>(b.x+plan.bays[i].x)/2),f.L];
  for(let [i,x] of bounds.entries()){
   // Avoid central narrow pairs elaborate portico; no broad fake red wall.
   let width=(i===0||i===bounds.length-1)?.37:.42;
   for(let [y0,y1] of [[5.38,9.55],[9.95,14.12],[14.53,18.66],[19.12,27.75]]){
    box(f,palaceRed,x,(y0+y1)/2,.055,width,y1-y0,.44);
    if(y1<19)for(let b=y0+.25;b<y1;b+=.55)box(f,palaceTrim,x,b,.14,width+.11,.088,.36);
    else{box(f,palaceTrim,x,y0+.17,.20,width+.23,.24,.55);box(f,palaceTrim,x,y1-.19,.20,width+.25,.32,.55);for(let j=0;j<3;j++)box(f,palaceRed,x+(j-1)*width*.26,(y0+y1)/2,.30,.038,y1-y0-.65,.072);}
   }
  }
  // The actual north façade has strong projecting horizontal stone mouldings,
  // small brackets below each pair, and an upper central gabled pavilion.
  for(let y of evidence.palace.floorBandsM){for(let [dy,hh,dep,z] of [[-.19,.13,.45,.10],[0,.16,.62,.18],[.16,.12,.75,.22]])trimBand(f,palaceTrim,y+dy,hh,dep,z);
   for(let x of bounds){box(f,palaceRed,x,y-.22,.34,.45,.26,.38);box(f,palaceTrim,x,y-.36,.26,.29,.12,.24)}
  }
  for(let x=.18;x<f.L;x+=.41)box(f,palaceRed,x,h-.40,.37,.19,.21,.31);
  trimBand(f,palaceTrim,h-.16,.19,.70,.23);
  palaceGable(f,plan.portal.x,6.25,h);
  text(f,artPeace,f.L*.35,h-.01,.42,f.L*.39,.51);
  tracks.push({kind:'palace',length:f.L,portals:[{x:portal.x,w:portal.w,depth:1.72,soffitY:3.40}],retail:plan.retail.length,upperBays:plan.bays.length,upperOpenings:valid.length,grade});
 }
 function emit(id,index,f,h,grade=0){
  let data=matchHotelApproach(id,index);if(!data)return false;
  const kind=id===evidence.peace.id?'peace':'palace';
  if(Math.abs(f.L-Math.hypot(data.toEN[0]-data.fromEN[0],data.toEN[1]-data.fromEN[1]))>2e-6)throw Error('HN1 exact mapped face length changed');
  if(f.a.distanceTo(worldEN(...data.fromEN))>2e-6||f.b.distanceTo(worldEN(...data.toEN))>2e-6)throw Error('HN1 exact mapped face orientation changed');
  if(tracks.some(t=>t.kind===kind))throw Error('HN1 duplicate target wall');
  if(kind==='peace')peace(f,h,grade);else palace(f,h,grade);
  return true;
 }
 function setMode(name){placed?.setMode(name);factor.value=name==='day'?0:name==='night'?1.0:.74;const s=name==='day'?0:name==='night'?1.0:.82;backdrop.emissiveIntensity=.32*s;interiorCream.emissiveIntensity=.50*s;lightPanel.emissiveIntensity=1.40*s;displayMat.emissiveIntensity=.25*s;warmCurtain.emissiveIntensity=.45*s;hungLamp.emissiveIntensity=1.5*s;for(let a of signMats)a.emissiveIntensity=.39*s;}
 setMode('dusk');
 return {emit,setMode,audit:()=>({targetFaces:tracks,heroEntrance:placed?.audit||null,limits:'Only two exact mapped Nanjing faces changed; plan normalized positions and approximate photo morphology, shallow non-traversable interiors, no additional survey claim; no full site texture copied.'})};
}
