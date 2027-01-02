import {warpPalaceGeometryV76} from '../palace-survey-v76.js';
import {bank12} from './bank12.js'
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import source from './reference/bund-heritage-source.json' with {type:'json'};
const V=(x,y,z)=>new T.Vector3(x,y,z), UP=V(0,1,0), src=source.frame;
export const worldEN=(e,s,y=0)=>V(src.anchorEN[0]-e,y,src.anchorSceneXZ[1]-(s-src.anchorEN[1]));
const material=(c,r=.68,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function materials(path,detail=false,block3=false,frontage7=false,frontage9=false,frontage10=false) {
 const stone=material(0xd4d0cb), limestone=material(0xc9c3b9), granite=material(0xbcb8b1), copper=material(0x547b6e,.68,.36), darkMetal=material(0x3c3934,.5,.5);
 if(path) for(const [m,id] of [[stone,'sandstone_blocks_04'],[granite,'granite_tile_04']]) {
   const loader=new T.TextureLoader();
   for(const [key,ext] of [['map','color'],['normalMap','normal'],['roughnessMap','roughness']]){
    const t=loader.load(path+'/'+id+'_'+(ext==='color'?'neutral':ext)+'.webp'); t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
    if(key==='map')t.colorSpace=T.SRGBColorSpace;m[key]=t;
   }
   m.normalScale.set(.27,.27);
 }
 const set={stone,limestone,granite,copper,darkMetal, roof:material(0x716c62), shadow:material(0x272729), glass:material(0x436174,.16,.55), glassDark:material(0x26374a,.2,.4), glassWarm:new T.MeshStandardMaterial({color:0xb18a57,roughness:.36,emissive:0x9b5720,emissiveIntensity:.65}), face:material(0xe4ded0,.57), clockDark:material(0x272b2c), background:material(0xa6a39c)};
 if(detail){
  set.copper.color.setHex(0x547b6e);set.copper.roughness=.68;set.copper.metalness=.36;
  const loader=new T.TextureLoader();
  const surface=(color,file,rough=.72,met=0,repeat=null)=>{
   const m=material(color,rough,met);m.userData.metric=repeat;
   if(path&&file){let t=loader.load(path+'/'+file);t.colorSpace=T.SRGBColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;m.map=t;}return m;
  };
  set.peaceStone=surface(0xe4dbce,'peace-stone-native.webp',.74,0,[2.8,15.3]);
  set.bankStone=surface(0xe6ded0,'bank-stone-native.webp',.74,0,[3.0,29.5]);
  set.peacePanel=surface(0xd8c9b4,'peace-panel-native.webp',.74);
  set.bankBronze=surface(0xb7b2a1,'bank-bronze-native.webp',.42,.34);
  set.creamBrick=surface(0xf0ebd9,'cream_brick_color.webp',.81,0,[2.0,2.0]);
  set.terracotta=surface(0xe4b095,'red_brick_color.webp',.74,0,[1.6,1.6]);
  if(frontage7){
   set.v7Nia=surface(0xf3ece0,'frontage-nia-v7.webp',.75,0,[.72,.80]);
   set.v7Taiwan=surface(0xf4eee1,'frontage-taiwan-v7.webp',.76,0,[1.05,.74]);
   set.v7Bund18=surface(0xf3eee4,'frontage-bund18-v7.webp',.77,0,[.68,.54]);
   set.v7Trim=material(0xd0c8b7,.72);set.v7Dark=material(0x302f2e,.56,.20);set.v7Joint=material(0x827c70,.84);
  }
  if(frontage9){
    set.v9Sky={value:.35};set.v9Modern=surface(0xf0f0ee,'frontage-taiwan-v7.webp',.79,0,[1.15,.85]);set.v9ModernTrim=surface(0xece9e5,'frontage-taiwan-v7.webp',.76,0,[1.15,.85]);
    set.v9LobbyGlass=new T.MeshPhysicalMaterial({color:0xc2a66f,roughness:.27,metalness:.08,emissive:0xffc882,emissiveIntensity:.55,clearcoat:.22});
    set.v9SoftWarm=new T.MeshStandardMaterial({color:0xb0a28e,roughness:.35,emissive:0xd19d62,emissiveIntensity:.22});
    set.v9LobbyBack=new T.MeshStandardMaterial({color:0xb5a98b,roughness:.68,emissive:0xf9cf94,emissiveIntensity:.61});
    set.v9ClearGlaze=new T.MeshPhysicalMaterial({color:0xc3d6e0,roughness:.12,metalness:.03,opacity:.22,transparent:true,depthWrite:false,clearcoat:.60,envMapIntensity:1.10});
    set.v9Ceiling=material(0x555552,.31,.51);set.v9LobbyPractical=new T.MeshStandardMaterial({color:0xe9dec6,emissive:0xffdec0,emissiveIntensity:1.1});
    // Existing native Poly Haven CC0 cut granite maps; source stone color swatches remain independent.
    if(path)for(const m of [set.v7Nia,set.v7Taiwan,set.v7Bund18,set.v9Modern,set.v9ModernTrim]){let n=loader.load(path+'/street-seat-nor_gl.webp'),r=loader.load(path+'/street-seat-Rough.webp');n.wrapS=n.wrapT=r.wrapS=r.wrapT=T.RepeatWrapping;n.channel=r.channel=1;m.normalMap=n;m.roughnessMap=r;const grain=(m===set.v9Modern||m===set.v9ModernTrim)?.22:.38;m.normalScale.set(grain,grain);}
  }
  if(frontage10){
    const sign=(file)=>{const a=new T.MeshStandardMaterial({color:0xffffff,roughness:.50,metalness:.18,transparent:true,alphaTest:.2,depthWrite:false,side:T.DoubleSide});if(path){const map=loader.load('./heritage-v10-assets/'+file+'.png');map.colorSpace=T.SRGBColorSpace;a.map=map;}return a;};
    set.v10AiaText=sign('aia-hanzi');set.v10CmbText=sign('cmb-hanzi');set.v10CmbEnglish=sign('cmb-english');
    set.v10SignRed=new T.MeshStandardMaterial({color:0xb9232a,roughness:.42,metalness:.18,emissive:0x9b0c16,emissiveIntensity:.13});
    set.v10SignWhite=material(0xf1eddf,.44,.04);
    set.v10ShopGlass=new T.MeshPhysicalMaterial({color:0x8eabb6,roughness:.18,metalness:.04,opacity:.40,transparent:true,depthWrite:false,clearcoat:.70});
    set.v10ShopBack=new T.MeshStandardMaterial({color:0x786c56,roughness:.82,emissive:0xc39151,emissiveIntensity:.24});
    set.v10ShopShelf=material(0x5b4632,.61,.12);set.v10Display=new T.MeshStandardMaterial({color:0x9d8a71,roughness:.49,emissive:0xc99b62,emissiveIntensity:.12});
  }
  if(block3){
   set.customsStone=surface(0xe5dbce,'customs-stone-v3.webp',.73,0,[4.0,4.0]);
   set.customsBronze=surface(0xbcb4a1,'customs-bronze-v3.webp',.48,.37);
   set.customsFrieze=surface(0xc8bcac,'customs-frieze-v3.webp',.76);
   set.hsbcStone=surface(0xe1d7ca,'hsbc-stone-v3.webp',.78,0,[4.0,4.0]);
   set.commWall=surface(0xe3d5ad,'communications-wall-v3.webp',.78,0,[3.2,22.5]);
   set.russoCream=surface(0xe9e1d3,'russo-cream-v3.webp',.78,0,[2.5,4.5]);
   set.gold=material(0xcc9b45,.36,.62);set.flagRed=material(0xb32c25,.82,.02);set.flagRed.side=T.DoubleSide;set.blackGranite=material(0x282925,.28,.18);
   set.lantern=material(0xc59b4c,.55,.25);set.starRed=material(0x9b2623,.56,.20);
   set.clockFaceV3=material(0xeee9dd,.62,.05);
   // Source-inspired detailed clock engraving. Canvas on a true 5.4m disk.
   if(typeof document!=='undefined'){
    const flag=document.createElement('canvas');flag.width=300;flag.height=200;const fc=flag.getContext('2d');fc.fillStyle='#bd241b';fc.fillRect(0,0,300,200);fc.fillStyle='#ffde00';
    const star=(x,y,r,a)=>{fc.beginPath();for(let i=0;i<10;i++){let t=a+i*Math.PI/5,rr=i%2?r*.382:r;let px=x+Math.cos(t)*rr,py=y+Math.sin(t)*rr;i?fc.lineTo(px,py):fc.moveTo(px,py);}fc.closePath();fc.fill();};
    star(50,50,30,-Math.PI/2);for(let [x,y] of [[100,20],[120,40],[120,70],[100,90]])star(x,y,10,Math.atan2(50-y,50-x));
    const fm=new T.CanvasTexture(flag);fm.colorSpace=T.SRGBColorSpace;set.flagRed.map=fm;set.flagRed.color.setHex(0xffffff);
    const c=document.createElement('canvas');c.width=c.height=512;const cx=c.getContext('2d');cx.fillStyle='#efe9da';cx.fillRect(0,0,512,512);cx.translate(256,256);cx.strokeStyle='#393d3d';
    for(let r of [241,223,191,142,54]){cx.lineWidth=r===241?5:3;cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.stroke();}
    for(let i=0;i<60;i++){let a=i*Math.PI/30;cx.lineWidth=i%5===0?5:2;cx.beginPath();cx.moveTo(238*Math.sin(a),-238*Math.cos(a));cx.lineTo((i%5===0?214:229)*Math.sin(a),-(i%5===0?214:229)*Math.cos(a));cx.stroke();}
    const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];cx.fillStyle='#22282b';cx.font='bold 34px serif';cx.textAlign='center';cx.textBaseline='middle';
    for(let i=0;i<12;i++){let a=i*Math.PI/6;cx.save();cx.translate(203*Math.sin(a),-203*Math.cos(a));cx.fillText(numerals[i],0,0);cx.restore();
     cx.save();cx.rotate(a);cx.lineWidth=2;cx.beginPath();cx.moveTo(0,-54);cx.quadraticCurveTo(56,-120,0,-189);cx.quadraticCurveTo(-56,-120,0,-54);cx.stroke();cx.restore();}
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;set.clockFaceV3.map=map;set.clockFaceV3.color.setHex(0xffffff);
   }
  }
  const signMaterial=(name)=>{
    const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.43,metalness:.20,alphaTest:.20,transparent:false,side:T.DoubleSide});
    if(path){const t=loader.load(path+'/'+name);t.colorSpace=T.SRGBColorSpace;mat.map=t;}else mat.visible=false;return mat;
  };
  set.bankSign=signMaterial('bank-sign-native.webp');set.peaceCrest=signMaterial('peace-crest-native.webp');
  set.ventDark=new T.MeshStandardMaterial({color:0x80776c,roughness:.66,emissive:0xffe6af,emissiveIntensity:.42});
  set.glass=new T.MeshPhysicalMaterial({color:0x718ca1,roughness:.16,metalness:.14,envMapIntensity:1.15,transparent:true,opacity:.58,depthWrite:false,clearcoat:.65});
  set.glassDark=new T.MeshPhysicalMaterial({color:0x50687c,roughness:.12,metalness:.12,envMapIntensity:1.0,transparent:true,opacity:.60,depthWrite:false,clearcoat:.55});
  set.glassWarm=new T.MeshStandardMaterial({color:0xc2a987,roughness:.32,emissive:0xa76d30,emissiveIntensity:.42});
  set.curtain=material(0x8e8d83,.91);set.interiorWarm=material(0x655137,.75);set.interior=material(0x21292f,.78);
  if(path){
   for(const [m,id] of [[set.peaceStone,'granite_tile_04'],[set.bankStone,'granite_tile_04'],[set.creamBrick,'red_brick'],[set.terracotta,'red_brick'],...(block3?[[set.customsStone,'granite_tile_04'],[set.hsbcStone,'granite_tile_04'],[set.commWall,'granite_tile_04'],[set.russoCream,'red_brick']]:[])]){
    const n=loader.load(path+'/'+id+'_normal.webp');n.wrapS=n.wrapT=T.RepeatWrapping;n.channel=1;m.normalMap=n;m.normalScale.set(.27,.27);
    const r=loader.load(path+'/'+id+'_roughness.webp');r.wrapS=r.wrapT=T.RepeatWrapping;r.channel=1;m.roughnessMap=r;
   }
   if(block3)for(const [m,id] of [[set.customsStone,'customs-stone-v3'],[set.hsbcStone,'hsbc-stone-v3']]){
    const n=loader.load(path+'/'+id+'-normal.webp');n.wrapS=n.wrapT=T.RepeatWrapping;n.channel=0;m.normalMap=n;m.normalScale.set(.66,.66);
    const r=loader.load(path+'/'+id+'-roughness.webp');r.wrapS=r.wrapT=T.RepeatWrapping;r.channel=0;m.roughnessMap=r;
   }
  }
 }
 if(block3){set.hsbcRecess=set.hsbcStone.clone();set.hsbcRecess.userData={...set.hsbcStone.userData};set.hsbcRecess.color.multiplyScalar(.52);}
 if(frontage9){
  for(const [m,g,stagger] of [[set.v9Modern,[1.18,.68],false],[set.v9ModernTrim,[1.18,.68],false],[set.v7Nia,[1.16,.57],true],[set.v7Taiwan,[1.25,.62],true],[set.v7Bund18,[1.22,.58],true],[set.v7Trim,[1.42,.64],true],[set.russoCream,[1.10,.59],true],[set.hsbcStone,[1.45,.64],true],[set.commWall,[1.30,.61],false]])v9StoneResponse(m,set.v9Sky,g,stagger);
  for(const m of [set.peaceStone,set.bankStone,set.peacePanel])v9StoneResponse(m,set.v9Sky,[1.2,.6],false,false);
 }
 return set;
}
let current;
function append(m,g,mat) {
 g.applyMatrix4(mat);if(current.palaceSurveyActive)warpPalaceGeometryV76(g);if(current.elevation)g.translate(0,current.elevation,0);g.computeBoundingBox();if(g.index)g=g.toNonIndexed();
 if(g.attributes.uv&&[current.m.stone,current.m.granite].includes(m)){
   const a=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv;
   // Metric tri-planar axis choice on axis-aligned near facades; no screen/photo projection.
   for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i);let ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    if(ay>ax&&ay>az)uv.setXY(i,x/1.6,z/1.6);else if(ax>az)uv.setXY(i,z/1.6,y/1.6);else uv.setXY(i,x/1.6,y/1.6);
   }
 }
 if(m.userData.metric){
   const a=g.attributes.position,n=g.attributes.normal, uv=g.attributes.uv, fresh=[];
   for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));
    const u=ay>ax&&ay>az?x:ax>az?z:x, v=ay>ax&&ay>az?z:y;
    uv.setXY(i,u/m.userData.metric[0],v/m.userData.metric[1]);fresh.push(u/1.6,v/1.6);
   }
   g.setAttribute('uv1',new T.Float32BufferAttribute(fresh,2));
 }
 current.buildingProofHook?.(current.buildingId,m,g);const list=current.batch.get(m)||[];list.push(g);current.batch.set(m,list);
}
function face(a,b,center) {
 let u=b.clone().sub(a).normalize(), n=u.clone().cross(UP), mid=a.clone().add(b).multiplyScalar(.5);
 if(n.dot(mid.clone().sub(center))<0){[a,b]=[b,a];u=b.clone().sub(a).normalize();n=u.clone().cross(UP);}
 const basis=new T.Matrix4().makeBasis(u,UP,n);basis.setPosition(a);
 return {a,b,L:a.distanceTo(b),basis,n};
}
function box(f,m,x,y,w,sx,sy,sz) {if(sx<=1e-5||sy<=1e-5||sz<=1e-5)return;
 const mat=f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,w));append(m,new T.BoxGeometry(sx,sy,sz),mat);
}
function column(f,m,x,y,w,r,h,rTop=r) {append(m,new T.CylinderGeometry(rTop,r,h,18),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,w)));}
function band(f,m,y,h,depth=.34,offset=.13){box(f,m,f.L/2,y,offset,f.L+.05,h,depth);}
function pane(f,x,bot,W,H,k,depth=.52,noTrim=false){
 const {m}=current;
 if(current.frontage10&&k===m.v10ShopGlass){
   box(f,m.v10ShopBack,x,bot+H/2,-depth-.28,W+.04,H+.04,.08);
   for(let q of [.23,.52,.80]){box(f,m.v10ShopShelf,x,bot+H*q,-depth-.12,W*.84,.055,.23);for(let i=0;i<5;i++){let xx=x+W*(i-2)/6;box(f,m.v10Display,xx,bot+H*q+.13,-depth-.11,W*.092,.15+.04*((i*3)%4),.12);}}
   box(f,k,x,bot+H/2,-depth,W-.16,H-.16,.045);
   for(const a of [-1,1])box(f,m.darkMetal,x+a*(W/2-.055),bot+H/2,-depth+.06,.11,H,.12);
   for(const y of [bot+.055,bot+H-.055,bot+H*.73])box(f,m.darkMetal,x,y,-depth+.06,W,.10,.125);
   return;
 }
 box(f,current.detail?(k===m.glassWarm?m.interiorWarm:m.interior):m.shadow,x,bot+H/2,-depth-.16,W+.04,H+.04,.1);
 if(current.detail&&Math.floor(x*19+bot*11)%4!==0){
  let cw=W*(.20+((Math.floor(x*17+bot*37)%7)/30));box(f,m.curtain,x-W/2+cw/2+.05,bot+H/2,-depth-.09,cw,H-.11,.035);
  if(Math.floor(x*37+bot*9)%3===0)box(f,m.curtain,x+W/2-cw*.45-.05,bot+H/2,-depth-.09,cw*.75,H-.11,.035);
 }
 box(f,k,x,bot+H/2,-depth,W-.16,H-.16,.045);
 for(const sign of [-1,1])box(f,m.darkMetal,x+sign*(W/2-.055),bot+H/2,-depth+.06,.11,H,.12);
 for(const yy of [bot+.055,bot+H-.055,bot+H*.57])box(f,m.darkMetal,x,yy,-depth+.06,W,.1,.125);
 box(f,m.darkMetal,x,bot+H/2,-depth+.064,.082,H,.13);
 // Stone window reveals are continuous physical wall boxes; separate projecting sill and straight lintel.
 if(!noTrim){box(f,m.limestone,x,bot-.045,.03,W+.24,.14,.42);
 box(f,m.limestone,x,bot+H+.09,.045,W+.34,.15,.25);}
}
function openings(f,base,rows,cols,opts={}){
 const {m}=current; const wall=opts.wall||m.stone, depth=opts.depth??.55, top=opts.top??rows.at(-1)[0]+rows.at(-1)[1];
 let prev=base;
 for(let ri=0;ri<rows.length;ri++){const [bottom,h]=rows[ri];box(f,wall,f.L/2,(prev+bottom)/2,-depth/2,f.L,bottom-prev,depth);
 let last=0;
 for(let ci=0;ci<cols.length;ci++){const [x,w]=cols[ci];const start=x-w/2,end=x+w/2;box(f,wall,(last+start)/2,bottom+h/2,-depth/2,start-last,h,depth);
  const k=opts.lightPattern?opts.lightPattern(ri,ci):opts.dusk&&((ri*11+ci*5+Math.round(f.L))%7===0)?m.glassWarm:(ri+ci)%3===0?m.glassDark:m.glass;
  pane(f,x,bottom,w,h,k,depth,opts.noTrim);last=end;
 }
 box(f,wall,(last+f.L)/2,bottom+h/2,-depth/2,f.L-last,h,depth);prev=bottom+h;
 }
 box(f,wall,f.L/2,(prev+top)/2,-depth/2,f.L,top-prev,depth);
}
function archOpening(f,x,base,w,h,r,depth=.6){
 const {m}=current, spring=base+h-r, L=x-w/2,R=x+w/2, step=(Math.PI/20);
 const S=new T.Shape();S.moveTo(L,base);S.lineTo(R,base);S.lineTo(R,spring);
 for(let i=0;i<=20;i++){const a=i*step;S.lineTo(x+r*Math.cos(a),spring+r*Math.sin(a));}S.lineTo(L,base);
 append(m.glassDark,new T.ShapeGeometry(S),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-depth)));
 for(const sign of [-1,1])box(f,m.limestone,x+sign*(r+.10),base+(spring-base)/2,.055,.22,spring-base,.35);
 for(let i=0;i<20;i++){const s=i*step,e=(i+1)*step,outer=r+.22;const q=new T.Shape();q.moveTo(x+r*Math.cos(s),spring+r*Math.sin(s));q.lineTo(x+outer*Math.cos(s),spring+outer*Math.sin(s));q.lineTo(x+outer*Math.cos(e),spring+outer*Math.sin(e));q.lineTo(x+r*Math.cos(e),spring+r*Math.sin(e));q.closePath();append(m.limestone,new T.ExtrudeGeometry(q,{depth:.30,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-.1)));}
 box(f,m.darkMetal,x,base+(spring-base)/2,-depth+.05,.10,spring-base,.10);
 box(f,m.darkMetal,x,spring,-depth+.05,w,.12,.1);
 if(current.detail){
   for(let j=1;j<8;j++){const xx=x-w/2+w*j/8;box(f,m.darkMetal,xx,base+(spring-base)*.5,-depth+.13,.055,spring-base,.075);}
   for(let j=1;j<3;j++){const yy=base+(spring-base)*j/3;box(f,m.darkMetal,x,yy,-depth+.13,w,.06,.085);}
   // Actual radial fan-light segmentation in the Peace Hotel and Palace arches.
   for(let j=1;j<8;j++){const a=j*Math.PI/8,dd=V(Math.cos(a)*r,Math.sin(a)*r,0);const mid=V(x,spring,-depth+.13).addScaledVector(dd,.5);append(m.darkMetal,new T.CylinderGeometry(.036,.036,r,6),f.basis.clone().multiply(new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(UP,dd.normalize()),V(1,1,1))));}
 }
}
function archRow(f,xs,base,w,h,top,wallOverride=null){
 const {m}=current,r=w/2,spring=base+h-r,wall=wallOverride||m.granite,depth=.62;
 let last=0;
 for(const x of xs){const l=x-r,rr=x+r;box(f,wall,(l+last)/2,(base+top)/2,-depth/2,l-last,top-base,depth);
  const q=new T.Shape();q.moveTo(l,spring);for(let i=0;i<=20;i++){const a=Math.PI-i*Math.PI/20;q.lineTo(x+r*Math.cos(a),spring+r*Math.sin(a));}q.lineTo(rr,top);q.lineTo(l,top);q.closePath();append(wall,new T.ExtrudeGeometry(q,{depth,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-depth)));
  archOpening(f,x,base,w,h,r,depth);last=rr;
 }
 box(f,wall,(last+f.L)/2,(base+top)/2,-depth/2,f.L-last,top-base,depth);
}
function solid(ring,h,m,y=0,shrink=1) {
 const c=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length);
 let s=new T.Shape();ring.forEach((v,i)=>{const a=c.clone().lerp(v,shrink);const x=a.x,z=-a.z; i?s.lineTo(x,z):s.moveTo(x,z);});s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,y,0);append(m,g,new T.Matrix4());
}
function roofPyramid(f,width,depth,base,h,m){
 // rectangular hipped copper crown with standing seams
 const {L}=f;m.side=T.DoubleSide;
 let corners=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]];
 const center=V(L*.5,base,-depth*.5);
 for(let i=0;i<4;i++){const a=corners[i], b=corners[(i+1)%4],A=center.clone().add(V(a[0],0,a[1])),B=center.clone().add(V(b[0],0,b[1])),C=center.clone().add(V(0,h,0));const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...A.toArray(),...B.toArray(),...C.toArray()],3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));geo.computeVertexNormals();append(m,geo,f.basis);
  // thin real copper raised seams (modular roof construction)
  for(let j=1;j<10;j++){const v=A.clone().lerp(B,j/10),d=C.clone().sub(v),mid=v.addScaledVector(d,.5);const mt=new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(UP,d.clone().normalize()),V(1,1,1));append(current.m.copper,new T.CylinderGeometry(.035,.035,d.length(),5),f.basis.clone().multiply(mt));}
 }
}
function generic(f,h,opts={}){
 const {m}=current;if(f.L<4){box(f,m.stone,f.L/2,h/2,-.25,f.L,h,.5);return;}
 const n=Math.max(1,Math.floor(f.L/3.6)),rows=[],cols=[],lo=4.5;
 for(let x=0;x<n;x++)cols.push([(x+.5)*f.L/n,Math.min(1.7,f.L/n*.52)]);
 for(let y=lo;y+2.35<h-1.6;y+=3.8)rows.push([y,2.25]);
 box(f,m.granite,f.L/2,lo/2,-.26,f.L,lo,.52);if(rows.length)openings(f,lo,rows,cols,{top:h,dusk:true});else box(f,m.stone,f.L/2,(lo+h)/2,-.25,f.L,h-lo,.5);
 for(let y of [lo,h-.8])band(f,m.limestone,y,.28,.53);
}
function peaceFront(f){
 const {m}=current,h=41.2;
 archRow(f,[f.L*.20,f.L*.50,f.L*.80],.25,Math.min(3.55,f.L*.2),6.2,8.5);
 band(f,m.limestone,8.42,.42,.8);
 const cols=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)cols.push([f.L*(.105+i*.333+j*.09),Math.min(1.12,f.L*.064)]);
 const rows=Array.from({length:8},(_,i)=>[9.4+i*3.55,2.4]);
 openings(f,8.5,rows,cols,{top:h,wall:m.stone,dusk:true,depth:.51});
 for(let j=1;j<3;j++){const x=f.L*j/3;box(f,m.limestone,x,23.5,.03,.68,29.3,.32);for(let y of [9.4,37.7])box(f,m.limestone,x,y,.08,.91,.32,.5);}
 for(const y of [1.1,7.9,37.8,39.65,41.1])band(f,m.limestone,y,y===41.1?.62:.28,.55);
 // photo-constrained upper volume centered on Bund front; footprint rear extent inferred.
 box(f,m.stone,f.L/2,44.1,-6.8,f.L*.87,5.8,13.2);
 for(let i=0;i<7;i++) {let x=f.L*(.16+i*.113);box(f,m.glass,x,44.3,-.15,.88,2.0,.07);box(f,m.darkMetal,x,44.3,-.10,.09,2.0,.12);}
 box(f,m.limestone,f.L/2,47.55,-6.8,f.L*.92,.66,13.7);
 roofPyramid(f,f.L*.87,13.3,47.9,14.18,m.copper);
}
function customsFront(f){
 const {m}=current,h=40;const n=7,cols=Array.from({length:n},(_,i)=>[(i+.5)*f.L/n,Math.min(1.65,f.L/n*.35)]);
 // Rectangular deep central portico bays, not Peace Hotel's arches.
 const porticoCols=[.32,.50,.68].map(x=>[f.L*x,Math.min(3.9,f.L*.14)]);
 openings(f,.20,[[.20,7.02]],porticoCols,{top:7.7,wall:m.granite,depth:1.04});
 for(let k=0;k<8;k++){const y=.52+k*.84;for(const sign of [-1,1])box(f,m.granite,f.L*(.115+sign*.0)+(sign===1?f.L*.77:0),y,.055,f.L*.23,.66,.42);}
 // The ground-level projecting Doric portico is full 3D with shaft, plinth and simple classical capital.
 for(let i=0;i<4;i++){const x=f.L*(.23+i*.18);column(f,m.limestone,x,4.35,1.08,.72,7.12,.60);box(f,m.granite,x,.43,1.08,1.72,.52,1.72);box(f,m.limestone,x,8.07,1.08,1.7,.58,1.7);}
 box(f,m.limestone,f.L/2,8.72,.8,f.L*.72,.80,2.7);band(f,m.limestone,9.3,.36,.83);
 const rows=[[11.2,2.3],[15.4,2.9],[20.15,3.0],[25,3],[29.8,3.1],[34.55,2.9]];
 openings(f,9.48,rows,cols,{top:h,depth:.518,dusk:true});
 for(let i=0;i<8;i++){const x=i*f.L/7;box(f,m.limestone,x,24.5,.08,.76,28.8,.38);box(f,m.limestone,x,37.9,.20,1.06,.53,.58);}
 // Narrow inset bronze-toned spandrels between the upper vertical window stacks.
 for(const [x,w] of cols)for(let i=1;i<rows.length-1;i++){const y0=rows[i][0]+rows[i][1],y1=rows[i+1][0];box(f,m.darkMetal,x,(y0+y1)/2,-.01,w-.03,y1-y0-.21,.19);}
 for(const y of [10.0,15.0]){box(f,m.limestone,f.L/2,y,.57,f.L*.74,.36,1.15);for(let x=f.L*.15;x<f.L*.86;x+=.43)column(f,m.limestone,x,y+.55,.99,.09,.75,.07);box(f,m.limestone,f.L/2,y+.97,.91,f.L*.74,.16,.28);}

 for(let y of [10.1,14.6,38,39.1,39.85])band(f,m.limestone,y,y===39.85?.67:.31,.8);
 for(let x=.35;x<f.L;x+=.73)box(f,m.limestone,x,39.3,.42,.32,.42,.38);
 // Distinct clock tower as four physical masonry faces and circular clock faces.
 const tw=Math.min(11.4,f.L*.34),td=tw*1.03,tc=f.L/2, center=V(tc,0,-td*.63);
 box(f,m.stone,tc,49.5,center.z,tw,19,td);
 box(f,m.limestone,tc,42.2,center.z,tw+.9,.55,td+.9);box(f,m.limestone,tc,58.8,center.z,tw+.8,.66,td+.8);
 for(let k=0;k<4;k++){
   const yaw=k*Math.PI/2, wall=new T.Matrix4().makeRotationY(yaw);wall.setPosition(center.clone().add(V(0,0,0)));let G=f.basis.clone().multiply(wall);
   const ff={basis:G,L:tw};const off=td*.5+.03;
   for(let col of [-2.7,0,2.7])for(let row of [44,48,52.4]){box(ff,m.glass,col,row,off,1.25,2.1,.07);box(ff,m.darkMetal,col,row,off+.07,.11,2.1,.12);}
   const ring=new T.TorusGeometry(2.75,.15,9,64); ring.translate(0,64.9,off+.19);append(m.darkMetal,ring,G);
   const disc=new T.CircleGeometry(2.70,64);disc.translate(0,64.9,off+.17);append(m.face,disc,G);
   for(let i=0;i<12;i++){const a=i*Math.PI/6;const p=V(Math.sin(a)*2.28,64.9+Math.cos(a)*2.28,off+.205);const tr=new T.Matrix4().compose(p,new T.Quaternion().setFromAxisAngle(V(0,0,1),-a),V(1,1,1)); append(m.clockDark,new T.BoxGeometry(.13,.36,.06),G.clone().multiply(tr));}
   // Dusk presentation 18:30. Analog dial, not a billboard.
   for(const [a,len,w] of [[Math.PI,1.90,.11],[Math.PI*1.0833,1.36,.18]]){const p=V(Math.sin(a)*len/2,64.9+Math.cos(a)*len/2,off+.245);const tr=new T.Matrix4().compose(p,new T.Quaternion().setFromAxisAngle(V(0,0,1),-a),V(1,1,1));append(m.clockDark,new T.BoxGeometry(w,len,.075),G.clone().multiply(tr));}
 }
 box(f,m.stone,tc,65.1,center.z,tw,12.0,td);
 for(const [y,w,d,h] of [[59.3,tw+1,td+1,.75],[71.15,tw+.8,td+.8,.7],[72.7,tw*.8,td*.8,2.4],[75,tw*.57,td*.57,2.3],[77.55,tw*.3,td*.3,2.5]])box(f,m.limestone,tc,y,center.z,w,h,d);
 box(f,m.darkMetal,tc,79.05,center.z,.16,.3,.16);
}
function subface(f,offset,length){return {...f,L:length,basis:f.basis.clone().multiply(new T.Matrix4().makeTranslation(offset,0,0))};}
function decal(f,m,x,y,z,W,H){append(m,new T.PlaneGeometry(W,H),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)));}
function plate(f,m,x,y,w,W,H,dep=.08) {box(f,m,x,y,w,W,H,dep);}
function facadeReliefPanel(f,x,y,bottom,width,height,z=.04){
 const {m}=current;
 box(f,m.peacePanel,x,y,z,width,height,.11);
 // Directly modeled the rectangular recessed decorative panel frame observed in source.
 for(let sign of [-1,1])box(f,m.limestone,x+sign*(width*.47),y,z+.035,.031,height,.09);
 for(let sign of [-1,1])box(f,m.limestone,x,y+sign*(height*.46),z+.035,width,.035,.09);
}
function steppedCornice(f,y,m=current.m.limestone){
 for (const [dy,h,d,z] of [[-.58,.19,.56,.14],[-.35,.24,.68,.19],[0,.24,.87,.25],[.24,.19,.94,.33]])band(f,m,y+dy,h,d,z);
}
function frieze(f,y,h,m=current.m.limestone){
 band(f,m,y,h,.42,.13);
 // repeating geometric plaques, recessed grooves, dentils on actual cornice
 for(let x=.42;x<f.L-.3;x+=.64){box(f,m,x,y,.37,.45,h*.64,.12);box(f,current.m.granite,x,y,.45,.28,h*.4,.043);}
}
function rectReturns(f,depth,base,top,wall,rows,pair=false){
 const ring=[V(0,0,0),V(f.L,0,0),V(f.L,0,-depth),V(0,0,-depth)].map(v=>v.applyMatrix4(f.basis));
 const center=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(.25);
 solid(ring,top-base-.04,current.m.shadow,base,.80);
 for(let i of [1,2,3]){
  const rf=face(ring[i],ring[(i+1)%4],center),n=Math.max(2,Math.floor(rf.L/3.2));
  const cols=Array.from({length:n},(_,j)=>[(j+.5)*rf.L/n,Math.min(1.20,rf.L/n*.45)]);
  openings(rf,base,rows,cols,{top,wall,dusk:true,depth:.48,noTrim:true});
  steppedCornice(rf,top-.12,wall);
 }
 solid(ring,.17,wall,top-.17,.97);
}
function peaceFrontV2(f){
 const {m}=current,h=41.2;
 const cols=[.116,.197,.278,.430,.505,.578,.756,.826,.896].map(v=>[v*f.L,f.L*.057]);
 const rows=[[8.88,2.1],[12.92,2.08],[17.0,2.09],[21.1,2.07],[25.15,2.07],[29.24,2.09],[33.38,2.09],[37.45,2.07]];
 // CC0 photograph rectified on a known plane was measured for apertures; clean
 // repeating stone patch is a separate physically lit material, no baked windows.
 archRow(f,[f.L*.204,f.L*.502,f.L*.802],.14,f.L*.197,6.45,8.48,m.peaceStone);
 decal(f,m.peaceCrest,f.L*.508,6.91,.042,f.L*.203,1.43);
 band(f,m.peaceStone,7.27,.32,.55,.13);frieze(f,7.87,.69,m.peaceStone);steppedCornice(f,8.35,m.peaceStone);
 openings(f,8.48,rows,cols,{top:h,wall:m.peaceStone,dusk:true,depth:.48,noTrim:true});
 for(const [x,w] of cols)for(let i=0;i<rows.length-1;i++){const y=rows[i][0]+rows[i][1],h=rows[i+1][0]-y;facadeReliefPanel(f,x,y+h*.5,y,w*.94,h-.12,-.015);}
 // Deep three-column central frame has real carved body recesses and balcony above the top row.
 for(let x of [f.L*.392,f.L*.635])box(f,m.peaceStone,x,23.21,.06,.22,29.3,.28);
 box(f,m.peaceStone,f.L*.514,35.86,.06,f.L*.268,.32,.29);
 for(let x of [f.L*.39,f.L*.65])box(f,m.limestone,x,38.94,.85,.58,1.05,1.83);
 const bl=subface(f,f.L*.35,f.L*.33);
 box(bl,m.peaceStone,bl.L/2,40.5,.58,bl.L,1.05,2.0);
 for(let x=.23;x<bl.L-.15;x+=.36)box(bl,m.limestone,x,41.02,1.44,.15,.78,.24);
 band(bl,m.limestone,41.45,.17,.31,1.43);
 steppedCornice(f,41.1,m.peaceStone);
 // source shows two upper setbacks and ornamented terrace instead of uniform window cube.
 const main=subface(f,f.L*.045,f.L*.91),base=41.4,baseTop=44.5;
 const upperCols=[.14,.28,.42,.58,.72,.86].map(x=>[x*main.L,main.L*.105]);
 openings(main,base,[[42.0,1.7]],upperCols,{top:baseTop,wall:m.peaceStone,dusk:true,depth:.45,noTrim:true});
 rectReturns(main,12.25,41.4,44.5,m.peaceStone,[[42.0,1.7]]);
 steppedCornice(main,44.5,m.peaceStone);
 const upper=subface(f,f.L*.085,f.L*.83);
 openings(upper,44.85,[[45.35,1.55]],Array.from({length:6},(_,i)=>[(i+.5)*upper.L/6,upper.L*.084]),{top:48.2,wall:m.peaceStone,dusk:true,depth:.46,noTrim:true});
 rectReturns(upper,12.25,44.85,48.2,m.peaceStone,[[45.35,1.55]]);
 frieze(upper,47.87,.78,m.peaceStone);steppedCornice(upper,48.36,m.peaceStone);
 const upper2=subface(f,f.L*.11,f.L*.78);
 openings(upper2,48.63,[[49.13,1.58],[52.06,1.57]],Array.from({length:6},(_,i)=>[(i+.5)*upper2.L/6,upper2.L*.095]),{top:54.76,wall:m.peaceStone,dusk:true,depth:.46,noTrim:true});
 rectReturns(upper2,12.25,48.63,54.76,m.peaceStone,[[49.13,1.58],[52.06,1.57]]);
 frieze(upper2,54.32,.90,m.peaceStone);steppedCornice(upper2,54.92,m.peaceStone);
 roofPyramid(f,f.L*.78,13.1,55.0,18.05,m.copper);
 const lanternBase=73.05;
 box(f,m.peaceStone,f.L*.5,lanternBase+.60,-6.65,2.38,1.2,2.38);
 box(f,m.darkMetal,f.L*.5,lanternBase+1.48,-6.65,1.7,.64,1.7);
 for(const sign of [-1,1])for(const x of [-.9,.9])box(f,m.limestone,f.L*.5+x,lanternBase+1.40,-6.65+sign*.9,.21,1.4,.21);
 box(f,m.copper,f.L*.5,lanternBase+2.25,-6.65,2.05,.30,2.05);
 column(f,m.darkMetal,f.L*.5,lanternBase+3.0,-6.65,.043,1.7);
}
function peaceWingV2(f,h){
 const {m}=current;if(f.L<4){box(f,m.peaceStone,f.L/2,h/2,-.25,f.L,h,.5);return;}
 const n=Math.max(1,Math.floor(f.L/5.3)),cols=[];
 for(let i=0;i<n;i++)for(let q of [-1,1])cols.push([(i+.5)*f.L/n+q*Math.min(0.82,f.L/n*.16),Math.min(1.15,f.L/n*.25)]);
 const rows=Array.from({length:8},(_,i)=>[8.88+i*4.08,2.08]);
 const archN=Math.max(1,Math.floor(f.L/5.1));if(f.L>7)archRow(f,Array.from({length:archN},(_,i)=>(i+.5)*f.L/archN),.2,Math.min(3.1,f.L/archN*.7),6.2,8.3,m.peaceStone);else box(f,m.peaceStone,f.L/2,4.15,-.28,f.L,8.3,.56);
 frieze(f,7.9,.63,m.peaceStone);
 openings(f,8.3,rows,cols,{top:h,wall:m.peaceStone,dusk:true,depth:.5,noTrim:true});
 for(const [x,w] of cols)for(let i=0;i<rows.length-1;i++){const y=rows[i][0]+rows[i][1],hh=rows[i+1][0]-y;facadeReliefPanel(f,x,y+hh/2,y,w*.92,hh-.11,-.04);}
 steppedCornice(f,h-.25,m.peaceStone);
}
function bankFrontV2(f){
 const {m}=current,L=f.L,h=66.3;
 const mid=subface(f,L*.15,L*.70),w=mid.L;
 const wingL=subface(f,0,L*.15),wingR=subface(f,L*.85,L*.15);
 const core=[.15,.36,.50,.64,.85].map(x=>[x*w,.052*L]);
 const rows=Array.from({length:13},(_,i)=>[12.0+i*3.86,2.0]);
 // Tall central art-deco stone block and separate recessed bronze window stacks.
 // The central bronze spandrels occupy genuinely continuous channels; fill masonry
 // only between the 3 slots, not crossing their faces. Outer two narrow axes remain individual apertures.
 const wall=m.bankStone,dep=.74;
 let lastY=10.6;
 function horizontal(y0,y1,slots){
  let x0=0;
  for(const [x,w0] of slots){const start=x-w0/2;box(mid,wall,(x0+start)/2,(y0+y1)/2,-dep/2,start-x0,y1-y0,dep);x0=x+w0/2;}
  box(mid,wall,(x0+w)/2,(y0+y1)/2,-dep/2,w-x0,y1-y0,dep);
 }
 for(let i=0;i<rows.length;i++){
  const [y,hh]=rows[i],continuous=i>=1&&i<=11?core.slice(1,4):[];
  horizontal(lastY,y,continuous);
  horizontal(y,y+hh,core);
  for(let j=0;j<core.length;j++){const [x,ww]=core[j];pane(mid,x,y,ww,hh,(i+j*2)%7===0?m.glassWarm:m.glass,dep,true);}
  lastY=y+hh;
 }
 horizontal(lastY,h,[]);
 for(let i=0;i<rows.length-1;i++)for(let j of [1,2,3]){
  if(i>=11)continue;
  const y=rows[i][0]+rows[i][1],hh=rows[i+1][0]-y;box(mid,m.bankBronze,core[j][0],y+hh/2,-.53,core[j][1]*.98,hh-.05,.09);
  for(let k=0;k<6;k++)box(mid,m.darkMetal,core[j][0]+(k-2.5)*core[j][1]*.13,y+hh/2,-.462,.022,hh-.09,.04);
 }
 // outer pierced panels on either side of central 5 bays, illuminated in independent night photo
 const vents=[.065,.935].map(x=>x*w);
 for(let x of vents)for(let i=0;i<13;i++){
  const y=12.8+i*3.86;box(mid,m.ventDark,x,y,.015,.76,1.58,.075);
  for(let q of [-1,1]){box(mid,m.bankStone,x+q*.27,y,.08,.17,1.54,.12);box(mid,m.bankStone,x+q*.10,y+q*.35,.10,.10,.72,.15);}
  for(let q of [-1,1])box(mid,m.bankStone,x,y+q*.68,.1,.76,.14,.12);
 }
 for(let x of [w*.105,w*.895])box(mid,m.bankStone,x,37.5,.055,.20,52.4,.27);
 // shoulders and wall recesses are physically different height from central tower.
 for(const wf of [wingL,wingR]){
  const wr=Array.from({length:11},(_,i)=>[4.9+i*3.75,1.85]);
  box(wf,m.bankStone,wf.L/2,2.45,-.4,wf.L,4.9,.8);
  openings(wf,4.9,wr,[[wf.L/2,wf.L*.45]],{top:49.0,wall:m.bankStone,dusk:true,depth:.65,noTrim:true});
  steppedCornice(wf,48.6,m.bankStone);
 }
 // Deep monumental rectangular portico, two projecting wings with stone piers and steps.
 const center=subface(f,L*.16,L*.68),c=center.L;
 openings(center,.28,[[.28,7.7]],[[c*.36,c*.24],[c*.64,c*.24]],{top:10.85,wall:m.bankStone,dusk:true,depth:1.04,noTrim:true});
 for(let x of [c*.18,c*.50,c*.82])box(center,m.bankStone,x,4.55,.61,.90,8.5,1.42);
 for(let side of [-1,1]){let x=c*.5+side*c*.40;box(center,m.bankStone,x,4.6,.68,c*.16,8.7,1.74);box(center,m.ventDark,x,6.32,1.61,.62,1.85,.09);for(let z=-2;z<=2;z++)box(center,m.limestone,x+z*.10,6.32,1.66,.047,1.66,.09);}
 box(center,m.bankStone,c/2,9.25,1.0,c,.76,2.1);box(center,m.bankStone,c/2,10.8,.80,c+.20,1.12,1.8);
 for(let i=0;i<5;i++)box(center,m.granite,c/2,.095+i*.16,2.33-i*.32,c*.75,.19,.48);
 decal(mid,m.bankSign,w/2,61.05,.072,L*.305,1.73);
 frieze(mid,62.35,.65,m.bankStone);steppedCornice(mid,65.6,m.bankStone);
 // Chinese architectural roof edge, slight upturn at each end.
 band(mid,m.bankStone,66.18,.40,1.02,.37);
 for(let x=.25;x<w-.2;x+=.48){box(mid,m.bankStone,x,65.72,.59,.22,.35,.47);box(mid,m.darkMetal,x,65.94,.76,.14,.12,.23);}
 const crownW=w+.6;box(mid,m.copper,w/2,66.62,-.48,crownW,.24,1.95);
 for(let s of [-1,1]){for(let i=0;i<4;i++){const x=w/2+s*(w*.39+i*.37);box(mid,m.copper,x,66.69+i*.09,-.48,.46,.17,1.97);}}
}
function palaceCupola(){
 const {m}=current,center=worldEN(-82.6,-118.5),rad=2.65;
 const ring=Array.from({length:8},(_,i)=>center.clone().add(V(rad*Math.sin(i*Math.PI/4),0,rad*Math.cos(i*Math.PI/4))));
 solid(ring,.6,m.terracotta,28.7,.98);solid(ring,3.8,m.shadow,29.3,.80);
 for(let i=0;i<8;i++){const f=face(ring[i],ring[(i+1)%8],center);
  openings(f,29.3,[[30.0,1.92]],[[f.L/2,f.L*.59]],{top:33.0,wall:m.bankStone,dusk:false,depth:.38,noTrim:true});
  steppedCornice(f,32.85,m.bankStone);
 }
 append(m.copper,new T.CylinderGeometry(rad*.75,rad*1.08,.38,8),new T.Matrix4().makeTranslation(center.x,33.13,center.z));
 append(m.copper,new T.CylinderGeometry(.21,rad*.75,1.27,8),new T.Matrix4().makeTranslation(center.x,33.92,center.z));
}
function palaceFrontV2(f,h){
 const {m}=current,L=f.L;if(L<3){
  box(f,m.bankStone,L/2,2.63,-.36,L,5.25,.72);
  if(L>1.04)openings(f,5.25,[[6.2,2.65],[10.78,2.65],[15.36,2.65],[19.95,2.65],[24.53,2.65]],[[L/2,Math.min(L*.58,.93)]],{top:h,wall:m.creamBrick,dusk:true,depth:.50,noTrim:true});
  else box(f,m.creamBrick,L/2,(h+5.25)/2,-.36,L,h-5.25,.72);
  for(let y of [5.4,10.0,14.6,19.1,23.6,28.2])band(f,m.terracotta,y,.34,.50,.12);return;}
 const n=Math.max(1,Math.floor(L/4.5)),cols=Array.from({length:n},(_,i)=>[(i+.5)*L/n,Math.min(1.65,L/n*.53)]);
 const rows=[[6.2,2.65],[10.78,2.65],[15.36,2.65],[19.95,2.65],[24.53,2.65]];
 const xs=cols.map(c=>c[0]),archW=Math.min(2.1,L/n*.65);
 archRow(f,xs,.20,archW,4.1,5.25,m.bankStone);
 steppedCornice(f,5.25,m.terracotta);
 openings(f,5.25,rows,cols,{top:h,wall:m.creamBrick,dusk:true,depth:.5,noTrim:true});
 for(const [x,w] of cols)for(let i=0;i<rows.length;i++){
  const [y,hh]=rows[i];for(let q of [-1,1])box(f,m.terracotta,x+q*(w/2+.11),y+hh/2,.07,.29,hh+.14,.37);
  box(f,m.terracotta,x,y-.10,.10,w+.37,.19,.48);box(f,m.terracotta,x,y+hh+.1,.07,w+.40,.23,.39);
  // alternating segmental and triangular pediments read from the source rather than identical cubes
  if(i===2||i===3){for(let q of [-1,1]){let ang=q*Math.atan(.52/(w/2+.22));const g=new T.BoxGeometry(w*.63,.17,.36);append(m.terracotta,g,f.basis.clone().multiply(new T.Matrix4().compose(V(x+q*w*.30,y+hh+.34,.12),new T.Quaternion().setFromAxisAngle(V(0,0,1),-ang),V(1,1,1))));}}
 }
 for(let i=0;i<=n;i++){const x=i*L/n;box(f,m.terracotta,x,17.1,.07,.53,22.9,.43);for(let y of [6.1,18.55,28.04])box(f,m.terracotta,x,y,.18,.81,.65,.64);}
 for(let y of [5.25,9.75,14.33,18.91,23.49,28.10])steppedCornice(f,y,m.terracotta);
 for(let x=.27;x<L;x+=.37)box(f,m.terracotta,x,h-.40,.44,.20,.25,.30);
}

