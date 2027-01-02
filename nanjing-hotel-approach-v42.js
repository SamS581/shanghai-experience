import {palaceSurveyPlanV76} from './palace-survey-v76.js';
import {emitPalaceCornerPC1,pc1Path} from './palace-corner-pc1.js';
import {createPalaceRetailV41} from './palace-retail-v41.js';
import {emitPeaceUpperHR3} from './peace-hotel-upper-hr3.js';
import {PALACE_ROOF_TEXT,installPalaceSourceLight} from './palace-surface-v39.js';
import palaceGlyphs from './reference/palace-v37-glyphs.json' with {type:'json'};
/** HN1 source-conditioned, optional Nanjing-facing wall replacements only.
 * Distinct actual OSM edges, preserved neighbours/Bund crowns/route. No photographic
 * projection, surveyed elevation claim, actual interiors or new locomotion area.
 */
import * as T from 'three';
import evidence from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import glyphs from './reference/peace-hr2b-glyphs.json' with {type:'json'};
import hr2Evidence from './reference/peace-hotel-hr2.json' with {type:'json'};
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
export function createNanjingHotelApproachV42({m,box,append,material,worldEN,band,subface,column,face,solid,flagCloth,modeHook=null,cleanTextures=null,palaceControl=null,upperHR3=false,palaceRetailV41=false,cornerPC1=false,palaceSurveyV76=false}){
 const clockAnchors=[];let probeAnchor=null;
 const factor={value:.62},tracks=[],signMats=[],mode='dusk';
 const make=(color,rough=.7,metal=0,extra={})=>{let v=new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});v.userData.hn1Material=true;return v};
 const retailV41=palaceRetailV41?createPalaceRetailV41(make,{surveyV76:palaceSurveyV76}):null;
 const mineral=(src,color,metric,rough=.78)=>{
  const mat=make(color,rough,0,{map:src?.map||null,normalMap:src?.normalMap||null,roughnessMap:src?.roughnessMap||null,normalScale:new T.Vector2(.34,.34),side:T.DoubleSide});
  if(metric)mat.userData.metric=metric;return mat;
 };
 // All textures inherited from prior permissible source/CC0 material files.
 // No newly copied site photograph or reference-plan pixel appears in a map.
 const peaceStone=mineral(m.peaceStone||m.granite,0xd4c9b6,[2.8,15.3],.78),peaceTrim=mineral(m.peaceStone||m.granite,0xd9cfbe,[2.8,15.3],.74),peaceBase=mineral(m.granite,0xb7afa0,[1.95,1.3],.75),peaceRecess=mineral(m.peaceStone||m.granite,0x9d8e76,[2.8,15.3],.86);
 const palaceCream=mineral(m.creamBrick||m.stone,0xe3ded1,[2.0,2.0],.83),palaceRed=mineral(m.terracotta||m.stone,0xb9866e,[1.6,1.6],.77),palaceTrim=mineral(m.terracotta||m.stone,0xc89474,[1.6,1.6],.73),palaceBase=mineral(m.granite,0x8b877d,[1.95,1.3],.83);
 if(palaceControl)for(const [m,k] of [[palaceCream,'cream'],[palaceRed,'red'],[palaceTrim,'trim'],[palaceBase,'base']])palaceControl.config(m,k);
 const mortar=make(0x756958,.89),iron=make(0x252928,.48,.65),bronze=make(0x745a3e,.40,.64),gold=make(0xd0a361,.42,.55),dark=make(0x252724,.82),rubber=make(0x34362f,.66),canopyGreen=make(0x214f3c,.73),canopyEdge=make(0xd7d3b9,.65);
 const darkGlass=new T.MeshPhysicalMaterial({color:0x445661,roughness:.16,metalness:.15,envMapIntensity:1.25,transparent:true,opacity:.67,depthWrite:false,clearcoat:.65,side:T.DoubleSide});
 darkGlass.userData.heritageMaterial='glassDark';darkGlass.userData.hn1Material=true;
 const palaceWindowGlass=new T.MeshPhysicalMaterial({color:0x9daeb3,roughness:.13,metalness:.035,envMapIntensity:1.1,transparent:true,opacity:.32,depthWrite:false,clearcoat:.62,side:T.DoubleSide});
 palaceWindowGlass.userData={hn1Material:true,palaceGlassV37:true,heritageMaterial:'palaceGlassV37'};
 palaceWindowGlass.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p37V=normalize(vViewPosition);float p37F=.075+.925*pow(1.-clamp(abs(dot(normal,p37V)),0.,1.),5.);float p37Abs=(1.-p37F)*.12;
 vec3 p37Refl=vec3(.12,.17,.21);
 #ifdef USE_ENVMAP
 p37Refl=getIBLRadiance(p37V,normal,.105);
 #endif
 float p37Alpha=clamp(p37F+p37Abs,.06,.98);
 outgoingLight=(p37Refl*p37F+vec3(.020,.026,.027)*p37Abs)/p37Alpha;
 diffuseColor.a=p37Alpha;
 #include <opaque_fragment>`);};palaceWindowGlass.customProgramCacheKey=()=> 'palace-v37-fresnel';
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
       ${palaceSurveyV76?'bands=.35+.76*exp(-abs(yy-6.10)*2.)+.82*exp(-abs(yy-10.35)*1.9)+.85*exp(-abs(yy-14.60)*1.9)+.89*exp(-abs(yy-18.85)*1.8)+.70*exp(-abs(yy-23.10)*1.8)+.65*exp(-abs(yy-28.28)*1.8);':'bands=.35+ .76*exp(-abs(yy-5.3)*2.)+.82*exp(-abs(yy-9.75)*1.9)+.85*exp(-abs(yy-14.33)*1.9)+.89*exp(-abs(yy-18.91)*1.8)+.70*exp(-abs(yy-23.49)*1.8)+.65*exp(-abs(yy-28.10)*1.8);'}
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
 function cutWall(f,wall,lo,hi,open,depth=.62,rusticated=false,hr2Panels=false){
  let ys=[lo,hi];if(rusticated)for(let y=lo+.45;y<hi;y+=.45)ys.push(y);
  for(let o of open){ys.push(o.lo,o.hi);if(o.shape==='arch'){let r=o.w/2;for(let i=0;i<=22;i++)ys.push(o.hi-r+r*i/22)}}
  ys=ys.filter(y=>y>=lo-EPS&&y<=hi+EPS).sort((a,b)=>a-b);
  for(let j=1;j<ys.length;j++){let a=ys[j-1],b=ys[j],y=(a+b)/2;if(b-a<.0005)continue;let intervals=[[0,f.L]];
   for(let o of open){let w=apertureWidth(o,y);if(w<.001)continue;let l=o.x-w/2,r=o.x+w/2;intervals=intervals.flatMap(([p,q])=>q<=l||r<=p?[[p,q]]:[[p,Math.min(q,l)],[Math.max(p,r),q]].filter(t=>t[1]-t[0]>.0001));}
   // Fine shallow mortar joint only on full regular base courses; retain the
   // physical 0.62m wall thickness and backing behind the wire-thin joints.
   for(let [p,q] of intervals){let cut=rusticated&&Math.abs((b-lo)/.45-Math.round((b-lo)/.45))<.001?.009:0;if(hr2Panels){
        let s=p;const shift=(Math.floor(y/.45)%2)*.52;let next=(Math.floor((p+shift)/1.04)+1)*1.04-shift;
        while(next<q-.012){if(next-s>.014){box(f,wall,(s+next-.006)/2,y,-depth/2,next-s-.006,b-a-cut,depth);box(f,mortar,next-.003,y,-depth*.5,.006,b-a-cut,depth-.018);}s=next;next+=1.04}
        if(q-s>.001)box(f,wall,(s+q)/2,y,-depth/2,q-s,b-a-cut,depth);
       }else box(f,wall,(p+q)/2,y,-depth/2,q-p,b-a-cut,depth);
       if(cut)box(f,mortar,(p+q)/2,b-.004,hr2Panels?-depth*.5:-depth*.62,q-p,.009,hr2Panels?depth-.018:depth*.72)}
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
 function glassWindow(f,o,{depth=.57,warm=false,split=true,frame=iron,trim=null,curtain=true,arched=false,glazing=darkGlass}={}){
  const h=o.hi-o.lo,mid=(o.hi+o.lo)/2,w=o.w;
  if(arched){archShape(o,depth+.22,warm?backdrop:dark,f);archShape(o,depth,glazing,f);}
  else{box(f,warm?backdrop:windowDeep,o.x,mid,-depth-.23,w+.035,h+.035,.07);if(curtain){let side=(Math.floor(o.x*7+o.lo*13)%2===0)?-1:1, cw=w*(.28+(.08*((Math.floor(o.x*11+o.lo*7)%4+4)%4)));box(f,warm?warmCurtain:windowCurtain,o.x+side*(w-cw)/2,mid,-depth-.12,cw,h-.06,.04);}box(f,glazing,o.x,mid,-depth,w-.065,h-.065,.035);}
  let cy=arched?o.hi-w/2:o.hi,lowH=cy-o.lo;
  for(let q of [-1,1])box(f,frame,o.x+q*(w/2-.045),o.lo+lowH/2,-depth+.05,.073,lowH,.10);
  box(f,frame,o.x,o.lo+.04,-depth+.05,w,.08,.11);box(f,frame,o.x,cy-.025,-depth+.05,w,.08,.10);
  if(split){box(f,frame,o.x,o.lo+lowH/2,-depth+.05,.066,lowH,.10);box(f,frame,o.x,o.lo+lowH*.61,-depth+.05,w,.06,.10)}
  if(arched){for(let j=1;j<7;j++){let a=j*Math.PI/7;pipe(f,frame,[o.x,cy,-depth+.05],[o.x+w*.49*Math.cos(a),cy+w*.49*Math.sin(a),-depth+.05],.027,6)}moldingArch(f,o,trim||peaceTrim,.035,.15);}
  else if(trim){box(f,trim,o.x,o.lo-.055,.035,w+.20,.13,.31);box(f,trim,o.x,o.hi+.07,.04,w+.20,.16,.29);}
 }
 function display(f,o,{palace=false,door=false}={}){
  if(palace&&retailV41&&o.shape==='rect'&&o.retail){retailV41.emit(f,o,{box,append,glyphSign,glass:palaceWindowGlass});return;}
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
 // HR2 physical, source-supported Peace-only lower front. Palace and upper HN1 remain untouched.
 const hr2Glass=new T.MeshPhysicalMaterial({color:0xbac7c7,roughness:.105,metalness:.035,envMapIntensity:1.04,transparent:true,opacity:.26,depthWrite:false,clearcoat:.70,clearcoatRoughness:.11,ior:1.5,side:T.DoubleSide});
 hr2Glass.userData={hn1Material:true,hr2Glass:true,heritageMaterial:'peaceGlassHR2'};
 // Reflectance rises at oblique view; transparent shallow scene behind actual panes.
 // This is a bounded alpha/Fresnel approximation; no costly screen-space refraction pass.
 hr2Glass.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 hr2View=normalize(vViewPosition);
  float hr2NoV=clamp(abs(dot(normal,hr2View)),0.,1.);
  // Two glass interfaces roughly 7.5% reflectance at incidence. Alpha
  // represents the unavailable transmitted energy, not a second Fresnel multiplier.
  float hr2F=.075+.925*pow(1.-hr2NoV,5.);
  float hr2Abs=(1.-hr2F)*(.09+.07*(1.-hr2NoV));
  vec3 hr2Reflection=vec3(.11,.14,.16);
  #ifdef USE_ENVMAP
   hr2Reflection=getIBLRadiance(hr2View,normal,.065);
  #endif
  float hr2Alpha=clamp(hr2F+hr2Abs,.06,.98);
  outgoingLight=(hr2Reflection*hr2F+vec3(.018,.022,.021)*hr2Abs)/hr2Alpha;
  diffuseColor.a=hr2Alpha;
  #include <opaque_fragment>
  `);};
 hr2Glass.customProgramCacheKey=()=> 'hr2b-explicit-reflect-transmit';
 const cleanMineral=cleanTextures?{map:cleanTextures.color,normalMap:cleanTextures.normal,roughnessMap:cleanTextures.roughness}:null;
 const hrBase=mineral(cleanMineral||m.granite,cleanMineral?0xffffff:0xc0b29d,[1.60,1.60],.82),hrTrim=mineral(cleanMineral||m.peaceStone||m.granite,cleanMineral?0xf9f3e7:0xc3b9a5,[1.6,1.6],.81),hrDarkStone=mineral(m.granite,0x6d6457,[1.6,1.6],.55);
 const hrIron=make(0x30332e,.39,.66),hrBronze=make(0x746047,.34,.68),hrGold=make(0xd0a76a,.31,.72),hrGrille=make(0x151918,.68,.44);
 const hrFabric=make(0xd2cfc0,.92,0,{side:T.DoubleSide}),hrFabricWarm=make(0xb9b2a1,.95,0,{side:T.DoubleSide,emissive:0xc2a575,emissiveIntensity:.05});
 const hrInterior=make(0x877965,.86,0,{emissive:0xffcd93,emissiveIntensity:.04}),hrWood=make(0x514132,.59,0,{emissive:0xb78654,emissiveIntensity:.018}),hrLight=make(0xffedc4,.44,0,{emissive:0xffcc88,emissiveIntensity:.55}),hrFloor=make(0x49453f,.52,.06),hrDrapeDeep=make(0x8e8a7f,.95,0,{side:T.DoubleSide});
 const hrBulb=make(0xdacdb3,.26,0,{emissive:0xffd69a,emissiveIntensity:1.75}),hrCloth=make(0x16604a,.79),hrSeam=make(0xd8d4b8,.75),hrClock=make(0xe4ddbb,.61,0,{emissive:0xd9d3be,emissiveIntensity:.08}),hrClockInk=make(0x453e35,.74);
 const hrDoorBack=make(0x3e382f,.82,0,{emissive:0xd9a768,emissiveIntensity:.018}),hrNoticeRed=make(0x7f382f,.78),hrNoticeBlue=make(0x384d62,.77);
 const hrWarmMaterials=[[hrDoorBack,.12],[hrInterior,.18],[hrWood,.06],[hrLight,1.10],[hrFabricWarm,.12],[hrBulb,1.25],[hrClock,.08]];
 function tightValance(){
   if(typeof document==='undefined')return make(0xeee6d0,.7,0,{side:T.DoubleSide});
   let c=document.createElement('canvas');c.width=800;c.height=140;const ctx=c.getContext('2d');ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#eee6d0';
   const english='Fairmont',han='和平饭店',font1='italic bold 118px Georgia, serif',font2="bold 55px 'Noto Serif CJK SC', serif";
   ctx.font=font1;const ew=ctx.measureText(english).width;ctx.font=font2;const hw=ctx.measureText(han).width;const gap=34;
   const scale=(c.width-24)/(ew+hw+gap);ctx.save();ctx.translate(12,0);ctx.scale(scale,1);ctx.font=font1;ctx.fillText(english,0,c.height*.50);ctx.font=font2;ctx.fillText(han,ew+gap,c.height*.56);ctx.restore();
   const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   return make(0xffffff,.72,0,{map,transparent:true,alphaTest:.16,depthWrite:false,side:T.DoubleSide,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.05});
 }
 const valanceWhite=tightValance();
 // Independently typeset lettering; source physical dimensions from rectification.
 function glyphSign(f,shapes,mat,x,y,d,w,h,depth=.016){
   for(let q of shapes){
    let shape=new T.Shape(q.outer.map(([u,v])=>new T.Vector2(u*w,v*h)));
    for(let hole of q.holes)shape.holes.push(new T.Path(hole.map(([u,v])=>new T.Vector2(u*w,v*h))));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:.0018,bevelSize:.0016,bevelSegments:1,curveSegments:1});
    append(mat,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,d)));
   }
 }
 function localGlassPane(f,x,y,d,w,h){const g=new T.PlaneGeometry(w,h);append(hr2Glass,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,d)));}
 function foldCurtain(f,x,bot,w,h,d,m,phase=0){
   if(w<.05)return;
   const cols=Math.max(8,Math.ceil(w/.055)),g=new T.PlaneGeometry(w,h,cols,3),p=g.attributes.position;
   for(let j=0;j<p.count;j++){let u=p.getX(j),v=p.getY(j);p.setZ(j,.032*Math.sin((u+w*.5)*Math.PI*2/.14+phase)+.010*Math.sin(u*19+v*.74+phase));p.setX(j,u+.017*Math.sin(v*.9)*Math.cos(u*2));}
   g.computeVertexNormals();append(m,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,bot+h*.5,d)));
 }
 function hrRetail(f,o,index,main){
   const w=o.w,h=o.hi-o.lo,mid=(o.hi+o.lo)/2,depth=.56,split=o.lo+h*.50,upper=o.lo+h*.72;
   // Actual three-dimensional shallow display chamber behind front glazing. Source photo
   // shows a broad reflective curtain wall & nearly opaque black spandrel, not invented retail brands.
   box(f,hrInterior,o.x,mid,-1.34,w-.025,h-.04,.08);
   box(f,hrFloor,o.x,o.lo+.04,-.96,w-.04,.08,.76);
   box(f,hrWood,o.x,o.hi-.055,-.97,w-.04,.12,.76);
   for(let q of [-1,1])box(f,hrInterior,o.x+q*(w/2-.055),mid,-.96,.11,h-.06,.75);
   // Photo-adjacent central openings have long ivory sheers; vary farther authored bays conservatively.
   const near=Math.abs(o.x-main)<16,curtainW=near?w*.78:w*(.42+.12*(index%3));
   if(index%3===0||near){
      const half=curtainW*.5;
      for(let q of [-1,1])foldCurtain(f,o.x+q*(w*.5-half*.5-.05),o.lo+.07,half,split-o.lo-.12,-.83,near?hrFabric:hrFabricWarm,q*.85+index);
   }else{
      foldCurtain(f,o.x+(index%2?1:-1)*(w-curtainW)*.5,o.lo+.07,curtainW,split-o.lo-.12,-.83,hrFabricWarm,index);
   }
   // Source-visible upper storey panes carry hanging sheers or dark rooms, not identical opaque yellow plates.
   if(index%4!==1)foldCurtain(f,o.x,upper+.05,w*.92,o.hi-upper-.12,-1.02,hrDrapeDeep,index);
   for(let j=0;j<3;j++){
     let xx=o.x+(j-1)*w*.28;
     box(f,hrWood,xx,o.lo+.48,-1.10,w*.235,.56,.27);
     box(f,hrLight,xx,split-.17,-.95,w*.22,.035,.16);
   }
   localGlassPane(f,o.x,(o.lo+split)*.5,-depth,w-.12,split-o.lo-.11);
   localGlassPane(f,o.x,(upper+o.hi)*.5,-depth,w-.12,o.hi-upper-.11);
   const div=Math.max(5,Math.round(w/.74));
   for(let j=0;j<=div;j++){let xx=o.x-w*.5+w*j/div;for(let [lo,hi] of [[o.lo,split],[upper,o.hi]])box(f,hrIron,xx,(lo+hi)*.5,-depth+.047,.058,hi-lo,.102);}
   for(let y of [o.lo+.05,split-.035,upper+.03,o.hi-.045])box(f,hrIron,o.x,y,-depth+.047,w,.085,.12);
   // physically inset spandrel panel with close horizontal dark metal louvres.
   box(f,hrIron,o.x,(split+upper)*.5,-depth+.035,w-.075,upper-split-.055,.095);
   for(let y=split+.075;y<upper-.04;y+=.125)box(f,hrBronze,o.x,y,-depth+.094,w-.13,.022,.043);
   box(f,hrDarkStone,o.x,o.lo*.46,-.08,w+.07,o.lo*.9,.38);
   for(let q of [-1,1]){
     box(f,hrTrim,o.x+q*(w/2+.065),mid,.06,.12,h+.14,.22);
     box(f,hrTrim,o.x+q*(w/2+.14),mid,.091,.045,h+.15,.22);
   }
   box(f,hrTrim,o.x,o.hi+.079,.09,w+.20,.14,.25);
 }
 function hrDoor(f,o,isMain,grade){
   const r=o.w/2,spring=o.hi-r,W=o.w,lo=o.lo,lowerH=spring-lo;
   // True recess, not false opaque dark window. Use dark side and back surfaces
   // and a second glazed leaf screen as authored shallow interior representation.
   box(f,hrFloor,o.x,lo*.5,-.35,W+.05,lo,.78);
   box(f,hrFloor,o.x,lo+.048,-1.0,W-.08,.09,.76);
   box(f,hrDoorBack,o.x,lo+lowerH*.5,-1.47,W-.08,lowerH,.08);
   box(f,hrWood,o.x,spring-.08,-1.02,W-.08,.14,.91);
   for(let q of [-1,1]){
     box(f,hrDoorBack,o.x+q*(r-.05),lo+lowerH*.50,-1.0,.11,lowerH,.91);
     box(f,hrWood,o.x+q*r*.70,lo+.98,-1.37,.11,1.89,.16);
     box(f,hrWood,o.x+q*r*.40,lo+lowerH*.5,-1.38,.075,lowerH-.04,.095);
     box(f,hrDoorBack,o.x+q*r*.31,lo+1.52,-1.34,r*.48,2.38,.08);
     box(f,hrBronze,o.x+q*r*.31,lo+.43,-1.28,r*.48,.062,.07);
     box(f,hrLight,o.x+q*r*.72,lo+2.42,-1.30,.13,.31,.08);
   }
   const upper={...o,lo:spring};archShape(upper,.66,hr2Glass,f);
   for(let j=1;j<10;j++){let t=j*Math.PI/10;pipe(f,hrIron,[o.x,spring,-.585],[o.x+(r-.12)*Math.cos(t),spring+(r-.12)*Math.sin(t),-.585],.023,6);}
   moldingArch(f,o,hrTrim,.065,.18);
   // Visible second raised bead and keyed stone segment; arch retains exact aperture.
   const arr=[];for(let j=0;j<=36;j++){let t=j*Math.PI/36;arr.push([o.x+(r+.19)*Math.cos(t),spring+(r+.19)*Math.sin(t),.163])}
   curve(f,hrTrim,arr,.043,5);
   for(let q of [-1,1])box(f,hrTrim,o.x+q*(r+.18),(spring+lo)/2,.145,.080,spring-lo,.10);
   box(f,hrIron,o.x,spring-.025,-.58,W-.14,.13,.16);
   const a=W*.29; // central pair with actual recessed side glass panels
   for(let q of [-1,1]){
     let x=o.x+q*a*.52;
     localGlassPane(f,x,lo+lowerH*.59,-.60,a-.13,lowerH*.76);
     localGlassPane(f,o.x+q*(a+r)*.5,lo+lowerH*.5,-.63,r-a-.10,lowerH-.13);
     for(let xx of [o.x+q*.044,o.x+q*a,o.x+q*(r-.05)])box(f,hrBronze,xx,lo+lowerH*.5,-.51,.092,lowerH,.17);
     for(let yy of [lo+.06,lo+lowerH*.18,spring-.065])box(f,hrBronze,x,yy,-.51,a-.01,.095,.15);
     box(f,hrIron,x,lo+lowerH*.11,-.52,a-.10,lowerH*.16,.10);
     pipe(f,hrGold,[o.x+q*.14,lo+1.02,-.35],[o.x+q*.14,lo+1.54,-.35],.023,8);
     for(let yy of [lo+1.02,lo+1.54])pipe(f,hrBronze,[o.x+q*.14,yy,-.50],[o.x+q*.14,yy,-.33],.018,6);
   }
   if(isMain){
     // Source-visible small unlabelled interior notices, exact content unverified.
     box(f,hrNoticeRed,o.x-.77,lo+1.42,-.685,.23,.32,.022);box(f,hrNoticeBlue,o.x+.64,lo+1.42,-.685,.22,.31,.022);
     // Distinct pale clock inside the actual arch fanlight, seen in contemporary source.
     const clockY=spring+.79,rr=.36;
     disk(f,hrBronze,o.x,clockY,-.45,rr+.045);disk(f,hrClock,o.x,clockY,-.418,rr);
     for(let j=0;j<12;j++){let t=j*Math.PI/6;pipe(f,hrClockInk,[o.x+rr*.73*Math.cos(t),clockY+rr*.73*Math.sin(t),-.412],[o.x+rr*.88*Math.cos(t),clockY+rr*.88*Math.sin(t),-.412],.012,5)}
     pipe(f,hrClockInk,[o.x,clockY,-.397],[o.x-.02,clockY-.19,-.397],.015,6);
     pipe(f,hrClockInk,[o.x,clockY,-.398],[o.x+.18,clockY+.045,-.398],.010,5);
     clockAnchors.push({x:o.x,height:clockY,radius:rr});
   }
 }
 function hrCanopy(f,o,isMain){
   const W=o.w+.90,D=2.24,Y=3.64;
   box(f,hrIron,o.x,Y,D*.5,W,.18,D,.01);
   // Source dark square underside lattice with physical regular grid bars in two directions.
   for(let x=o.x-W/2+.10;x<o.x+W/2-.04;x+=.19)box(f,hrGrille,x,Y-.126,D*.51,.026,.032,D-.14);
   for(let d=.10;d<D-.03;d+=.19)box(f,hrGrille,o.x,Y-.126,d,W-.14,.032,.024);
   for(let d of [.11,D-.055]){
     box(f,hrIron,o.x,Y+.31,d,W,.35,.12);
     for(let y of [Y+.15,Y+.43])box(f,hrBronze,o.x,y,d+.038,W,.022,.040);
   }
   // Raised physical oval iron relief: source ratio ~1.35:1, unoccupied beside the actual sign.
   for(let j=0;j<Math.ceil(W/.36);j++){
     let x=o.x-W/2+.185+j*.36;if(x>o.x+W/2-.1)continue;
     if(isMain&&Math.abs(x-o.x)<1.17)continue;
     let points=[];for(let k=0;k<=20;k++){let a=k*Math.PI*2/20;points.push([x+.124*Math.cos(a),Y+.293+.088*Math.sin(a),D+.018]);}
     curve(f,hrIron,points,.014,5);
     for(let q of [-1,1])pipe(f,hrIron,[x+q*.147,Y+.22,D+.024],[x+q*.147,Y+.37,D+.024],.012,5);
   }
   for(let q of [-1,1]){
      box(f,hrIron,o.x+q*(W/2-.045),Y+.31,D*.51,.11,.35,D-.03);
      pipe(f,hrIron,[o.x+q*W*.39,Y+.20,D*.82],[o.x+q*W*.39,Y+1.38,.06],.025,7);
   }
   // Continuous front/side fabric, visible curved scalloped hem; no separate posts in walk.
   const h=.33,n=Math.ceil(W/.16),pts=[];
   for(let j=0;j<=n*8;j++){
    const u=j/(n*8),x=o.x-W/2+W*u,y=Y-.34-.030*Math.abs(Math.sin(u*n*Math.PI));
    pts.push([x,y,D+.018+.013*Math.sin(u*18)]);
   }
   const clothG=new T.BufferGeometry(),pp=[],idx=[];
   for(let j=0;j<pts.length;j++){let [x,y,d]=pts[j];pp.push(x,Y-.05,D-.018,x,y,d);if(j<pts.length-1){let i=j*2;idx.push(i,i+1,i+2,i+1,i+3,i+2)}}
   clothG.setAttribute('position',new T.Float32BufferAttribute(pp,3));clothG.setIndex(idx);clothG.computeVertexNormals();clothG.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:pts.length*2},(_,i)=>[Math.floor(i/2)/(pts.length-1),i%2]).flat(),2));append(hrCloth,clothG,f.basis);
   curve(f,hrSeam,pts,.0075,4);
   for(let q of [-1,1])box(f,hrCloth,o.x+q*(W*.5-.05),Y-.21,D*.50,.092,h,D-.07);
   const bulbs=Math.round(W/.53);
   for(let j=0;j<bulbs;j++)for(let v=0;v<3;v++){
     let x=o.x-W*.5+(j+.5)*W/bulbs,d=.36+v*.68;
     let g=new T.SphereGeometry(.052,9,6);g.translate(x,Y-.158,d);append(hrBulb,g,f.basis);
   }
   glyphSign(f,glyphs.english,hrGold,o.x,Y+.294,D+.029,W*.365,.236,.014);
   text(f,valanceWhite,o.x,Y-.205,D+.038,W*.215,.189);
   if(isMain){
     // In source these raised independent glyphs are mounted above the outer fascia, not on rear arch glass.
     glyphSign(f,glyphs.chinese,hrGold,o.x,Y+.79,D-.105,3.70,.61,.035);
     for(let q of [-1.4,-.46,.46,1.4])box(f,hrBronze,o.x+q,Y+.48,D-.15,.035,.15,.035);
     for(let j=0;j<3;j++){
       let x=o.x+(j-1)*W*.36;pipe(f,hrBronze,[x,Y+.88,.18],[x,Y+2.35,.90],.035,7);
       if(j===1&&m.flagRed)flagCloth?.(f,x,Y+2.35,.90,1.15,.82,m.flagRed);
       else{let G=new T.PlaneGeometry(1.05,.72,12,5),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.10*Math.sin((p.getX(i)+.52)*6+p.getY(i)*3));G.computeVertexNormals();let mat=creamStone;mat.side=T.DoubleSide;append(mat,G,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x+.51,Y+1.98,.90)));}
     }
   }
 }
 function addPeaceMacro(mat,f,grade){
   // Metric variability of warm granite panels, not photograph projection. Root texture is still the cleared mineral source.
   const old=mat.onBeforeCompile,prior=mat.customProgramCacheKey();mat.onBeforeCompile=function(sh){old.call(this,sh);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec2 pHR2=vec2(dot(hnWorld-hnOrigin,hnAxis),max(0.,hnWorld.y-hnGrade));float courseHR2=floor(pHR2.y/.45);float blockHR2=floor((pHR2.x+mod(courseHR2,2.)*.52)/1.04);float randHR2=fract(sin(dot(vec2(courseHR2,blockHR2),vec2(12.9898,78.233)))*43758.5453);float wetHR2=1.-.065*exp(-pHR2.y*2.7);diffuseColor.rgb*=wetHR2*(.94+.12*randHR2+.027*sin(pHR2.x*.63+pHR2.y*.71));`);};
   mat.customProgramCacheKey=()=>prior+'-hr2-macro-v1';mat.needsUpdate=true;
 }

 function peace(f,h,grade){
  const plan=hotelFacadePlan('peace',f.L);for(let [mat,role] of [[peaceStone,.85],[peaceTrim,1.0],[peaceBase,.72],[peaceRecess,.53]])installWash(mat,f,grade,'peace',role);
  for(let mat of [hrBase,hrTrim]){installWash(mat,f,grade,'peace',.67);addPeaceMacro(mat,f,grade);mat.normalScale?.set(.50,.50);}
  cutWall(f,hrBase,.02,8.42,plan.ground,.62,true,true);
  const mid=plan.portals[1];probeAnchor=new T.Vector3(mid.x,grade+2.15,.39).applyMatrix4(f.basis);
  let retailIndex=0;
  for(let o of plan.ground){if(o.portal){hrDoor(f,o,o===mid,grade);hrCanopy(f,o,o===mid);}else hrRetail(f,o,retailIndex++,mid.x);}
  if(modeHook)modeHook({kind:'anchor',f,grade,center:mid.x});
  // Sculpted continuous Deco frieze actually seen above the base, including
  // simple square medallions and projecting consoles.
  for(let [y,hh,depth,z] of [[7.57,.14,.53,.12],[7.82,.35,.58,.15],[8.16,.19,.85,.25],[8.40,.19,.48,.13]])trimBand(f,peaceTrim,y,hh,depth,z);
  for(let x=.60;x<f.L-.25;x+=1.17){box(f,peaceTrim,x,7.83,.41,.69,.27,.11);box(f,peaceBase,x,7.83,.49,.46,.13,.075);for(let d of [-1,1])pipe(f,peaceTrim,[x-.15,7.83+d*.05,.535],[x+.15,7.83-d*.05,.535],.025,6);}
  for(let o of plan.ground){box(f,peaceTrim,o.x-o.w/2-.15,7.49,.24,.31,.44,.47);box(f,peaceTrim,o.x+o.w/2+.15,7.49,.24,.31,.44,.47);}
  if(upperHR3){
   const upper=emitPeaceUpperHR3({f,h,grade,plan,box,append,make,mineral,cleanMineral,granite:m.granite,installWash,glass:hr2Glass,iron,modeMats:hrWarmMaterials});
   tracks.push({kind:'peace',length:f.L,portals:plan.portals.map(o=>({x:o.x,w:o.w,depth:2.24,soffitY:3.34})),retail:plan.bays.length,channels:upper.channels,rows:8,grade,upper});
  }else{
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
 }
 function palaceGable(f,x,w,h){
  const y=h-.06,apex=y+2.55;let S=new T.Shape();S.moveTo(x-w/2,y-.09);S.lineTo(x-w/2,y+1.25);S.lineTo(x,apex);S.lineTo(x+w/2,y+1.25);S.lineTo(x+w/2,y-.09);S.closePath();
  const aperture=new T.Path(),rr=w*.28,cy=y+.42;aperture.moveTo(x-rr,y+.03);aperture.lineTo(x+rr,y+.03);aperture.lineTo(x+rr,cy);for(let j=0;j<=24;j++){let t=j*Math.PI/24;aperture.lineTo(x+rr*Math.cos(t),cy+rr*Math.sin(t)*.67)}aperture.closePath();S.holes.push(aperture);
  append(palaceRed,new T.ExtrudeGeometry(S,{depth:.41,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.43)));
  for(let sign of [-1,1]){curve(f,palaceTrim,[[x+sign*w/2,y+1.25,.04],[x,apex,.04]],.12,8);box(f,palaceTrim,x+sign*w*.43,y+.55,.02,.35,1.9,.26);}
  let sk=new T.Shape(aperture.getPoints(28));append(darkGlass,new T.ShapeGeometry(sk),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.40)));for(let j=-2;j<=2;j++)box(f,iron,x+j*rr*.36,y+.62,-.35,.065,1.04,.10);
 }
 // Native photo-informed tapered rectangular bay returns and stepped sill.
 // All shapes stay outside the native aperture and project <=0.50 m;
 // dimensions are authored from visible day profile, not a ground survey.
 function palaceCrossSectionY(f,mat,pts,lo,hi){
  const S=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)));
  const g=new T.ExtrudeGeometry(S,{depth:hi-lo,bevelEnabled:false,steps:1});
  append(mat,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,lo,0)).multiply(new T.Matrix4().makeRotationX(-Math.PI/2)));
 }
 function palaceSillProfile(f,o){
  const w=o.w,base=o.lo;
  const p=[[.01,-.39],[.15,-.39],[.23,-.32],[.34,-.24],[.39,-.16],[.46,-.10],[.48,-.055],[.48,.055],[.05,.055]];
  const S=new T.Shape(p.map(([z,y])=>new T.Vector2(-z,y)));
  const g=new T.ExtrudeGeometry(S,{depth:w+.56,bevelEnabled:false,steps:1});
  append(palaceTrim,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(o.x-(w+.56)/2,base,0)).multiply(new T.Matrix4().makeRotationY(Math.PI/2)));
  // Five deliberately modeled horizontal rustication edges, following the
  // photographed curving side profile rather than hanging detached strips.
  for(let q of [-1,1]){
   const pts=[[0.025,.28],[.12,.40],[.25,.38],[.39,.22],[.43,.025],[.025,.025]].map(([u,z])=>[o.x+q*(w/2+u),z]);
   palaceCrossSectionY(f,palaceRed,pts,base+.02,o.hi-.025);
   for(let j=1;j<6;j++){const b=base+(o.hi-base)*j/6;let p2=pts.slice(0,5).map(([u,z])=>[u,b,z+.012]);curve(f,palaceTrim,p2,.019,5);}
  }
  box(f,palaceTrim,o.x,o.hi+.045,.135,w+.40,.14,.32);
 }
 function palace(f,h,grade){
  const plan=palaceSurveyV76?palaceSurveyPlanV76(f.L):hotelFacadePlan('palace',f.L);for(let [mat,role,k] of [[palaceCream,.70,'cream'],[palaceRed,.95,'red'],[palaceTrim,1.12,'trim'],[palaceBase,.33,'base']]){installWash(mat,f,grade,'palace',role);if(palaceControl)installPalaceSourceLight(mat,f,grade,k,role,palaceControl,plan);}
  cutWall(f,palaceBase,.02,5.25,plan.ground,.65,true);for(let o of plan.ground){
   if(palaceSurveyV76&&o.shape==='arch')glassWindow(f,o,{depth:o.westArch?.52:.60,arched:true,warm:!!o.westArch,trim:palaceBase,glazing:palaceWindowGlass});
   else display(f,o,{palace:true});
  }
  // Banded cornices, timber/metal shop mullions and vaulted middle entry
  // rather than generic arch-row facade. Source curved iron-and-glass canopy.
  const portal=plan.portal,x=portal.x,D=1.72,width=plan.canopyWidth??portal.w+.35,cy=3.42;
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
  for(let o of valid){glassWindow(f,o,{depth:.52,warm:(o.bay*7+o.row*19)%17===0,split:true,trim:null,arched:o.shape==='arch',glazing:palaceControl?palaceWindowGlass:darkGlass});
   const y=(o.lo+o.hi)/2,H=o.hi-o.lo,w=o.w,base=o.lo;
   // Actual rusticated red-terracotta surrounds with depth and pale inset face.
   if(o.shape==='arch'){moldingArch(f,o,palaceRed,.055,.22)}else if(palaceControl&&o.row<3&&![6,7,10,11].includes(o.bay)){palaceSillProfile(f,o);}else{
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
  if(palaceControl)glyphSign(f,palaceGlyphs.roofChinese,hrGold,PALACE_ROOF_TEXT.centerM,h+.08,.37,PALACE_ROOF_TEXT.widthM,PALACE_ROOF_TEXT.heightM,.025);else text(f,artPeace,f.L*.35,h-.01,.42,f.L*.39,.51);
  tracks.push({kind:'palace',length:f.L,portals:[{x:portal.x,w:portal.w,depth:1.72,soffitY:3.40}],retail:plan.retail.length,upperBays:plan.bays.length,upperOpenings:valid.length,profiledReturns:palaceControl?valid.filter(o=>o.row<3&&![6,7,10,11].includes(o.bay)&&o.shape!=='arch').length:0,grade,...(palaceSurveyV76?{engineeringSurveyV76:true,westArches:plan.west.length,centralFlankArches:plan.flank.length,actualPortalX:plan.portal.x,groundOpenings:plan.ground.map(o=>({x:o.x,w:o.w,lo:o.lo,hi:o.hi,shape:o.shape,retail:!!o.retail,portal:!!o.portal,westArch:!!o.westArch})),structuralBandM:plan.lightBands}:{} )});
 }
 function emit(id,index,f,h,grade=0){
  if(cornerPC1&&id===evidence.palace.id&&index>=17&&index<=26){
    const path=pc1Path(worldEN);let wantA=path.points[index-17],wantB=path.points[index-16];
    if(!((f.a.distanceTo(wantA)<2e-6&&f.b.distanceTo(wantB)<2e-6)||(f.a.distanceTo(wantB)<2e-6&&f.b.distanceTo(wantA)<2e-6)))throw Error('PC1 exact mapped edge endpoints changed '+index);
    if(index===17){const upper=emitPalaceCornerPC1({worldEN,append,h,materials:{base:palaceBase,cream:palaceCream,red:palaceRed,trim:palaceTrim,glass:palaceControl?palaceWindowGlass:darkGlass,sash:iron,shadow:windowDeep,curtain:windowCurtain}});tracks.push({kind:'palace-corner-pc1',...upper,grade});}
    return true;
  }
  let data=matchHotelApproach(id,index);if(!data)return false;
  const kind=id===evidence.peace.id?'peace':'palace';
  if(Math.abs(f.L-Math.hypot(data.toEN[0]-data.fromEN[0],data.toEN[1]-data.fromEN[1]))>2e-6)throw Error('HN1 exact mapped face length changed');
  if(f.a.distanceTo(worldEN(...data.fromEN))>2e-6||f.b.distanceTo(worldEN(...data.toEN))>2e-6)throw Error('HN1 exact mapped face orientation changed');
  if(tracks.some(t=>t.kind===kind))throw Error('HN1 duplicate target wall');
  if(kind==='peace')peace(f,h,grade);else palace(f,h,grade);
  return true;
 }
 function setMode(name){retailV41?.setMode(name);for(let [mat,v] of hrWarmMaterials)mat.emissiveIntensity=name==='day'?0:name==='night'?v:v*.78;if(modeHook)modeHook({kind:'mode',mode:name});factor.value=name==='day'?0:name==='night'?1.0:.74;const s=name==='day'?0:name==='night'?1.0:.82;backdrop.emissiveIntensity=.32*s;interiorCream.emissiveIntensity=.50*s;lightPanel.emissiveIntensity=1.40*s;displayMat.emissiveIntensity=.25*s;warmCurtain.emissiveIntensity=.45*s;hungLamp.emissiveIntensity=1.5*s;for(let a of signMats)a.emissiveIntensity=.39*s;}
 setMode('dusk');
 return {emit,setMode,setGlassEnvironment:(tex)=>{hr2Glass.envMap=tex;hr2Glass.needsUpdate=true;if(palaceControl){palaceWindowGlass.envMap=tex;palaceWindowGlass.needsUpdate=true;}for(let [mat,intensity] of [[hrGold,.65],[hrBronze,.38],[hrIron,.28]]){mat.envMap=tex;mat.envMapIntensity=intensity;mat.needsUpdate=true;}},getProbeAnchor:()=>probeAnchor?.clone(),audit:()=>({targetFaces:tracks,palaceV37:palaceControl?.audit()??null,palaceRetailV41:retailV41?.audit()??null,hr2:{sourceId:hr2Evidence.sourceId,retail:19,portals:3,clockAnchors,glass:'same-origin PMREM probe or scene environment, explicit Fresnel reflectance and absorbed alpha, avoids F squared attenuation',cleanMaterial:!!cleanTextures,rectifiedEnglishWidthFraction:hr2Evidence.readout.englishWidthFraction},limits:'Two exact mapped Nanjing faces, optional PC1 mapped turret; plan normalized positions and approximate photo morphology, shallow non-traversable interiors, no additional survey claim; no full site texture copied.'})};
}
