import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {F04 as D} from './ferry-f04-domain.js';
import {ferryTerminalPose} from './bund-frame.js';

// Contemporary Shanghai Ferry 11 study, not surveyed CAD. Vessel -Z is forward,
// upper passenger deck local Y=0, lower floor -2.72m. A separate side-board
// interface is required; the earlier F01 end gates are NOT copied.
export function crossingF04(t){
 let f=ferryTerminalPose(t),u=Math.max(0,Math.min(1,t));
 // Authored center offset to keep real geographic centerline and span. No
 // assertion about the actual side berth/turning maneuver.
 let inset=13.5*(1-2*u*u*(3-2*u));
 return {x:f.world[0]+Math.sin(f.heading)*inset,z:f.world[2]-Math.cos(f.heading)*inset,yaw:-f.heading};
}
const paint=(color,roughness=.42,metalness=.1,options={})=>new T.MeshStandardMaterial({color,roughness,metalness,...options});
function makeTex(w,h,draw,srgb=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
 let t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function deckTexture(){
 const tex=makeTex(768,768,g=>{
  let rand=rng(128),n=8;
  g.fillStyle='#827467';g.fillRect(0,0,768,768);
  for(let i=0;i<n;i++){
   let x=i*96;
   let r=131+Math.round(rand()*28),b=Math.round(r*.79);
   let gr=g.createLinearGradient(x,0,x+96,0);gr.addColorStop(0,'rgb('+(r-14)+','+Math.round(r*.87)+','+(b-10)+')');gr.addColorStop(.24,'rgb('+r+','+Math.round(r*.90)+','+b+')');gr.addColorStop(.96,'rgb('+(r+8)+','+Math.round(r*.94)+','+(b+6)+')');g.fillStyle=gr;g.fillRect(x+2,0,93,768);
   g.fillStyle='#4d4640';g.fillRect(x,0,3,768);g.fillStyle='#af9c87';g.fillRect(x+4,0,1,768);
   for(let j=0;j<280;j++){g.fillStyle=rand()<.48?'#3e2e1f1c':'#f1dfbf22';let q=x+6+rand()*84,y=rand()*768;g.fillRect(q,y,.5+rand()*1.3,4+rand()*80);}
   let y=96*(i%3)+96;for(;y<768;y+=383){g.fillStyle='#564b40';g.fillRect(x+4,y,92,2);g.fillStyle='#c2b19b99';g.fillRect(x+4,y+2,92,1);}
  }
 });tex.repeat.set(1,1);
 let rough=makeTex(256,256,g=>{g.fillStyle='#a8a8a8';g.fillRect(0,0,256,256);let r=rng(97);for(let i=0;i<18000;i++){let k=Math.round(r()*44+132);g.fillStyle='rgb('+k+','+k+','+k+')';g.fillRect(r()*256,r()*256,1,5)}} ,false);
 let bump=makeTex(512,512,g=>{g.fillStyle='#bbb';g.fillRect(0,0,512,512);let r=rng(131);for(let i=0;i<8;i++){g.fillStyle='#666';g.fillRect(i*64,0,2,512);for(let j=0;j<150;j++){g.fillStyle=r()<.5?'#9999':'#ddd8';g.fillRect(i*64+3+r()*58,r()*512,1,5+r()*40)}}},false);
 return paint(0xffffff,.69,.03,{map:tex,bumpMap:bump,bumpScale:.007,roughnessMap:rough});
}
function cabinTexture(){
 const map=makeTex(384,384,g=>{let r=rng(54);g.fillStyle='#a7aaa7';g.fillRect(0,0,384,384);for(let i=0;i<30000;i++){let k=Math.round(145+r()*55);g.fillStyle='rgba('+k+','+k+','+k+',.25)';g.fillRect(r()*384,r()*384,1+r()*1.7,1+r()*1.7)}g.strokeStyle='#7e827f88';g.lineWidth=.9;g.strokeRect(0,0,384,384)});
 return paint(0xffffff,.72,.03,{map,bumpMap:map,bumpScale:.008});
}
function matKit(){
 let parts=new Map(),root=new T.Group();
 function add(m,g,x=0,y=0,z=0,q=null){
   if(g.index)g=g.toNonIndexed();if(q)g.applyQuaternion(q);g.translate(x,y,z);
   // All merged meshes have position+normal+uv. Preserve original UV charts.
   if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
   if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g);
 }
 function slab(m,x,y,z,w,h,d,r=0){add(m,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.45,h*.45,d*.45)):new T.BoxGeometry(w,h,d),x,y,z)}
 function pipe(m,a,b,r=.027){let v=new T.Vector3(...b).sub(new T.Vector3(...a));if(v.length()<1e-7)return;add(m,new T.CylinderGeometry(r,r,v.length(),10),...a.map((n,i)=>(n+b[i])/2),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));}
 function finish(){for(let [m,gs] of parts){let mesh=new T.Mesh(mergeGeometries(gs,false),m);mesh.name=m.name||'F04 authored part';mesh.castShadow=!m.transparent;mesh.receiveShadow=!m.transparent;root.add(mesh)}return root}
 return {add,slab,pipe,finish};
}
function rrPath(w,h,r,cx=0,cy=0,Type=T.Shape){
 let p=new Type(),x=cx-w*.5,y=cy-h*.5; r=Math.min(r,w*.5,h*.5);
 p.moveTo(x+r,y);p.lineTo(x+w-r,y);p.quadraticCurveTo(x+w,y,x+w,y+r);p.lineTo(x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);p.lineTo(x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);p.lineTo(x,y+r);p.quadraticCurveTo(x,y,x+r,y);return p;
}
function panelGeometry(w,h,r,holes=[],depth=.07){
 const p=rrPath(w,h,r);for(const q of holes)p.holes.push(rrPath(q.w,q.h,q.r,q.u,q.v,T.Path));return new T.ExtrudeGeometry(p,{depth,bevelEnabled:false,curveSegments:12});
}
const QY=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2);
const QX=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
function deckGeom(w,l,r,holes=[]){
 let shape=rrPath(w,l,r);for(let h of holes)shape.holes.push(rrPath(h.w,h.l,h.r,h.x,-h.z,T.Path));
 let g=new T.ShapeGeometry(shape,20);g.rotateX(-Math.PI/2);let p=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/1.44,p.getZ(i)/3.3);g.computeVertexNormals();return g;
}
function borderPoints(w,l,r,N=20){
 let s=rrPath(w,l,r),a=s.getPoints(N);a.pop();return a.map(v=>[v.x,v.y]);
}
function loft(m,kit,y0,y1,w0,l0,r0,w1,l1,r1){
 let a=borderPoints(w0,l0,r0),b=borderPoints(w1,l1,r1);if(a.length!==b.length)throw Error('loft profile topology');
 let pos=[],uv=[];
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;let p=[a[i][0],y0,a[i][1]],q=[b[i][0],y1,b[i][1]],s=[b[j][0],y1,b[j][1]],t=[a[j][0],y0,a[j][1]];pos.push(...p,...q,...s,...p,...s,...t);for(let k=0;k<6;k++)uv.push((i+(k===2||k===4||k===5?1:0))/a.length,k===1||k===2||k===4?1:0)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();kit.add(m,g);
}
function labelTex(text,sub='',color='#b12a21',bg='#ede9df'){
 return makeTex(1024,256,g=>{g.fillStyle=bg;g.fillRect(0,0,1024,256);g.textAlign='center';g.fillStyle=color;g.font='600 106px "Noto Sans CJK SC", sans-serif';g.fillText(text,512,125,985);if(sub){g.font='600 41px sans-serif';g.fillText(sub,512,199,970)}})
}
export function buildContemporaryF04(){
 const k=matKit(),{add,slab,pipe}=k;
 const white=paint(0xd3d9d4,.52,.11),roof=paint(0xe0e2d9,.51,.08),orange=paint(0xe44018,.40,.07),rubber=paint(0x252928,.85,.02),deck=deckTexture(),cabin=cabinTexture(),steel=paint(0x9ca5a6,.27,.68),trim=paint(0x182726,.56,.14),seat=paint(0xc65b2c,.52,.02),seatEdge=paint(0x8e452a,.60,.02),light=paint(0xf9f1d8,.45,.0,{emissive:0xffe6bc,emissiveIntensity:2.05}),blue=paint(0x207c9e,.4,.06),
 glass=paint(0x346065,.19,.14,{transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide}),skyGlass=paint(0x4c879c,.15,.02,{transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide});
 Object.entries({white,roof,orange,rubber,deck,cabin,steel,trim,seat,seatEdge,light,glass,skyGlass}).forEach(([n,m])=>m.name='F04 '+n);
 // Rounded bilge and marked waterline. The draft is measured; sectional
 // shape and details are visually inferred. This is not naval architecture CAD.
 loft(rubber,k,-5.12,-4.76,8.3,24.5,2.4,9.3,25.6,2.6);
 loft(orange,k,-4.76,-3.12,9.3,25.6,2.6,10.6,27.0,2.30);
 loft(white,k,-3.12,-2.72,10.6,27,2.30,10.55,26.9,2.3);
 loft(rubber,k,-3.67,-3.53,10.57,26.95,2.3,10.6,27.0,2.3);
 loft(rubber,k,-3.42,-3.31,10.6,27.0,2.3,10.6,27.0,2.3);
 // Lower forward and aft solid steel bulwarks from the actual exterior
 // reference, interpreted following the rounded ends. Thin top cap and rub rail.
 const lowerRing=borderPoints(10.43,26.67,2.27,20);
 for(let i=0;i<lowerRing.length;i++){
   let a=lowerRing[i],b=lowerRing[(i+1)%lowerRing.length];
   if(Math.min(Math.abs(a[1]),Math.abs(b[1]))<10.40)continue;
   if(a[1]*b[1]<0)continue;
   const length=Math.hypot(a[0]-b[0],a[1]-b[1]),angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
   if(length<.0001)continue;
   add(white,new T.BoxGeometry(.105,.69,length+.014),(a[0]+b[0])/2,D.lowerY+.345,(a[1]+b[1])/2,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle));
   pipe(white,[a[0],D.lowerY+.69,a[1]],[b[0],D.lowerY+.69,b[1]],.061);
 }
 // Lower main floor is fully supported; upper floor has a real stair aperture.
 const decks=new T.Group();const lower=new T.Mesh(deckGeom(10.44,26.66,2.30),cabin);lower.position.y=D.lowerY;lower.name='F04 lower native floor';lower.receiveShadow=true;decks.add(lower);
 const stair=D.stair,cut={w:stair.x1-stair.x0+.05,l:stair.z1-stair.z0+.02,r:.035,x:(stair.x0+stair.x1)/2,z:(stair.z0+stair.z1)/2};
 // Use a continuous realistic plank surface, with interior anti-slip vinyl slab
 // and actual hollow stair void. Interior flooring stops short of wall openings.
 const upper=new T.Mesh(deckGeom(10.44,26.66,2.3,[cut]),deck);upper.name='F04 upper native floor';upper.receiveShadow=true;decks.add(upper);
 slab(cabin,0,.012,.2,7.35,.025,14.7,.015);
 loft(orange,k,-.39,-.02,10.53,26.82,2.3,10.55,26.88,2.3);
 loft(white,k,-.52,-.39,10.43,26.7,2.3,10.53,26.82,2.3);
 // One physically rounded outer window with real frame and a thin glass pane.
 function windowPane(w,h,r,u,v,pos,rot=QY){
  add(trim,panelGeometry(w+.115,h+.115,r+.055,[{w:w-.045,h:h-.045,r:r-.02,u:0,v:0}],.072),...pos,rot);
  add(glass,new T.ShapeGeometry(rrPath(w-.08,h-.08,r-.045),12),...pos.map((x,i)=>x+(i===0&&rot===QY?-.033:i===2&&rot!==QY?.03:0)),rot);
  // Slim center divider shown in wide windows of the real vessel.
  if(w>2.65){if(rot===QY)slab(trim,pos[0]-.02,pos[1],pos[2],.067,h-.10,.032);else slab(trim,pos[0],pos[1],pos[2],.032,h-.10,.067)}
 }
 // Wall geometry along actual side window rhythm; true holes, not black rectangles.
 function sideWall(x,y0,z0,z1,height,windows,doors=[]){
  let mid=(z0+z1)/2,y=y0+height*.5;let holes=[...windows.map(p=>({w:p.w,h:p.h,r:p.r,u:p.z-mid,v:p.y-y})),...doors.map(p=>({w:p.w,h:p.h,r:p.r||.03,u:p.z-mid,v:p.y-y}))];
  add(white,panelGeometry(z1-z0,height,.12,holes,.07),x,y,mid,QY);
  for(let p of windows) windowPane(p.w,p.h,p.r,0,0,[x+(x>0?.034:-.045),p.y,p.z]);
  for(let d of doors){
   for(let f of [-1,1])slab(steel,x,d.y,d.z+f*d.w*.5,.13,d.h+.07,.04);
   slab(steel,x,d.y+d.h*.5,d.z,.13,.04,d.w);
  }
 }
 for(const s of [-1,1]){
  const lowerWins=[-8.5,-5.28,-2.62,2.68,5.4,8.35].map((z,i)=>({z,w:i===0||i===5?2.36:2.16,h:1.55,y:D.lowerY+1.40,r:.37}));
  sideWall(s*4.74,D.lowerY,-10.0,10.0,2.44,lowerWins,[{z:0,w:2.10,h:2.18,y:D.lowerY+1.15}]);
  // Wraparound upper observation cabin with central access door.
  let uw=[-5.67,-3.20,-.94,3.0,5.55].map((z,i)=>({z,w:i===0?2.65:2.22,h:1.43,y:1.50,r:.36}));
  sideWall(s*3.71,.03,-7.35,7.80,2.58,uw,[{z:1.0,w:1.48,h:2.25,y:1.175}]);
  // Lower side sliding leaf remains closed while crossing; show native
  // openings at dock for evidence, no F01 end-board assumption.
 }
 const gates=new T.Group(),gateSides={};
 for(let side of [-1,1]){let group=new T.Group();gateSides[side]=group;gates.add(group);
   let m=new T.Mesh(new RoundedBoxGeometry(.078,2.16,2.05,2,.035),white);m.position.set(side*4.72,D.lowerY+1.14,0);group.add(m);
   let gl=new T.Mesh(new RoundedBoxGeometry(.082,.95,1.52,2,.040),trim);gl.position.set(side*4.72,D.lowerY+1.48,0);group.add(gl);
   let gg=new T.Mesh(new RoundedBoxGeometry(.084,.86,1.41,2,.04),glass);gg.position.set(side*4.72,D.lowerY+1.48,0);group.add(gg);
 }
 function endwall(z,y0,w,h,panes,door=[]){let holes=[...panes.map(p=>({w:p.w,h:p.h,r:p.r,u:p.x,v:p.y-y0-h/2})),...door.map(p=>({w:p.w,h:p.h,r:.05,u:p.x,v:p.y-y0-h/2}))];add(white,panelGeometry(w,h,.10,holes,.085),0,y0+h/2,z);for(let p of panes)windowPane(p.w,p.h,p.r,0,0,[p.x,p.y,z-.04],null);}
 // Front lower broad panoramic wheel-like passenger windows and rounded ends.
 endwall(-10,D.lowerY,8.5,2.40,[-2.8,0,2.8].map(x=>({x,y:D.lowerY+1.48,w:2.65,h:1.42,r:.26})));
 endwall(10,D.lowerY,8.5,2.40,[{x:-3.1,y:D.lowerY+1.48,w:1.65,h:1.42,r:.3},{x:2.75,y:D.lowerY+1.48,w:2.3,h:1.42,r:.3}],[{x:-.86,y:D.lowerY+1.13,w:1.6,h:2.16}]);
 // Curved forward wheelhouse, separated from passenger navigation. Roof
 // is taller than the passenger canopy, with navigation mast above.
 for(const side of [-1,1]){
  sideWall(side*3.70,.03,-10.35,-7.35,3.34,[{z:-8.92,w:2.64,h:1.42,y:2.32,r:.25}]);
 }
 endwall(-10.32,.03,7.39,3.31,[-2.38,0,2.38].map(x=>({x,y:2.32,w:2.25,h:1.42,r:.18})));
 endwall(-7.35,.03,7.38,3.31,[{x:-2.2,y:2.3,w:1.8,h:.95,r:.25},{x:2.2,y:2.3,w:1.8,h:.95,r:.25}]);
 endwall(7.80,.03,7.4,2.58,[{x:-2.4,y:1.47,w:1.86,h:1.42,r:.36},{x:0,y:1.47,w:1.6,h:1.42,r:.32}],[{x:1.69,y:1.15,w:1.42,h:2.22}]);
 // Broad shallow overhanging real roof with transparent center skylight.
 // Perimeter lip and ceiling soffit are actual geometry.
 slab(roof,0,3.50,-8.70,8.60,.24,4.35,.115);
 // A roof rectangle cutout; remove interior slab from skylight region by using
 // actual roof strips rather than a solid beam. The bands cover only sides.
 // (opaque slab above was wheelhouse overlap strip; open central aperture next)
 // Replace wide solid passenger top by narrow physical strips.
 
 // For current root, upper canopy plane follows side and central skylight windows,
 // roof opening authored as a long rounded chart with individual panes.
 let rp=rrPath(8.54,16.3,.55);
 rp.holes.push(rrPath(3.62,10.78,.28,0,-.8,T.Path));
 let rg=new T.ExtrudeGeometry(rp,{depth:.15,bevelEnabled:true,bevelSegments:1,bevelSize:.08,bevelThickness:.05,curveSegments:10});rg.rotateX(-Math.PI/2);add(roof,rg,0,2.76,.45);
 for(let j=0;j<5;j++)slab(skyGlass,0,2.81,-3.36+j*2.08,3.58,.023,2.04);
 for(let z=-5.0;z<=5.4;z+=2.08){slab(white,0,2.70,z,3.72,.10,.10);slab(light,0,2.625,z,3.57,.026,.032)}
 for(let x of [-1.84,1.84])slab(white,x,2.71,0,.10,.12,10.8);
 for(let x of [-3.34,3.34])for(let z=-6.5;z<=7;z+=1.55){
   slab(light,x,2.61,z,.12,.028,1.33,.012);slab(white,x*.91,2.66,z,.06,.05,1.40);
 }
 // Upper roof tiled underside/ceiling rafters, lower cabin metal panel seams.
 for(let z=-9.5;z<=9.5;z+=1.3){if(z>7.1){slab(white,-3.25,-.14,z,2.83,.04,1.25);slab(white,2.32,-.14,z,4.55,.04,1.25);}else slab(white,0,-.14,z,9.37,.04,1.25);for(let x of [-2.9,2.9])slab(light,x,-.18,z,.13,.035,.92,.012)}
 // Rounded orange upholstered benches built as seats, padded backs and
 // integral painted side consoles. Repeated modules leave door areas open.
 function bench(x,y,z,len=1.55){
  slab(white,x,y+.23,z,.73,.46,len,.08);
  slab(seat,x,y+.49,z,.64,.14,len-.08,.07);
  slab(seat,x+Math.sign(x)*.25,y+.78,z,.145,.55,len-.075,.063);
  slab(seatEdge,x+Math.sign(x)*.20,y+.53,z,.04,.055,len-.12,.015);
  for(const a of [-1,1])slab(white,x,y+.42,z+a*(len*.5-.045),.76,.55,.09,.04);
  // Small actual power outlet console; unbranded geometry.
  slab(trim,x-Math.sign(x)*.31,y+.39,z+.51,.019,.08,.105,.012);
  for(let i=0;i<2;i++)slab(steel,x-Math.sign(x)*.325,y+.40,z+.48+i*.043,.018,.018,.028);
 }
 for(let s of [-1,1]){
  for(let z of [-5.7,-3.8,-1.7,3.0,5.2,6.8])bench(s*3.09,0,z,z===6.8?1.1:1.60);
  for(let z of [-8,-5.55,-3.1,3.25,5.55,7.75])bench(s*4.12,D.lowerY,z,1.67);
 }
 // Low main-deck history panels (visual language, no copied historical photos).
 const history=paint(0xffffff,.62,.03,{map:labelTex('百年轮渡','A CENTURY OF SHANGHAI FERRIES','#ab392c','#e9e5d4')});
 for(let side of [-1,1])for(let z of [-6.7,-4.25,3.8,6.6]){slab(trim,side*3.49,D.lowerY+.77,z,.09,1.57,.57,.035);slab(history,side*3.428,D.lowerY+.98,z,.025,.97,.50,.02);}
 // Stairwell has real treads, handrails and physical threshold.
 let steps=new T.Group();let stepL=(stair.z1-stair.z0)/stair.n,stepH=-D.lowerY/stair.n;
 for(let i=0;i<stair.n;i++){
   let y=D.lowerY+(i+1)*stepH,z=stair.z0+(i+.5)*stepL;
   let m=new T.Mesh(new T.BoxGeometry(stair.x1-stair.x0,stepH,stepL+.001),cabin);m.position.set((stair.x0+stair.x1)/2,y-stepH*.5,z);m.name='F04 stair tread '+i;m.receiveShadow=true;steps.add(m);
   slab(rubber,(stair.x0+stair.x1)/2,y+.003,z+stepL*.5-.019,stair.x1-stair.x0-.05,.006,.035);
 }
 for(let x of [stair.x0-.055,stair.x1+.055]){
   pipe(steel,[x,D.lowerY+1.13,stair.z0],[x,1.10,stair.z1],.034);
   for(let i=0;i<=4;i++){let f=i/4,z=stair.z0+(stair.z1-stair.z0)*f,y=D.lowerY*(1-f);pipe(steel,[x,y,z],[x,y+1.10,z],.028)}
   // Guard top aperture at both sides.
   pipe(steel,[x,1.10,stair.z0-.08],[x,1.10,stair.z1-.11],.026);
   for(let z of [stair.z0,stair.z0+1.2,stair.z0+2.42])pipe(steel,[x,0,z],[x,1.10,z],.028);
 }
 pipe(steel,[stair.x0-.06,1.10,stair.z0-.07],[stair.x1+.06,1.10,stair.z0-.07],.032);
 // Rounded stainless perimeter rails follow exact deck border, safe path.
 const ring=borderPoints(10.24,26.47,2.16,12);
 let rail=[];
 // Resample by arc; even post spacing and smooth corner sections.
 for(let j=0;j<ring.length;j++){let a=ring[j],b=ring[(j+1)%ring.length];let n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.64));for(let i=0;i<n;i++){let f=i/n;rail.push([a[0]*(1-f)+b[0]*f,a[1]*(1-f)+b[1]*f])}}
 let acc=0;
 for(let j=0;j<rail.length;j++){
  const a=rail[j],b=rail[(j+1)%rail.length],l=Math.hypot(a[0]-b[0],a[1]-b[1]);acc+=l;
  for(let y of [.22,.43,.65,.87,1.105])pipe(steel,[a[0],y,a[1]],[b[0],y,b[1]],y>1?.028:.014);
  if(acc>.73||j===0){pipe(steel,[a[0],.025,a[1]],[a[0],1.105,a[1]],.028);slab(steel,a[0],.03,a[1],.12,.06,.12,.017);acc=0;}
 }
 // Lifebuoys, deck drains, bollards, navigation lamps, door handles,
 // antenna and safety equipment; placement is approximate, not surveyed.
 for(let side of [-1,1]){
  const gasket=paint(0x9ca5a0,.65,.1);
  // Long shallow weld/finish junction visible in photo reference, kick-rail,
  // screw heads at rail posts and tiny drip trims under panoramic windows.
  for(let y of [.10,.19])slab(gasket,side*3.745,y,0,.013,.012,13.8);
  for(let z of [-7.15,-3.78,.22,1.77,4.23,7.56])slab(gasket,side*3.747,.42,z,.013,.64,.010);
  for(let z of [-5.67,-3.2,-.94,3.,5.55])slab(steel,side*3.762,.72,z,.047,.021,1.72,.005);
  for(let y of [-2.57,-2.47])for(let z of [-5.55,5.55])slab(gasket,side*4.775,y,z,.014,.010,9.0);
  // Stainless tie-down, equipment alcove and emergency marker.
  slab(white,side*3.695,1.26,7.41,.10,.46,.27,.016);
  slab(orange,side*3.756,1.26,7.41,.013,.34,.18,.012);
  slab(steel,side*3.70,2.52,7.56,.09,.08,.28,.014);
  for(let z of [-6.6,-4.5,2.52,6.44]){slab(steel,side*3.66,.25,z,.046,.09,.25,.016)}
 }
 // Discrete ceiling lamps, visible louvres and panel texture approximate
 // 2024 photographs. No copied source image.
 for(let z=-6.5;z<6.4;z+=2.6){
  for(let side of [-1,1]){
   slab(roof,side*2.85,2.61,z,.89,.075,.29,.025);
   for(let j=0;j<7;j++)slab(trim,side*2.85-j*.104+.31,2.566,z,.026,.008,.21);
   for(let j=0;j<3;j++)slab(steel,side*2.85,2.552,z-.09+j*.09,.78,.008,.019);
  }
 }
 for(let side of [-1,1])for(let z of [-8.7,6.9]){
  let rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/2);
  for(let i=0;i<8;i++)add(i%2?white:orange,new T.TorusGeometry(.32,.08,12,16,Math.PI/4).rotateZ(i*Math.PI/4),side*5.00,.86,z,rot);
  slab(white,side*4.96,.79,z-.39,.09,.13,.11);
 }
 for(let side of [-1,1])for(let z of [-11.2,11.3]){slab(rubber,side*3.48,.10,z,.26,.20,.33,.06);pipe(steel,[side*3.48,.19,z-.14],[side*3.48,.19,z+.14],.05);}
 for(let side of [-1,1]){
  for(let z=-11;z<=12;z+=2.1){slab(trim,side*4.65,.006,z,.075,.012,.19);for(let j=0;j<5;j++)slab(steel,side*4.65,.015,z-.07+j*.035,.073,.006,.010);}
  for(let z of [1.50,-.04])pipe(steel,[side*3.67,.9,z],[side*3.67,1.2,z],.022);
  slab(light,side*3.51,2.41,8.00,.27,.08,.12,.025);
 }
 // Original small brand-/name plate recreated manually, no source image.
 const name=paint(0xffffff,.50,.08,{map:labelTex('上海轮渡11','SHANGHAI FERRY 11')});
 add(name,new T.PlaneGeometry(3.2,.53),0,.87,-10.41,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI));
 add(name,new T.PlaneGeometry(3.35,.51),0,.90,10.12);
 for(let side of [-1,1])add(name,new T.PlaneGeometry(3.0,.48),side*3.77,2.94,5.69,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),side*Math.PI/2));
 slab(white,0,3.74,-8.48,1.5,.20,1.12,.09);pipe(steel,[0,3.72,-8.5],[0,5.29,-8.5],.038);
 pipe(steel,[-.82,4.53,-8.50],[.82,4.53,-8.50],.031);
 for(let s of [-1,1]){pipe(steel,[s*.76,4.53,-8.5],[s*.76,4.79,-8.5],.017);slab(s===1?orange:blue,s*.77,4.75,-8.5,.078,.11,.08,.02)}
 slab(roof,0,4.80,-8.5,1.26,.105,.22,.038);slab(light,0,5.18,-8.50,.075,.10,.075,.018);
 const vessel=k.finish();
 vessel.name='Shanghai Ferry 11 contemporary candidate F04';vessel.add(decks,steps,gates);
 for(let z of [-5.4,-1.8,2.0,5.8]){
  const l=new T.PointLight(0xffeddb,7.8,5.5,2);l.position.set(0,2.44,z);vessel.add(l);
  const a=new T.PointLight(0xfff0db,7.0,5.5,2);a.position.set(0,-.28,z);vessel.add(a);
 }
 for(let z of [-11.1,9.05]){const l=new T.PointLight(0xffe0b0,3.8,5.0,2);l.position.set(0,2.42,z);vessel.add(l)}
 return {vessel,decks,steps,gates,update(t,openSide=0){
  // Caller must explicitly align appropriate side; no automatic F01 seam.
  for(let side of [-1,1])gateSides[side].visible=!(side===openSide&&(t<=1e-5||t>=1-1e-5));
 }};
}