function flute(f,m,x,base,z,r,h,style='doric'){
 // Real tapered shaft with twenty circumferential channels (not painted stripes).
 const geo=new T.CylinderGeometry(r*.83,r,h,120,14,false),pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),pz=pos.getZ(i),rad=Math.hypot(px,pz);
  if(rad<r*.62)continue;
  const a=Math.atan2(pz,px),groove=.018+.035*Math.pow(.5+.5*Math.cos(a*20),2);
  pos.setX(i,px*(1-groove));pos.setZ(i,pz*(1-groove));
 }
 geo.computeVertexNormals();append(m,geo,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,base+h/2,z)));
 for(const [yy,rr,hh] of [[base+.08,r*1.14,.16],[base+.25,r*1.04,.2],[base+h-.18,r*.9,.27],[base+h+.08,r*1.15,.22]])column(f,m,x,yy,z,rr,hh,rr);
 box(f,m,x,base+h+.32,z,r*2.35,.35,r*2.35);
 if(style==='corinthian'){
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,px=x+Math.sin(a)*r*.86,pz=z+Math.cos(a)*r*.86;
   const tr=new T.Matrix4().compose(V(px,base+h-.02,pz),new T.Quaternion().setFromAxisAngle(V(0,1,0),a),V(1,1,1));
   append(m,new T.SphereGeometry(r*.23,7,5).scale(.9,1.9,.65),f.basis.clone().multiply(tr));
  }
 }
}
function rusticatedWall(f,wall,depth,base,top,holes=[]){
 // Horizontal projected rustication courses; actual opening widths are excluded.
 const h=.63;
 for(let j=0; base+j*h<top;j++){
  const y0=base+j*h,y1=Math.min(top,y0+h-.045);let prev=0;
  const active=holes.filter(k=>y0<k[2]&&y1>k[3]).sort((a,b)=>a[0]-b[0]);
  for(let [x,w] of active){let l=x-w/2;box(f,wall,(prev+l)/2,(y0+y1)/2,-depth/2,l-prev,y1-y0,depth);prev=x+w/2;}
  box(f,wall,(prev+f.L)/2,(y0+y1)/2,-depth/2,f.L-prev,y1-y0,depth);
 }
}
function customSlots(f,wall,bronze,base,top,cols,rows,contin=true,depth=.68){
 let last=base;
 function segment(y0,y1,slots){
  let x0=0;
  for(let [x,w] of slots){const l=x-w/2;box(f,wall,(x0+l)/2,(y0+y1)/2,-depth/2,l-x0,y1-y0,depth);x0=x+w/2;}
  box(f,wall,(x0+f.L)/2,(y0+y1)/2,-depth/2,f.L-x0,y1-y0,depth);
 }
 for(let i=0;i<rows.length;i++){
  const [y,h]=rows[i];const gap=y-last;
  if(i>0&&contin){
   segment(last,y,cols);
   for(const [x,w] of cols){box(f,bronze,x,last+gap*.5,-depth+.10,w,gap-.04,.16);
    for(let s of [-1,1])box(f,current.m.darkMetal,x,last+gap*.5+s*gap*.30,-depth+.21,w,.049,.12);
   }
  }else segment(last,y,[]);
  segment(y,y+h,cols);
  for(let j=0;j<cols.length;j++){let [x,w]=cols[j];pane(f,x,y,w,h,(i+j*3)%9===0?current.m.glassWarm:current.m.glass,depth,true);
   for(let q=-2;q<=2;q++)box(f,current.m.darkMetal,x+q*w*.145,y+h*.5,-depth+.14,.042,h,.063);
  }
  last=y+h;
 }
 segment(last,top,[]);
}
function ornateCornice(f,y,m=current.m.customsStone){
 steppedCornice(f,y,m);
 for(let x=.35;x<f.L-.15;x+=.62){box(f,m,x,y-.26,.41,.26,.33,.32);box(f,current.m.darkMetal,x,y-.43,.26,.13,.11,.14);}
}
function clockDisc(f,x,y,z,r){
 const {m}=current;
 const rim=new T.TorusGeometry(r+.055,.105,10,72);rim.translate(x,y,z);append(m.darkMetal,rim,f.basis);
 const disk=new T.CircleGeometry(r,80);disk.translate(x,y,z-.02);append(m.clockFaceV3,disk,f.basis);
 // Separate three inner radial circles and minute marks in relief; Roman numerals
 // on the source-inspired dial canvas remain localized to the physical dial.
 for(const rad of [r*.82,r*.58,r*.22]){const rr=new T.TorusGeometry(rad,.025,5,64);rr.translate(x,y,z+.03);append(m.darkMetal,rr,f.basis);}
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const d=V(Math.sin(a),Math.cos(a),0),mid=V(x,y,z+.045).addScaledVector(d,r*.46);append(m.darkMetal,new T.BoxGeometry(.036,r*.60,.034),f.basis.clone().multiply(new T.Matrix4().compose(mid,new T.Quaternion().setFromAxisAngle(V(0,0,1),-a),V(1,1,1))));}
 for(const [angle,len,w] of [[Math.PI,r*.80,.101],[Math.PI*1.0833,r*.56,.16]]){
  const mid=V(x+Math.sin(angle)*len/2,y+Math.cos(angle)*len/2,z+.10);
  append(m.clockDark,new T.BoxGeometry(w,len,.075),f.basis.clone().multiply(new T.Matrix4().compose(mid,new T.Quaternion().setFromAxisAngle(V(0,0,1),-angle),V(1,1,1))));
 }
}
function flagCloth(f,x,y,z,width=2.1,height=1.4){
 const {m}=current,g=new T.PlaneGeometry(width,height,18,8),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)+width/2,v=p.getY(i);p.setZ(i,.16*Math.sin(u*4.6+v*1.7)*(u/width));p.setY(i,v-.09*u/width);}
 g.computeVertexNormals();append(m.flagRed,g,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x+width/2,y-height/2,z)));
}
function towerFaces(f,center,width,depth,base,top,opts={}){
 const {m}=current;const ring=[V(center.x-width/2,0,center.z-depth/2),V(center.x+width/2,0,center.z-depth/2),V(center.x+width/2,0,center.z+depth/2),V(center.x-width/2,0,center.z+depth/2)].map(v=>v.applyMatrix4(f.basis));
 const C=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(.25);
 solid(ring,top-base-.02,m.shadow,base,.80);
 for(let i=0;i<4;i++){const ff=face(ring[i],ring[(i+1)%4],C);
  if(opts.clocks){box(ff,m.customsStone,ff.L/2,(base+top)/2,-.37,ff.L,top-base,.74);clockDisc(ff,ff.L/2,(base+top)/2,.095,2.7);}
  else if(opts.slots){const n=opts.slots;openings(ff,base,[[base+(top-base)*.25,(top-base)*.48]],Array.from({length:n},(_,j)=>[(j+.5)*ff.L/n,ff.L/n*.36]),{top,wall:opts.material||m.customsStone,dusk:false,depth:.48,noTrim:true});}
  else box(ff,opts.material||m.customsStone,ff.L/2,(base+top)/2,-.35,ff.L,top-base,.70);
  ornateCornice(ff,top-.12,opts.material||m.customsStone);
 }
 solid(ring,.17,m.customsStone,top-.17,.98);
}
function customsPavilion(f,x,z,base){
 const {m}=current;const size=6.9;
 const ring=[[-1,-1],[.65,-1],[1,-.65],[1,.65],[.65,1],[-.65,1],[-1,.65],[-1,-.65]].map(([u,v])=>V(x+u*size/2,0,z+v*size/2).applyMatrix4(f.basis));
 const C=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length);
 solid(ring,5.1,m.shadow,base,.8);
 for(let i=0;i<ring.length;i++){const ff=face(ring[i],ring[(i+1)%ring.length],C);
  if(ff.L>2.3){archRow(ff,[ff.L/2],base+.9,Math.min(1.7,ff.L*.55),2.5,base+4.4,m.customsStone);box(ff,m.customsStone,ff.L/2,base+.43,-.35,ff.L,.87,.7);box(ff,m.customsStone,ff.L/2,base+4.64,-.35,ff.L,.5,.7);}
  else box(ff,m.customsStone,ff.L/2,base+2.55,-.35,ff.L,5.1,.7);
  ornateCornice(ff,base+5.0,m.customsStone);
 }
 solid(ring,.23,m.roof,base+5.05,1);
}
function customsFrontV3(f){
 const {m}=current,L=f.L,h=36.55,wall=m.customsStone;
 const main=subface(f,L*.15,L*.70),w=main.L;
 // 4 physical fluted columns across the genuinely open deep portico.
 openings(main,.10,[[.10,7.8]],Array.from({length:3},(_,i)=>[(i+.5)*w/3,w*.26]),{top:8.15,wall,dusk:false,depth:2.0,noTrim:true});
 for(let i=0;i<4;i++){let x=.11*w+i*.26*w;flute(main,wall,x,.37,.70,.57,7.39,'doric');box(main,wall,x,.20,.70,1.44,.32,1.44);}
 for(let j=0;j<3;j++){
  const x=(j+.5)*w/3,gw=w*.245;
  box(main,m.interiorWarm,x,3.8,-1.92,gw,7.3,.07);
  for(let k=0;k<15;k++)box(main,m.darkMetal,x-gw/2+k*gw/14,1.87,-1.10,.055,3.65,.09);
  for(let yy of [.17,1.40,2.50,3.70])box(main,m.darkMetal,x,yy,-1.09,gw,.10,.12);
  for(let s of [-1,1])box(main,m.darkMetal,x+s*gw*.48,3.7,-1.12,.13,7.28,.15);
  box(main,m.darkMetal,x,7.38,-1.11,gw,.17,.16);
 }
 box(main,wall,w/2,8.52,.40,w+.4,1.02,2.4);steppedCornice(main,9.12,wall);
 for(const wf of [subface(f,0,L*.15),subface(f,L*.85,L*.15)]){
  rusticatedWall(wf,wall,.65,0,9.25,[[wf.L*.52,Math.min(1.1,wf.L*.36),6.8,2.2]]);
  pane(wf,wf.L*.52,2.2,Math.min(1.1,wf.L*.36),4.6,m.glass,.52,true);
 }
 const cols=[.074,.243,.352,.462,.572,.681,.872].map(t=>[L*t,L*.052]);
 openings(f,9.25,[[10.1,3.35]],cols,{top:14.3,wall,dusk:true,depth:.52,noTrim:true});
 const balcony=subface(f,L*.13,L*.68);box(balcony,wall,balcony.L/2,14.18,.34,balcony.L,.50,1.05);
 for(let x=.25;x<balcony.L;x+=.54){box(balcony,m.customsFrieze,x,14.70,.72,.44,.62,.18);box(balcony,wall,x,14.95,.77,.24,.31,.26);}
 box(balcony,wall,balcony.L/2,15.10,.66,balcony.L,.21,.56);
 customSlots(f,wall,m.customsBronze,14.34,34.8,cols,[[15.6,2.55],[20.1,2.55],[24.6,2.55],[29.1,2.55]],true,.57);
 for(const [x,wc] of cols){
  for(const s of [-1,1])box(f,wall,x+s*(wc*.5+.09),24.38,.035,.15,18.55,.29);
  box(f,wall,x,32.13,.05,wc+.42,.21,.27);
 }
 // Upper carved frieze with its own localized real material, physical dentil projection.
 for(let x=.32;x<L-.2;x+=.64){box(f,m.customsFrieze,x,34.86,.14,.59,1.05,.34);box(f,wall,x,35.42,.51,.27,.39,.45);}
 ornateCornice(f,36.40,wall);
 // Prior measured tower axis, plinth and clock dimensions; hidden returns modeled.
 const c=worldEN(-58.859214180161025,114.73713118500305).applyMatrix4(f.basis.clone().invert());
 customsPavilion(f,L*.105,-5.3,36.55);customsPavilion(f,L*.89,-5.3,36.55);
 towerFaces(f,c,14.75,9.6,36.55,41.937,{});
 const pierL=worldEN(-51.46994040970822,119.71749964004165).applyMatrix4(f.basis.clone().invert());
 const pierR=worldEN(-53.54780570792101,106.99900853957617).applyMatrix4(f.basis.clone().invert());
 for(const q of [pierL,pierR]){
  box(f,wall,q.x,39.73,q.z,2.24,6.389,2.23);box(f,wall,q.x,42.92,q.z,2.41,.30,2.41);
 }
 towerFaces(f,c,8.934,6.312,41.937,52.21,{slots:3});
 towerFaces(f,c,7.259,8.186,52.21,59.605,{clocks:true});
 towerFaces(f,c,6.4,6.4,59.605,62.45,{slots:2});
 towerFaces(f,c,4.7,4.7,62.45,66.1,{slots:3,material:m.lantern});
 box(f,m.lantern,c.x,66.38,c.z,4.86,.57,4.86);
 const poleH=10.3461513885,base=68.8021098087;
 box(f,wall,c.x,67.49,c.z,2.1,2.2,2.1);
 column(f,m.darkMetal,c.x,base+poleH*.5,c.z,.075,poleH);flagCloth(f,c.x,base+poleH-.08,c.z);
}
function customsSideV3(f,h){
 const {m}=current,L=f.L,wall=m.customsStone;
 if(L<3){box(f,wall,L/2,h/2,-.37,L,h,.74);ornateCornice(f,h-.10,wall);return;}
 const n=Math.max(1,Math.floor(L/4.2)),cols=Array.from({length:n},(_,i)=>[(i+.5)*L/n,Math.min(1.45,L/n*.42)]);
 openings(f,.20,[[1.8,4.0]],cols,{top:9.25,wall,dusk:false,depth:.52,noTrim:true});
 for(let y=.30;y<8.9;y+=.60){if(y>1.5&&y<6.2)continue;band(f,wall,y,.55,.44,.02);}
 openings(f,9.25,[[10.1,3.35]],cols,{top:14.3,wall,dusk:true,depth:.52,noTrim:true});
 customSlots(f,wall,m.customsBronze,14.34,34.8,cols,[[15.6,2.55],[20.1,2.55],[24.6,2.55],[29.1,2.55]],true,.57);
 ornateCornice(f,36.40,wall);
}
function commSideV3(f,h){
 const {m}=current,L=f.L,wall=m.commWall;
 if(L<=2.4){box(f,wall,L/2,h/2,-.31,L,h,.62);return;}
 const n=Math.max(1,Math.floor(L/3.5)),cols=Array.from({length:n},(_,i)=>[(i+.5)*L/n,Math.min(1.40,L/n*.49)]);
 openings(f,0,[[1.45,3.3],[7.65,2.2],[11.52,2.20],[15.4,2.25],[19.25,2.2]],cols,{top:h,wall,dusk:true,depth:.46,noTrim:true});
 for(let i=1;i<n;i++)box(f,wall,i*L/n,h/2,.055,.35,h,.28);
 box(f,m.blackGranite,L*.5,.34,.06,L,.68,.48);steppedCornice(f,h-.12,wall);
}
function hsbcWing(f,h){
 const {m}=current,L=f.L,wall=m.hsbcStone;
 const n=Math.max(2,Math.round(L/4.15)),cols=Array.from({length:n},(_,i)=>[(i+.5)*L/n,Math.min(1.43,L/n*.43)]);
 openings(f,.20,[[1.0,2.3],[5.2,1.55]],cols,{top:8.36,wall,dusk:true,depth:.52,noTrim:true});
 steppedCornice(f,8.36,wall);
 openings(f,8.36,[[9.55,3.45],[14.12,2.74],[18.35,2.72]],cols,{top:23.1,wall,dusk:true,depth:.48});
 for(const [x,w] of cols){box(f,wall,x,9.15,.12,w+.35,.36,.48);box(f,wall,x,13.4,.15,w+.54,.25,.58);}
 for(let j=0;j<=n;j+=Math.max(1,n-1)){const x=j*L/n;
  for(let y=8.6;y<22.9;y+=.60)box(f,wall,x,y,.11,.88,.55,.44);
 }
 ornateCornice(f,23.2,wall);
 openings(f,23.35,[[24.35,2.25]],cols,{top:h,wall,dusk:true,depth:.48,noTrim:true});
 for(let x=.42;x<L;x+=1.02)box(f,wall,x,h-.39,.12,.48,.54,.30);
 steppedCornice(f,h-.10,wall);
}
function hsbcDome(f){
 const {m}=current,wall=m.hsbcStone;
 // Exact prior measured EN drum and roof-center anchors; source supported radii and y levels.
 const center=worldEN(-55.243534518387385,184.2447498278006),rad=9.69599;
 const ring=Array.from({length:8},(_,i)=>center.clone().add(V(rad*Math.sin(i*Math.PI/4+Math.PI/8),0,rad*Math.cos(i*Math.PI/4+Math.PI/8))));
 solid(ring,9.0,m.shadow,29.3,.79);
 for(let i=0;i<8;i++){
  const ff=face(ring[i],ring[(i+1)%8],center);
  openings(ff,29.32,[[30.0,2.94],[34.72,2.35]],[[ff.L*.30,ff.L*.135],[ff.L*.50,ff.L*.135],[ff.L*.70,ff.L*.135]],{top:38.35,wall,dusk:false,depth:.52,noTrim:true});
  for(let x of [.09,.91])flute(ff,wall,ff.L*x,29.62,.16,.34,3.50,'corinthian');
  box(ff,wall,ff.L/2,33.66,.35,ff.L,1.02,.92);
  for(let x=.32;x<ff.L-.2;x+=.33)column(ff,wall,x,34.17,.77,.070,.73,.055);
  band(ff,wall,34.62,.17,.42,.78);ornateCornice(ff,38.16,wall);
 }
 solid(ring,.23,wall,38.22,.99);
 // The measured canopy ring and dome cap height are distinct from the drawn body.
 const domeCenter=worldEN(-54.84386468494707,184.42984416954567);
 const maxA=Math.acos(2.46/8.95);const prof=Array.from({length:25},(_,i)=>{const a=i/24*maxA;return new T.Vector2(8.95*Math.cos(a),6.7027863*Math.sin(a)/Math.sin(maxA));});
 const g=new T.LatheGeometry(prof,80);g.translate(domeCenter.x,38.35,domeCenter.z);append(wall,g,new T.Matrix4());
 const ringGeo=new T.CylinderGeometry(3.2529,3.2529,.39,64);ringGeo.translate(domeCenter.x,46.72,domeCenter.z);append(wall,ringGeo,new T.Matrix4());
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const g=new T.CylinderGeometry(.13,.16,1.38,12);g.translate(domeCenter.x+Math.cos(a)*2.65,46.0,domeCenter.z+Math.sin(a)*2.65);append(wall,g,new T.Matrix4());}
 const base=new T.CylinderGeometry(1.35,1.75,2.83036,8);base.translate(domeCenter.x,49.1388,domeCenter.z);append(wall,base,new T.Matrix4());
 const pole=new T.CylinderGeometry(.055,.105,4.75,10);pole.translate(domeCenter.x,52.93,domeCenter.z);append(m.darkMetal,pole,new T.Matrix4());
 // Red five-pointed star as observed in the source; physical plate with modest thickness.
 const star=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,r=i%2===0?.61:.24;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?star.lineTo(x,y):star.moveTo(x,y);}star.closePath();
 const sg=new T.ExtrudeGeometry(star,{depth:.07,bevelEnabled:false});append(m.starRed,sg,new T.Matrix4().compose(V(domeCenter.x,55.3059,domeCenter.z),new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI/2),V(1,1,1)));
}
function hsbcFrontV3(f){
 const {m}=current,L=f.L,wall=m.hsbcStone,h=29.3,c=worldEN(-55.243534518387385,184.2447498278006).applyMatrix4(f.basis.clone().invert()).x;
 const half=10.1,lo=Math.max(6,c-half),hi=Math.min(L-6,c+half),mid=subface(f,lo,hi-lo),w=mid.L;
 hsbcWing(subface(f,0,lo),h);hsbcWing(subface(f,hi,L-hi),h);
 archRow(mid,[w*.18,w*.50,w*.82],.15,Math.min(3.0,w*.26),6.40,8.35,wall);
 steppedCornice(mid,8.36,wall);
 const rface={...mid,basis:mid.basis.clone().multiply(new T.Matrix4().makeTranslation(0,0,-2.4))};
 openings(rface,8.36,[[9.55,3.45],[14.12,2.74],[18.35,2.72]],[[w*.18,w*.135],[w*.50,w*.135],[w*.82,w*.135]],{top:23.1,wall:m.hsbcRecess,dusk:true,depth:.48});
 // Darker baked diffuse attenuation on the observed sheltered wall plus true
 // 2.4-metre side returns; preserve the pale physical fluted shafts and bright lintel.
 for(let x of [.29,w-.29])box(mid,wall,x,15.75,-1.2,.60,14.75,2.40);
 box(mid,m.hsbcRecess,w/2,22.64,-1.33,w-.62,.14,2.36);
 for(let i=0;i<4;i++){const x=w*(.04+i*.3067);flute(mid,wall,x,8.55,.20,.72,13.98,'corinthian');box(mid,wall,x,8.47,.20,1.72,.20,1.72);}
 box(mid,wall,w/2,22.94,-.77,w+.8,.78,3.75);ornateCornice(mid,23.2,wall);
 openings(mid,23.35,[[24.35,2.25]],[[w*.18,w*.135],[w*.50,w*.135],[w*.82,w*.135]],{top:h,wall,dusk:false,depth:.48,noTrim:true});
 steppedCornice(mid,h-.10,wall);hsbcDome(f);
}
function communicationsV3(f,h){
 const {m}=current,L=f.L,wall=m.commWall;
 const cols=[.075,.18,.27,.43,.57,.73,.82,.925].map(t=>[L*t,L*.069]);
 const sideCols=cols.filter(([x])=>x<L*.37||x>L*.63);
 openings(f,0,[[1.4,4.3]],sideCols,{top:6.7,wall,dusk:false,depth:.57,noTrim:true});
 box(f,m.blackGranite,L*.5,3.62,.09,L*.35,7.22,.46);
 box(f,m.glassDark,L*.5,4.58,.36,L*.218,3.9,.06);
 for(let i=0;i<7;i++)box(f,m.gold,L*(.407+i*.031),4.58,.42,.09,3.85,.075);
 box(f,m.darkMetal,L*.5,1.46,.36,L*.21,2.7,.09);
 for(let q of [-1,1])box(f,m.blackGranite,L*.5+q*L*.14,3.67,.39,L*.037,7.18,.48);
 openings(f,6.7,[[7.65,2.2],[11.52,2.20],[15.4,2.25],[19.25,2.2]],cols,{top:h,wall,dusk:true,depth:.46,noTrim:true});
 for(let x of [.03,.135,.32,.50,.68,.865,.965]){
  box(f,wall,L*x,14.1,.08,L*.026,16.9,.37);
  for(let s of [-1,1])box(f,wall,L*x+s*.17,14.1,.25,.10,16.9,.16);
 }
 const tower=subface(f,L*.35,L*.30);
 openings(tower,h,[[23.3,2.02],[26.0,1.85]],[[tower.L*.35,tower.L*.061],[tower.L*.65,tower.L*.061]],{top:28.30,wall,dusk:false,depth:.36,noTrim:true});
 rectReturns(tower,4.0,h,28.30,wall,[[24.2,1.2]]);
 box(tower,wall,tower.L*.50,28.82,-.82,tower.L*.62,1.18,2.5);
 box(tower,wall,tower.L*.5,29.54,-.48,.65,.44,1.42);
 for(let x of [L*.075,L*.925]){box(f,wall,x,h+.68,-.52,L*.14,1.36,2.2);box(f,wall,x,h+1.66,-.63,L*.045,1.34,1.17);}
 for(let i=0;i<4;i++)column(f,m.darkMetal,L*.5,28.30-i*.33,.30,.23,.22,.23);
 box(f,m.blackGranite,L*.5,.34,.06,L,.68,.48);
}
function russoV3(f,h){
 const {m}=current,L=f.L,wall=m.russoCream,trim=m.hsbcStone;
 const xs=[.115,.31,.5,.69,.885].map(t=>L*t);
 archRow(f,xs,.14,Math.min(2.4,L*.12),3.0,4.25,trim);
 // three central arched 2nd floor panes and two side arched/pediment windows.
 archRow(f,xs,4.45,Math.min(2.5,L*.12),4.35,10.15,wall);
 const cols=xs.map((x,i)=>[x,L*(i===0||i===4?.090:.137)]);
 openings(f,10.15,[[10.52,3.7]],cols,{top:h-.9,wall,dusk:true,depth:.47,noTrim:false});
 for(let x of [L*.405,L*.595])flute(f,trim,x,4.50,.38,.50,9.4,'corinthian');
 for(let x of [L*.22,L*.78]){box(f,trim,x,9.05,.14,.52,9.2,.43);box(f,trim,x,14.03,.22,.84,.60,.68);}
 ornateCornice(f,h-.50,trim);
 for(let x of [L*.115,L*.885]){
  for(let s of [-1,1]){
   const tr=new T.Matrix4().compose(V(x+s*1.04,9.0,.22),new T.Quaternion().setFromAxisAngle(V(0,0,1),-s*.35),V(1,1,1));append(trim,new T.BoxGeometry(2.17,.24,.44),f.basis.clone().multiply(tr));
  }
 }
 for(let x of [L*.14,L*.5,L*.86])box(f,trim,x,h+.32,-.28,L*.13,.75,.66);
}
function publicServiceV3(f,h){
 const {m}=current,L=f.L,wall=m.hsbcStone,n=Math.max(3,Math.floor(L/2.5)),d=.6;
 box(f,m.glassDark,L/2,h*.46,-d,L-.9,h*.88,.06);
 for(let i=0;i<=n;i++)box(f,m.darkMetal,i*L/n,h*.46,-d+.07,.11,h*.88,.14);
 for(let y=1.6;y<h;y+=2.8)box(f,m.darkMetal,L/2,y,-d+.07,L,.12,.14);
 for(let x of [.4,L-.4])box(f,wall,x,h/2,.01,.80,h,.94);
 box(f,wall,L/2,h-.42,.08,L,.84,1.02);
 box(f,wall,L/2,.31,.08,L,.62,.90);
}

