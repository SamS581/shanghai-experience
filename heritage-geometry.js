import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import source from './reference/bund-heritage-source.json' with {type:'json'};
const V=(x,y,z)=>new T.Vector3(x,y,z), UP=V(0,1,0), src=source.frame;
export const worldEN=(e,s,y=0)=>V(src.anchorEN[0]-e,y,src.anchorSceneXZ[1]-(s-src.anchorEN[1]));
const material=(c,r=.68,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
function materials(path) {
 const stone=material(0xd4d0cb), limestone=material(0xc9c3b9), granite=material(0xbcb8b1), copper=material(0x477f72,.52,.55), darkMetal=material(0x3c3934,.5,.5);
 if(path) for(const [m,id] of [[stone,'sandstone_blocks_04'],[granite,'granite_tile_04']]) {
   const loader=new T.TextureLoader();
   for(const [key,ext] of [['map','color'],['normalMap','normal'],['roughnessMap','roughness']]){
    const t=loader.load(path+'/'+id+'_'+(ext==='color'?'neutral':ext)+'.webp'); t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
    if(key==='map')t.colorSpace=T.SRGBColorSpace;m[key]=t;
   }
   m.normalScale.set(.27,.27);
 }
 return {stone,limestone,granite,copper,darkMetal, roof:material(0x716c62), shadow:material(0x272729), glass:material(0x436174,.16,.55), glassDark:material(0x26374a,.2,.4), glassWarm:new T.MeshStandardMaterial({color:0xb18a57,roughness:.36,emissive:0x9b5720,emissiveIntensity:.65}), face:material(0xe4ded0,.57), clockDark:material(0x272b2c), background:material(0xa6a39c)};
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
function pane(f,x,bot,W,H,k,depth=.52){
 const {m}=current;
 box(f,m.shadow,x,bot+H/2,-depth-.08,W+.04,H+.04,.1);
 box(f,k,x,bot+H/2,-depth,W-.16,H-.16,.045);
 for(const sign of [-1,1])box(f,m.darkMetal,x+sign*(W/2-.055),bot+H/2,-depth+.06,.11,H,.12);
 for(const yy of [bot+.055,bot+H-.055,bot+H*.57])box(f,m.darkMetal,x,yy,-depth+.06,W,.1,.125);
 box(f,m.darkMetal,x,bot+H/2,-depth+.064,.082,H,.13);
 // Stone window reveals are continuous physical wall boxes; separate projecting sill and straight lintel.
 box(f,m.limestone,x,bot-.045,.03,W+.24,.14,.42);
 box(f,m.limestone,x,bot+H+.09,.045,W+.34,.15,.25);
}
function openings(f,base,rows,cols,opts={}){
 const {m}=current; const wall=opts.wall||m.stone, depth=opts.depth??.55, top=opts.top??rows.at(-1)[0]+rows.at(-1)[1];
 let prev=base;
 for(let ri=0;ri<rows.length;ri++){const [bottom,h]=rows[ri];box(f,wall,f.L/2,(prev+bottom)/2,-depth/2,f.L,bottom-prev,depth);
 let last=0;
 for(let ci=0;ci<cols.length;ci++){const [x,w]=cols[ci];const start=x-w/2,end=x+w/2;box(f,wall,(last+start)/2,bottom+h/2,-depth/2,start-last,h,depth);
  const k=opts.dusk&&((ri*11+ci*5+Math.round(f.L))%7===0)?m.glassWarm:(ri+ci)%3===0?m.glassDark:m.glass;
  pane(f,x,bottom,w,h,k,depth);last=end;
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
}
function archRow(f,xs,base,w,h,top){
 const {m}=current,r=w/2,spring=base+h-r,wall=m.granite,depth=.62;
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
export function createHeritage(scene,{texturePath=null,baseline=false}={}){
 current={m:materials(texturePath),batch:new Map()};const {m}=current;
 for(const b of source.buildings){
  const ring=b.ring.map(([e,s])=>worldEN(e,s)),center=ring.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/ring.length);
  const peace=b.id==='177998986',customs=b.id==='178407318',bank=b.id==='177995050';
  const faces=ring.map((a,i)=>face(a,ring[(i+1)%ring.length],center));
  let east=peace?faces[6]:null;
  if(customs){east=face(ring[6],ring[9],center);faces.splice(6,3,east);}
  const h=peace?41.2:customs?40:bank?63:b.height+3;
  if(baseline){solid(ring,h,m.background);continue;}
  solid(ring,h-.05,m.shadow,0,.89);
  // Solid shadow backing is inset behind the recessed fenestration. Ground and rooftop remain closed.
  for(const f of faces){
    if(f===east&&peace)peaceFront(f);
    else if(f===east&&customs)customsFront(f);
    else generic(f,h);
  }
  solid(ring,.36,m.roof,h-.32,.985);
  if(bank){const top=ring.map(v=>center.clone().lerp(v,.52));solid(top,5.4,m.limestone,h,.97);}
 }
 const group=new T.Group();group.name='heritage-geometry';
 for(const [m,list] of current.batch){const merged=mergeGeometries(list,false);if(!merged)throw Error('geometry merge failed');const o=new T.Mesh(merged,m);o.castShadow=true;o.receiveShadow=true;group.add(o);for(const g of list)g.dispose();}
 scene.add(group);current=null;return group;
}
