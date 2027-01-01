import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import source from './reference/bund-heritage-source.json' with {type:'json'};
const V=(x,y,z)=>new T.Vector3(x,y,z), UP=V(0,1,0), src=source.frame;
export const worldEN=(e,s,y=0)=>V(src.anchorEN[0]-e,y,src.anchorSceneXZ[1]-(s-src.anchorEN[1]));
const material=(c,r=.68,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function materials(path,detail=false) {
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
   for(const [m,id] of [[set.peaceStone,'granite_tile_04'],[set.bankStone,'granite_tile_04'],[set.creamBrick,'red_brick'],[set.terracotta,'red_brick']]){
    const n=loader.load(path+'/'+id+'_normal.webp');n.wrapS=n.wrapT=T.RepeatWrapping;n.channel=1;m.normalMap=n;m.normalScale.set(.27,.27);
    const r=loader.load(path+'/'+id+'_roughness.webp');r.wrapS=r.wrapT=T.RepeatWrapping;r.channel=1;m.roughnessMap=r;
   }
  }
 }
 return set;
}
let current;
function append(m,g,mat) {
 g.applyMatrix4(mat);g.computeBoundingBox();if(g.index)g=g.toNonIndexed();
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
 const list=current.batch.get(m)||[];list.push(g);current.batch.set(m,list);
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
  const k=opts.dusk&&((ri*11+ci*5+Math.round(f.L))%7===0)?m.glassWarm:(ri+ci)%3===0?m.glassDark:m.glass;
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

export function createHeritage(scene,{texturePath=null,baseline=false,detail=false}={}){
 current={m:materials(texturePath,detail),batch:new Map(),detail};const {m}=current;
 for(const b of source.buildings){
  const ring=b.ring.map(([e,s])=>worldEN(e,s)),center=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length);
  const peace=b.id==='177998986',customs=b.id==='178407318',bank=b.id==='177995050',palace=b.id==='177998982';
  const faces=ring.map((a,i)=>face(a,ring[(i+1)%ring.length],center));
  let east=peace?faces[6]:bank?faces[2]:null;
  if(customs){east=face(ring[6],ring[9],center);faces.splice(6,3,east);}
  const h=peace?41.2:customs?40:bank?(detail?49:63):palace&&detail?28.7:b.height+3;
  if(baseline){solid(ring,h,m.background);continue;}
  solid(ring,h-.05,m.shadow,0,.89);
 if(detail&&bank){
  const mid=subface(east,east.L*.15,east.L*.70);
  rectReturns(mid,16.0,49.0,66.1,m.bankStone,[[50.9,1.85],[54.8,1.85],[58.7,1.85],[62.6,1.65]]);
 }
  // Solid shadow backing is inset behind the recessed fenestration. Ground and rooftop remain closed.
  for(const f of faces){
    if(detail&&peace){if(f===east)peaceFrontV2(f);else peaceWingV2(f,h);}
    else if(detail&&bank&&f===east)bankFrontV2(f);
    else if(detail&&palace)palaceFrontV2(f,h);
    else if(f===east&&peace)peaceFront(f);
    else if(f===east&&customs)customsFront(f);
    else generic(f,h);
  }
  solid(ring,.36,m.roof,h-.32,.985);
  if(detail&&palace)palaceCupola();
  if(bank&&!detail){const top=ring.map(v=>center.clone().lerp(v,.52));solid(top,5.4,m.limestone,h,.97);}
 }
 const group=new T.Group();group.name='heritage-geometry';
 for(const [m,list] of current.batch){const merged=mergeGeometries(list,false);if(!merged)throw Error('geometry merge failed');const o=new T.Mesh(merged,m);o.castShadow=true;o.receiveShadow=true;group.add(o);for(const g of list)g.dispose();}
 scene.add(group);current=null;return group;
}