// No.16–18 matched frontage morphology from the exact CC0 2025 images.
// Local intervals are ratios on actual mapped river-facing edges, not surveyed elevations.
function v7Trim(f,m,x,y,w,d=.34,h=.23){box(f,m,x,y,.08,w,h,d);}
function v7Cornice(f,m,y,w=f.L,x=f.L/2,d=.7,dentils=true){
 box(f,m,x,y-.27,.17,w,.15,d*.55);box(f,m,x,y-.07,.24,w+.08,.22,d*.86);box(f,m,x,y+.10,.35,w+.18,.18,d);box(f,m,x,y+.22,.31,w+.1,.08,d*.83);
 if(dentils)for(let t=x-w/2+.24;t<x+w/2-.16;t+=.43)box(f,m,t,y-.31,.23,.15,.23,d*.34);
}
function v7Order(f,mat,x,base,top,r,ionic=false,fluted=false,w=.50){
 const {m}=current,h=top-base,shaft=h-1.10;
 box(f,mat,x,base+.14,w,2*r+.35,.28,2*r+.35);column(f,mat,x,base+.40,w,r*1.14,.28,r*1.06);column(f,mat,x,base+.65+shaft/2,w,r,shaft,r*.86);column(f,mat,x,top-.38,w,r*.96,.55,r*1.06);box(f,mat,x,top-.10,w,2*r+.40,.20,2*r+.40);
 if(fluted){for(let i=0;i<18;i++){let a=2*Math.PI*i/18;const d=V(Math.cos(a)*r*.985,0,Math.sin(a)*r*.985);column(f,m.v7Joint,x+d.x,base+.62+shaft/2,w+d.z,.021,shaft-.08,.018);}}
 if(ionic){for(let dx of [-1,1]){const mt=f.basis.clone().multiply(new T.Matrix4().makeTranslation(x+dx*r*.77,top-.34,w+r*.58));append(mat,new T.TorusGeometry(r*.30,.055,7,18),mt);}}
 else{for(let dx of [-1,1])for(let k=0;k<3;k++)box(f,mat,x+dx*(r*.69+.045*k),top-.57+.13*k,w+r*.89,.12,.19,.10);}
}
function v7Door(f,x,b,w,h,wall,ornate=false){
 const {m}=current; box(f,m.interior,x,b+h/2,-.68,w+.06,h+.06,.11);box(f,m.v7Dark,x,b+h/2,-.61,w*.92,h*.94,.065);
 for(const a of [-1,1]){box(f,wall,x+a*(w*.5+.09),b+h/2,.10,.21,h+.1,.42);box(f,m.darkMetal,x+a*w*.43,b+h/2,-.54,.07,h,.12);}
 box(f,wall,x,b+h+.12,.14,w+.55,.27,.54);box(f,m.darkMetal,x,b+h/2,-.54,.10,h,.10);
 for(let y=b+.65;y<b+h-.2;y+=.9)box(f,m.darkMetal,x,y,-.55,w*.94,.07,.07);
 if(ornate){for(let dir of [-1,1])for(let row=0;row<3;row++){const Y=b+.55+row*.88;const mat=f.basis.clone().multiply(new T.Matrix4().makeTranslation(x+dir*w*.23,Y,-.50));append(m.darkMetal,new T.TorusGeometry(w*.14,.045,6,14),mat);}}
}
function v7Rustication(f,mat,x0,x1,start,end,course=.53){
 const {m}=current;let j=0;for(let y=start+course/2;y<end-.04;y+=course){const h=Math.min(course-.038,end-y+course/2);box(f,mat,(x0+x1)/2,y,.07,x1-x0-.012,h,.26);box(f,m.v7Joint,(x0+x1)/2,y+h/2+.013,.095,x1-x0,.015,.25);if(j++%2===0&&x1-x0>1.3)box(f,m.v7Joint,(x0+x1)/2,y,.201,.015,h,.015);}
}
function v10RaisedLetters(f,x,y,z,width,height,mat){
 // AIA upper sign is clearly visible in 2025 Suicasmo CC0 reference. Model
 // three red raised letters with actual thickness and an A-shaped aperture.
 const W=width/3.15,H=height;
 for(let k=0;k<3;k++){
  const xx=x+(k-1)*W*1.06;
  if(k===1){box(f,mat,xx,y,z,W*.26,H,.14);continue;}
  const s=new T.Shape();s.moveTo(-W*.49,-H*.5);s.lineTo(-W*.27,-H*.5);s.lineTo(-W*.15,-H*.18);s.lineTo(W*.15,-H*.18);s.lineTo(W*.27,-H*.5);s.lineTo(W*.49,-H*.5);s.lineTo(W*.11,H*.5);s.lineTo(-W*.11,H*.5);s.closePath();
  const hole=new T.Path();hole.moveTo(-W*.1,-H*.03);hole.lineTo(W*.1,-H*.03);hole.lineTo(0,H*.25);hole.closePath();s.holes.push(hole);
  append(mat,new T.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelSize:.02,bevelThickness:.018,bevelSegments:1}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(xx,y,z)));
 }
}
function v10CmbBadge(f,x,y,z,r){
 const {m}=current;const disc=new T.CylinderGeometry(r,r,.13,48);disc.rotateX(Math.PI/2);append(m.v10SignRed,disc,f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)));
 // Observed red disk and white stylized M/mountain bank emblem. Original
 // vector approximation; no unrelated marks or claims of tenant operations.
 const p=[[-.69,-.38],[-.38,.55],[-.03,.12],[.28,.57],[.69,-.38],[.47,-.38],[.22,.19],[-.03,-.05],[-.30,.19],[-.48,-.38]];
 let sh=new T.Shape(p.map(([a,b])=>new T.Vector2(a*r,b*r)));append(m.v10SignWhite,new T.ShapeGeometry(sh),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,z+.077)));
 box(f,m.v10SignWhite,x,y-r*.40,z+.083,r*1.25,r*.105,.018);
 for(let i=0;i<7;i++)box(f,m.v10SignWhite,x+r*.60,y+(i-3)*r*.085,z+.074,r*.31,r*.033,.008);
}
function v10Pediment(f,mat,x,y,w,rise,depth=.24){
 const S=new T.Shape();S.moveTo(-w*.5,0);S.lineTo(w*.5,0);S.lineTo(0,rise);S.closePath();
 append(mat,new T.ExtrudeGeometry(S,{depth,bevelEnabled:false}),f.basis.clone().multiply(new T.Matrix4().makeTranslation(x,y,.10)));
 box(f,mat,x,y-.06,.24,w+.13,.12,depth+.22);
 for(const a of [-1,1]){const A=V(x+a*w*.53,y+.03,.29),B=V(x,y+rise+.09,.29),mid=A.clone().lerp(B,.5),d=B.clone().sub(A);append(mat,new T.BoxGeometry(d.length(),.13,.37),f.basis.clone().multiply(new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(V(1,0,0),d.normalize()),V(1,1,1))));}
}
function v7AIA(f,h){
 const {m}=current,L=f.L,wall=m.v7Nia,trim=m.v7Trim,base=.07,B=8.65,shaftTop=28.7;
 // two rusticated side entries and a recessed, two-column central opening
 const outer=L*.22,doorW=L*.125,midW=L*.45;
 for(let x of [L*.145,L*.855]){const lo=x-outer/2,hi=x+outer/2;v7Rustication(f,wall,lo,x-doorW/2,base,5.9);v7Rustication(f,wall,x+doorW/2,hi,base,5.9);v7Door(f,x,base,doorW,3.3,trim,true);box(f,wall,x,4.0,-.22,doorW,1.3,.52);archOpening(f,x,5.0,doorW,2.60,doorW/2,.66);v7Rustication(f,wall,lo,hi,7.60,B,.5);}
 const central=subface(f,L*.255,L*.49);openings(central,base,[[1.0,2.5],[5.05,2.40]],[[central.L*.25,central.L*.31],[central.L*.75,central.L*.31]],{top:B,wall,dusk:true,noTrim:true,depth:.75});
 for(let x of [L*.335,L*.665])v7Order(f,trim,x,.25,7.78,.41,false,true,.56);
 for(let x of [L*.145,L*.5,L*.855]){box(f,trim,x,8.35,.20,x===L*.5?midW:outer+.26,.25,.55);for(let t=x-(x===L*.5?midW:outer)/2+.24;t<x+(x===L*.5?midW:outer)/2-.18;t+=.40)column(f,trim,t,8.78,.32,.052,.5);box(f,trim,x,9.06,.32,x===L*.5?midW:outer+.20,.14,.33);}
 const cols=[.115,.315,.435,.50,.565,.685,.885].map((p,i)=>[L*p,L*(i===0||i===6?.126:.043)]);const rows=Array.from({length:5},(_,i)=>[9.45+i*3.42,2.17]);openings(f,B,rows,cols,{top:shaftTop,wall,depth:.48,dusk:true});
 for(let x of [L*.225,L*.775]){box(f,trim,x,18.55,.055,.34,18.3,.22);box(f,trim,x,27.62,.22,.52,.67,.40);box(f,trim,x,28.10,.23,.70,.38,.48);}
 // Terminal side pilasters and pronounced Renaissance cornice.
 for(let x of [L*.027,L*.973]){box(f,wall,x,18.65,.03,.35,18.1,.24);for(let a of [-1,1])box(f,trim,x+a*.1,27.2,.15,.19,1.0,.38);}
 v7Cornice(f,trim,28.70,L,L/2,.91);
 // Open upper center loggia and separate paired rooftop pavilion geometry.
 const upper=subface(f,L*.25,L*.50);box(f,wall,L*.5,31.0,-3.0,L*.50,4.35,4.7);openings(upper,28.90,[[29.55,3.23]],[[upper.L*.265,upper.L*.38],[upper.L*.735,upper.L*.38]],{top:33.3,wall,depth:.60,noTrim:true});
 for(let x of [L*.27,L*.5,L*.73])v7Order(f,trim,x,29.03,33.20,.20,false,false,.35);
 for(let x of [L*.125,L*.875]){box(f,wall,x,31.10,-1.85,L*.22,4.40,2.38);let p=subface(f,x-L*.11,L*.22);archRow(p,[p.L*.5],28.91,p.L*.48,3.55,33.43,wall);v7Cornice(p,trim,33.48,p.L,p.L/2,.55);box(f,wall,x,34.9,-1.15,L*.19,2.72,2.85);for(let dx of [-.055,.055]){box(f,m.v7Dark,x+L*dx,35.04,.34,.28,1.6,.06);column(f,trim,x+L*dx,35.05,.44,.12,1.9);}box(f,trim,x,36.37,-1.13,L*.21,.38,3.05);box(f,trim,x,36.77,-1.13,L*.155,.43,2.50);}
 v7Cornice(upper,trim,33.42,upper.L,upper.L/2,.53);
 if(current.frontage10){v10RaisedLetters(f,L*.5,30.38,.68,L*.29,1.66,m.v10SignRed);decal(f,m.v10AiaText,L*.5,27.46,.24,L*.26,.60);}

}
function v7Taiwan(f,h){
 const {m}=current,L=f.L,wall=m.v7Taiwan,trim=m.v7Trim,B=1.1,C=13.45;
 // Source-confirmed tetrastyle colossal columns in front of three deeply set banks.
 box(f,trim,L/2,.50,.20,L,1.0,.76);const cols=[.245,.5,.755].map((u,i)=>[L*u,L*(i===1?.215:.135)]);
 openings(f,B,[[1.20,3.45],[8.95,2.88]],cols,{top:C,wall,depth:.94,dusk:true,noTrim:true});
 v7Door(f,L*.5,1.10,L*.21,3.57,trim,true);
 for(let i=0;i<5;i++)box(f,trim,L*.5,.14+i*.175,.59-i*.12,L*.28,.20,1.25-i*.18);
 for(let x of [.085,.359,.641,.915].map(v=>L*v))v7Order(f,trim,x,1.10,C-.18,L*.045,true,false,.72);
 v7Cornice(f,trim,C,L,L/2,.95,false);
 openings(f,C+.35,[[14.10,2.18],[17.55,2.10]],cols,{top:21.1,wall,dusk:true,depth:.47});
 v7Cornice(f,trim,17.05,L,L/2,.73);v7Cornice(f,trim,20.06,L,L/2,.68,false);
 // Raised parapet behind the cornice; omit photographed brand lettering rather
 // than invent it. Roof/occlusion geometry remains inside mapped footprint.
 box(f,wall,L/2,21.60,-.18,L,1.03,.82);box(f,trim,L/2,22.17,.03,L+.04,.22,.87);
 if(current.frontage10){v10CmbBadge(f,L*.21,19.12,.70,L*.074);decal(f,m.v10CmbText,L*.60,19.47,.60,L*.52,1.32);decal(f,m.v10CmbEnglish,L*.60,18.16,.60,L*.54,.46);}

}
function v7Bund18(f,h){
 const {m}=current,L=f.L,wall=m.v7Bund18,trim=m.v7Trim,lo=.08,base=5.20,hallTop=17.22;
 const baseCols=[.14,.34,.55,.73,.89].map((p,i)=>[L*p,L*(i===2?.106:.093)]);
 openings(f,lo,[[.75,3.55]],baseCols,{top:base,wall,dusk:true,depth:.66,noTrim:true,...(current.frontage10?{lightPattern:(r,c)=>c===2?m.glassDark:m.v10ShopGlass}:{})});v7Door(f,L*.55,.08,L*.107,4.25,trim,true);
 for(let a of [-1,0,1]){let x=L*.55+a*.17;box(f,trim,x,.16,.50,L*.14,.27,.82);}
 for(let i=0;i<baseCols.length-1;i++){const a=baseCols[i],b=baseCols[i+1];v7Rustication(f,trim,a[0]+a[1]/2+.03,b[0]-b[1]/2-.03,.45,base-.12,.62);}
 v7Cornice(f,trim,base,L,L/2,.58);
 // Deep three-bay black metal glazing with authentic metal spandrel rhythm.
 const hall=subface(f,L*.285,L*.45);openings(hall,base+.24,[[6.15,3.75],[10.78,4.95]],[[hall.L*.165,hall.L*.29],[hall.L*.5,hall.L*.29],[hall.L*.835,hall.L*.29]],{top:hallTop,wall:m.v7Dark,dusk:true,depth:.87,noTrim:true});
 for(let x of [L*.435,L*.585])v7Order(f,trim,x,base+.38,hallTop-.2,L*.031,true,false,.53);
 for(let x of [L*.132,L*.868]){let side=subface(f,x-L*.115,L*.23);openings(side,base+.24,[[6.40,3.7],[12.25,3.1]],[[side.L*.5,side.L*.53]],{top:hallTop,wall,dusk:true,depth:.49});box(f,trim,x,6.12,.25,L*.135,.27,.60);for(let q=x-L*.06;q<x+L*.06;q+=.20)box(f,m.darkMetal,q,6.46,.42,.045,.58,.045);box(f,m.darkMetal,x,6.73,.42,L*.13,.06,.12);
  for(let a of [-1,1]){let dx=a*L*.040;box(f,trim,x+dx,10.36,.1,L*.084,.20,.32);}
  if(current.frontage10){v10Pediment(f,trim,x,10.42,L*.142,.56,.24);for(let dx of [-.055,.055]){box(f,trim,x+dx*L,8.07,.06,.24,3.44,.32);box(f,trim,x+dx*L,6.17,.12,.38,.20,.48);}}
 }
 for(let x of [L*.265,L*.75])box(f,wall,x,(base+hallTop)/2,-.30,L*.075,hallTop-base,.62);
 v7Cornice(f,trim,hallTop,L,L/2,.75);
 const upperCols=[.13,.345,.5,.655,.87].map(p=>[p*L,L*.07]);openings(f,hallTop+.23,[[18.30,2.53]],upperCols,{top:22.45,wall,dusk:true,depth:.40});
 v7Cornice(f,trim,22.43,L,L/2,.86);
 const pent=subface(f,L*.24,L*.52);box(f,wall,L*.5,24.02,-3.55,pent.L,2.85,5.75);openings(pent,22.6,[[23.28,1.46]],Array.from({length:7},(_,i)=>[(i+.5)*pent.L/7,pent.L*.077]),{top:25.48,wall,dusk:true,depth:.36,noTrim:true});v7Cornice(pent,trim,25.48,pent.L,pent.L/2,.60);
 if(current.frontage10)v10Pediment(pent,trim,pent.L/2,25.58,pent.L*.98,.62,.55);
}
function v7International(f,h){
 // The old 'public service centre' is now Bund International Building (15-1).
 // Primary architect's 2022 and 2024 photographs show a nine-axis sandstone
 // grid, solid middle block and actual two-storey recessed bronze entry,
 // NOT the former wholly glazed curtainwall approximation.
 const {m}=current,L=f.L,W=m.v7Taiwan,trim=m.v7Trim,base=.18,step=L/9,portalW=step*2.83,portalH=10.4;
 const left=subface(f,0,step*3),right=subface(f,step*6,step*3),lowerRows=[[.85,4.0],[6.02,3.54],[11.03,3.48],[15.20,3.52]],cols=Array.from({length:3},(_,i)=>[(i+.5)*step,step*.60]);
 for(const a of [left,right])openings(a,base,lowerRows,cols,{top:23.0,wall:W,depth:.67,dusk:true,noTrim:true});
 const c=subface(f,step*3,step*3);box(c,W,c.L/2,(portalH+14.61)/2,-.25,c.L,14.61-portalH,.70);
 openings(c,14.61,[[15.20,3.52]],cols,{top:23.0,wall:W,depth:.60,dusk:true,noTrim:true});
 // Actual source-visible central entrance recess: closed glazed back, side returns
 // and underside, separated upper transit panel; private office access not offered.
 const p0=L/2,deep=3.0;box(f,W,p0-portalW/2-.08,portalH/2,-deep/2,.27,portalH,deep);box(f,W,p0+portalW/2+.08,portalH/2,-deep/2,.27,portalH,deep);box(f,m.darkMetal,p0,portalH-.16,-deep/2,portalW,.26,deep);
 box(f,m.interiorWarm,p0,portalH*.48,-deep-.12,portalW,portalH*.94,.13);box(f,m.glassDark,p0,portalH*.48,-deep,portalW-.09,portalH*.94,.055);
 for(let x=p0-portalW/2;x<=p0+portalW/2+.01;x+=portalW/6)box(f,m.darkMetal,x,portalH*.48,-deep+.065,.10,portalH*.95,.14);
 for(let y=1.1;y<portalH-.1;y+=1.55)box(f,m.darkMetal,p0,y,-deep+.066,portalW,.10,.13);
 // Carved bronze doorway at rear of portico; no fabricated branding text.
 for(let a of [-1,0,1]){let x=p0+a*.95;box(f,m.interior,x,1.66,-deep+.10,.88,3.26,.08);box(f,m.bankBronze,x,1.66,-deep+.17,.86,3.28,.045);for(let dx of [-.40,.40])box(f,m.darkMetal,x+dx,1.66,-deep+.25,.055,3.30,.11);for(let y of [.10,1.02,2.78,3.31])box(f,m.darkMetal,x,y,-deep+.25,.89,.075,.09);}
 box(f,m.bankBronze,p0,3.56,-deep+.23,3.02,.52,.11);box(f,trim,p0,.12,-deep/2,portalW+.2,.22,deep+.6);
 // Long planar travertine-style masonry grid, geometrical shadow joints in piers.
 for(let i=0;i<=9;i++){let x=i*step;if(i>=4&&i<=5)continue;box(f,W,x,12.0,.045,.30,23.9,.35);for(let y=5.1;y<23;y+=.78)box(f,m.v7Joint,x,y,.223,.275,.012,.02);}
 for(let y of [5.14,10.45,14.61,18.76,23.02]){if(y<10.5){for(let x of [step*1.5,step*7.5])box(f,W,x,y,.07,step*3,.20,.34);}else box(f,W,L/2,y,.07,L,.20,.34);}
 box(f,W,L/2,24.53,-.25,L,1.02,.65);box(f,W,L/2,23.26,-.25,L,.35,.60);
 for(let i=0;i<=9;i++)box(f,W,i*step,23.82,-.25,.39,1.04,.60);
 // Actual open recessed roof-level rectangular apertures, visually dark backed.
 for(let i=0;i<9;i++)box(f,m.interior,(i+.5)*step,23.80,-.71,step-.39,1.0,.065);
 box(f,W,L/2,25.16,-.20,L,.30,.68);
 // Architect quotes maximum 27 m; the actual frontal parapet is lower, roof
 // step is inferred from aerial/photo silhouette, not asserted surveyed.
 box(f,W,L/2,25.95,-5.7,L*.40,1.8,9.5);
}

function v7Side(f,h,mat,id){
 const {m}=current;if(f.L<3){box(f,mat,f.L/2,h/2,-.26,f.L,h,.52);return;}
 // Photograph provides side wall proportions but not every side bay: use a
 // restrained coherent masonry-flank proxy, not repeated hero porticoes.
 const n=Math.max(1,Math.floor(f.L/3.15)),rows=[],cols=Array.from({length:n},(_,i)=>[(i+.5)*f.L/n,Math.min(1.45,f.L/n*.50)]),base=id==='nia'?8.65:5.2;
 for(let y=base+.88;y+2<h-.7;y+=id==='nia'?3.42:4.15)rows.push([y,2.05]);box(f,mat,f.L/2,base/2,-.25,f.L,base,.5);if(rows.length)openings(f,base,rows,cols,{top:h,wall:mat,depth:.4,dusk:true});else box(f,mat,f.L/2,(h+base)/2,-.25,f.L,h-base,.5);
 v7Trim(f,m.v7Trim,f.L/2,base,f.L,.35,.13);v7Cornice(f,m.v7Trim,h-.1,f.L,f.L/2,.43,false);
}

// A local PBR sky-bounce term and metre-scale dry-clad/ashlar joints. The
// registered native CC0 normal/roughness maps remain surface inputs. This is
// deliberately not an emissive façade or blanket warm floodlight: lighting is
// cool, normal-dependent, bounded by the current mode, and multiplied by albedo.
function v9StoneResponse(mat,mode,grid=[1.20,.55],stagger=true,joints=true){
 const prior=mat.onBeforeCompile;const priorKey=mat.customProgramCacheKey?.bind(mat);
 mat.onBeforeCompile=shader=>{
  if(prior)prior.call(mat,shader);
  shader.uniforms.v9SkyBounce=mode;shader.uniforms.v9PanelSize={value:new T.Vector2(...grid)};
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 v9World,v9WorldN;').replace('#include <project_vertex>','#include <project_vertex>\nv9World=(modelMatrix*vec4(transformed,1.0)).xyz;v9WorldN=normalize(mat3(modelMatrix)*normal);');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 v9World,v9WorldN;uniform float v9SkyBounce;uniform vec2 v9PanelSize;float v9Hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n9=normalize(v9WorldN);float u9=abs(n9.x)>abs(n9.z)?v9World.z:v9World.x;
    vec2 g9=vec2(u9/v9PanelSize.x,v9World.y/v9PanelSize.y);${stagger?'g9.x+=.5*mod(floor(g9.y),2.);':''}
    vec2 z9=fract(g9),edge9=min(z9,1.-z9),aa9=max(fwidth(g9),vec2(.0001));
    float j9=max(1.-smoothstep(.006-aa9.x,.006+aa9.x,edge9.x),1.-smoothstep(.011-aa9.y,.011+aa9.y,edge9.y));
    float vertical9=1.-smoothstep(.60,.95,abs(n9.y));float var9=v9Hash(floor(g9))-.5;
    diffuseColor.rgb*=1.+vertical9*(${joints?'.10*var9-.15*j9':'.0'});
   `).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    float sky9=.55+.45*max(normalize(v9WorldN).y,0.0);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.69,.78,.88)*(v9SkyBounce*sky9*RECIPROCAL_PI);
   `);
 };
 mat.customProgramCacheKey=()=> (priorKey?.()||'')+';heritage-v9-stone-'+(joints?(stagger?'ashlar':'panel'):'source-chart');
}
function v9International(f,h){
 const {m}=current,L=f.L,W=m.v9Modern,trim=m.v9ModernTrim,base=.15,step=L/9,portalW=step*2.83,portalH=9.95,wallTop=20.40;
 // Project architect's post-renovation front photo: actual nine axes, ground
 // plus three ordinary window tiers and separately open rectangular parapet
 // slots. Photo-measured normalized row ratios are in the V9 source register.
 const left=subface(f,0,step*3),right=subface(f,step*6,step*3),lowerRows=[[.82,5.02],[6.68,3.54],[11.03,3.44],[15.35,3.25]],cols=Array.from({length:3},(_,i)=>[(i+.5)*step,step*.60]);
 for(const a of [left,right])openings(a,base,lowerRows,cols,{top:wallTop,wall:W,depth:.67,dusk:true,noTrim:true,lightPattern:(ri,ci)=>ri===0?m.v9LobbyGlass:ri===1&&ci!==1?m.v9SoftWarm:m.glassDark});
 const c=subface(f,step*3,step*3);box(c,W,c.L/2,(portalH+14.76)/2,-.25,c.L,14.76-portalH,.70);
 openings(c,14.76,[[15.35,3.25]],cols,{top:wallTop,wall:W,depth:.60,dusk:true,noTrim:true,lightPattern:()=>m.glassDark});
 const p0=L/2,deep=3.12;
 // Full-scale 9.6m tall structural glass panes described in the official
 // report. Actual interior access and private floor plan are not recreated.
 box(f,W,p0-portalW/2-.08,portalH/2,-deep/2,.27,portalH,deep);box(f,W,p0+portalW/2+.08,portalH/2,-deep/2,.27,portalH,deep);box(f,m.v9Ceiling,p0,portalH-.16,-deep/2,portalW,.26,deep);
 box(f,trim,p0,.12,-deep/2,portalW+.2,.22,deep+.6);
 // Recessed foyer glass and visible interior only: supporting walls and
 // ceiling actually occupy depth behind front chamber, no oversized glow.
 box(f,m.v9LobbyBack,p0,4.78,-deep-1.10,portalW-.07,9.40,.12);box(f,m.v9LobbyBack,p0,9.43,-deep-.54,portalW,.12,1.3);
 for(let x of [-1,0,1]){box(f,m.v9LobbyBack,p0+x*portalW*.33,4.86,-deep-.86,.20,9.4,.2);}
 box(f,m.v9ClearGlaze,p0,4.95,-deep,portalW-.08,9.60,.045);
 for(let i=0;i<4;i++){const x=p0+(i-1.5)*portalW/3;box(f,m.darkMetal,x,4.95,-deep+.07,.056,9.6,.12);}
 for(let x of [-1,0,1]){const xx=p0+x*.94;box(f,m.bankBronze,xx,1.59,-deep+.12,.88,3.16,.045);for(let dx of [-.40,.40])box(f,m.darkMetal,xx+dx,1.59,-deep+.20,.055,3.16,.11);for(let yy of [.10,.98,2.77,3.20])box(f,m.darkMetal,xx,yy,-deep+.20,.89,.075,.09);}
 box(f,m.bankBronze,p0,3.41,-deep+.20,2.95,.36,.11);
 // Low-opening downlight practical geometry only, not a local unmeasured spot wash.
 for(let x of [-2,0,2])box(f,m.v9LobbyPractical,p0+x,portalH-.28,-deep*.52,.24,.055,.24);
 // Modern dry-clad stone pier rhythm, source aligned. Short recessed
 // reveal strips use the same material, separate from the real glazing.
 for(let i=0;i<=9;i++){if(i>=4&&i<=5)continue;let x=i*step;box(f,W,x,10.22,.045,.30,20.44,.35);}
 for(let y of [6.25,10.38,14.76,19.35]){if(y<10.5){for(let x of [step*1.5,step*7.5])box(f,trim,x,y,.07,step*3,.16,.34);}else box(f,trim,L/2,y,.07,L,.16,.34);}
 // The old rendering had a large unsupported blank band above the main
 // windows. Here top slots begin at 20.60m and visibly open to the roof,
 // with stone beams and posts instead of a black painted façade panel.
 box(f,W,L/2,20.48,-.17,L,.25,.64);box(f,W,L/2,22.67,-.17,L,1.18,.66);box(f,trim,L/2,23.30,.04,L+.08,.20,.89);
 for(let i=0;i<=9;i++)box(f,W,i*step,21.35,-.17,.37,1.46,.65);
 // Roof service return, hidden behind the shorter observed parapet. Maximum
 // 27.32m is documented for complete building; rear roof volume inferred.
 box(f,W,L/2,24.8,-6.8,L*.39,3.58,8.0);
}
function v9InternationalSide(f,h){
 const {m}=current,W=m.v9Modern;if(f.L<3){box(f,W,f.L/2,h/2,-.24,f.L,h,.48);return;}
 // The architect's report confirms the side and recessed court continue as
 // fire-rated glazing/Art Deco return; we do not invent repeated huge front
 // porticos or render all sides as identical windowed boxes. Retain the
 // actual mapped L-shaped footprint and a restrained return rhythm.
 const n=Math.max(2,Math.round(f.L/2.70)),cols=Array.from({length:n},(_,i)=>[(i+.5)*f.L/n,Math.min(1.40,f.L/n*.57)]),rows=[[.80,4.3],[6.75,3.20],[11.12,3.35],[15.45,3.15]];
 openings(f,.15,rows,cols,{top:20.4,wall:W,depth:.49,dusk:true,noTrim:true,lightPattern:(r,c)=>r===0&&c%3===0?m.v9SoftWarm:m.glassDark});
 for(let i=1;i<n;i++)box(f,W,i*f.L/n,10.18,.03,.13,20.38,.26);
 box(f,W,f.L/2,21.74,-.24,f.L,2.68,.56);box(f,m.v9ModernTrim,f.L/2,23.13,.05,f.L+.04,.18,.72);
}

export function createHeritage(scene,{texturePath=null,baseline=false,detail=false,block3=false,frontage7=false,frontage9=false,frontage10=false,bankRelief=false,bankStonePath=null,customsStudy=null,nanjingHotelStudy=null,groundElevation=null,palaceSurveyV76=false,buildingProofHook=null}={}){
 frontage9=frontage9||frontage10;frontage7=frontage7||frontage9;detail=detail||block3||frontage7;current={m:materials(texturePath,detail,block3,frontage7,frontage9,frontage10),batch:new Map(),detail,block3,frontage7,frontage9,frontage10};const {m}=current;current.buildingProofHook=buildingProofHook;
 if(frontage10)for(const [k,v] of Object.entries(m))if(v?.isMaterial)v.userData.heritageMaterial=k;
 const west13=customsStudy?.({m,stonePath:bankStonePath,worldEN,material,append,box,band,subface,flute,column,face,solid,flagCloth,customsPavilion});
 const hn1=nanjingHotelStudy?.({m,worldEN,material,append,box,band,subface,column,face,solid,flagCloth});
 for(const b of source.buildings){
  current.buildingId=b.id;current.palaceSurveyActive=palaceSurveyV76&&b.id==='177998982';
  current.elevation=groundElevation?groundElevation(b.ring.reduce((z,p)=>z+p[1],0)/b.ring.length):0;
  const ring=b.ring.map(([e,s])=>worldEN(e,s)),center=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length);
  const peace=b.id==='177998986',customs=b.id==='178407318',bank=b.id==='177995050',palace=b.id==='177998982',hsbc=b.id==='178407325',communications=b.id==='178405872',russo=b.id==='178405875',publicService=b.id==='178405874';
  const nia=frontage7&&b.id==='1196704497',taiwan=frontage7&&b.id==='1196704496',bund18=frontage7&&b.id==='1196704498';
  const faces=ring.map((a,i)=>face(a,ring[(i+1)%ring.length],center));
  let east=peace?faces[6]:bank?faces[2]:hsbc?faces[8]:communications?faces[5]:russo?faces[2]:publicService?faces[6]:nia||taiwan?faces[2]:bund18?faces[2]:null;
  if(customs){east=face(ring[6],ring[9],center);faces.splice(6,3,east);}
  const h=frontage9&&publicService?23.40:frontage7&&publicService?25.31:nia?28.7:taiwan?22.2:bund18?22.45:peace?41.2:customs?(block3?36.55:40):bank?(detail?49:63):palace&&detail?28.7:hsbc&&block3?29.3:communications&&block3?22.0:russo&&block3?17.8:publicService&&block3?21.5:b.height+3;
  if(baseline){solid(ring,h,m.background);continue;}
  solid(ring,(frontage9&&publicService?20.36:h)-.05,m.shadow,0,frontage9&&publicService?.72:.89);
 if(detail&&bank){
  const mid=subface(east,east.L*.15,east.L*.70);
  rectReturns(mid,16.0,49.0,66.1,m.bankStone,[[50.9,1.85],[54.8,1.85],[58.7,1.85],[62.6,1.65]]);
 }
  // Solid shadow backing is inset behind the recessed fenestration. Ground and rooftop remain closed.
  for(const [faceIndex,f] of faces.entries()){
    if(hn1?.emit(b.id,faceIndex,f,h,current.elevation))continue;
    if(frontage9&&publicService){if(f===east)v9International(f,h);else v9InternationalSide(f,h);}
    else if(frontage7&&publicService){if(f===east)v7International(f,h);else v7Side(f,h,m.v7Taiwan,'international');}
    else if(nia||taiwan||bund18){if(f===east){if(nia)v7AIA(f,h);else if(taiwan)v7Taiwan(f,h);else v7Bund18(f,h);}else v7Side(f,h,nia?m.v7Nia:taiwan?m.v7Taiwan:m.v7Bund18,nia?'nia':taiwan?'taiwan':'bund18');}
    else if(block3&&customs){if(f===east&&west13)west13.customs(f);else if(f===east)customsFrontV3(f);else customsSideV3(f,h);}
    else if(block3&&hsbc){if(f===east&&bankRelief)bank12(f,{stonePath:bankStonePath,axis:worldEN(-55.243534518387385,184.2447498278006).applyMatrix4(f.basis.clone().invert()).x,m,box,band,subface,flute,archRow,column,append,ornateCornice,hsbcDome,material});else if(f===east)hsbcFrontV3(f);else hsbcWing(f,h);}
    else if(block3&&communications){if(f===east&&west13)west13.communications(f);else if(f===east)communicationsV3(f,h);else commSideV3(f,h);}
    else if(block3&&russo&&f===east)russoV3(f,h);
    else if(block3&&publicService&&f===east)publicServiceV3(f,h);
    else if(detail&&peace){if(f===east)peaceFrontV2(f);else peaceWingV2(f,h);}
    else if(detail&&bank&&f===east)bankFrontV2(f);
    else if(detail&&palace)palaceFrontV2(f,h);
    else if(f===east&&peace)peaceFront(f);
    else if(f===east&&customs)customsFront(f);
    else generic(f,h);
  }
  solid(ring,.36,m.roof,(frontage9&&publicService?20.36:h)-.32,.985);
  if(detail&&palace)palaceCupola();
  if(bank&&!detail){const top=ring.map(v=>center.clone().lerp(v,.52));solid(top,5.4,m.limestone,h,.97);}
 }
 const group=new T.Group();group.name='heritage-geometry';
 for(const [m,list] of current.batch){const merged=mergeGeometries(list,false);if(!merged)throw Error('geometry merge failed');const o=new T.Mesh(merged,m);o.castShadow=true;o.receiveShadow=true;group.add(o);for(const g of list)g.dispose();}
 if(frontage9)group.userData.setV9Mode=mode=>{m.v9Sky.value=mode==='day'?0:mode==='dusk'?.35:.18;const n=mode==='day'?0:mode==='dusk'?1:1.08;for(const [mat,v] of [[m.v9LobbyGlass,.55],[m.v9SoftWarm,.22],[m.v9LobbyBack,.61],[m.v9LobbyPractical,1.1]])mat.emissiveIntensity=v*n;};
 if(west13)group.userData.setCustomsMode=west13.setMode;
 if(hn1){group.userData.setNanjingHotelMode=hn1.setMode;group.userData.nanjingHotelAudit=hn1.audit();}
 scene.add(group);current=null;return group;
}

// Optional source-observed amber facade wash for 15/15-1. The 2019 full-night
// reference verifies illumination character, not installed luminaire locations
// or exact current-night photometry. Keep separate from default V7 geometry.
export function addHeritageV7Wash(scene,{groundElevation=()=>0,enabled=false}={}){
 const g=new T.Group();g.name='V7 reference-conditioned distributed heritage frontage wash (optional)';scene.add(g);const lights=[];
 const ids=['178405875','178405874'];
 if(enabled){RectAreaLightUniformsLib.init();for(const id of ids){const b=source.buildings.find(o=>o.id===id),ring=b.ring.map(([e,s])=>worldEN(e,s)),center=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length),index=id==='178405875'?2:6,f=face(ring[index],ring[(index+1)%ring.length],center),y=id==='178405874'?25.3:17.8,grade=groundElevation(b.center[1]);
  // The earlier spot trial created unrealistic bright circles. Treat the observed
  // distributed facade projector bank as a single low-intensity effective area
  // source, not a literal visible light panel or measured fixture.
  const front=f.a.clone().lerp(f.b,.5),area=new T.RectAreaLight(0xffc48d,0,f.L*.92,y*.70);area.position.copy(front).addScaledVector(f.n,9);area.position.y=grade+y*.52;const aim=front.clone();aim.y=grade+y*.48;area.lookAt(aim);g.add(area);lights.push([area,2.0]);
 }}
 return {group:g,count:lights.length,setMode(mode){const scale=mode==='night'?1:mode==='dusk'?.60:0;for(const [l,p] of lights)l.intensity=p*scale;}};
}
