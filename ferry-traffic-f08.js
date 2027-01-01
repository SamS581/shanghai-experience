import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {F08,trafficPose,shoreBounds,trafficAudit} from './ferry-traffic-f08-domain.js';
const mk=(name,color,roughness=.65,metalness=.1,extras={})=>new T.MeshStandardMaterial({name,color,roughness,metalness,...extras});
const palette={
 red:mk('F08 dull antifouling',0x783c28,.88,.1),dark:mk('F08 weathered dark marine steel',0x242b2c,.84,.35),teal:mk('F08 weathered green-grey steel',0x334643,.79,.36),deck:mk('F08 worn grey painted deck',0x68706d,.86,.16),rust:mk('F08 oxide coaming edge',0x6a4835,.92,.16),white:mk('F08 aged off-white superstructure',0xc2c5bd,.71,.12),black:mk('F08 rubber and shaded panel',0x151d20,.88,.06),
 glass:mk('F08 dark marine glazing',0x304048,.22,.35,{envMapIntensity:.85}),trim:mk('F08 weathered painted rails',0x717e7a,.64,.26),tarp:mk('F08 muted tied canvas cover',0x626e64,.96,.0),sand:mk('F08 grey coarse bulk stone',0x969184,.99,0),metal:mk('F08 cleat zinc-grey',0x67696b,.47,.6)
};
function grimeTexture(){
 const n=128,a=new Uint8Array(n*n*4);let seed=17031;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   seed=(Math.imul(seed,1664525)+1013904223)|0;let noise=(seed>>>8)/16777216,low=.5+.24*Math.sin(x*.17+2*Math.sin(y*.08))+.12*Math.sin(y*.39+x*.07),v=Math.floor(142+35*noise+38*low);a.set([v,v,v-3,255],(y*n+x)*4);
 }
 let tx=new T.DataTexture(a,n,n);tx.colorSpace=T.SRGBColorSpace;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.needsUpdate=true;return tx;
}
const dirt=grimeTexture();for(let key of ['dark','teal','red','rust','deck','white','sand','tarp']){palette[key].map=dirt;palette[key].needsUpdate=true}
const M=palette;
function mesh(g,geo,mat,name,x=0,y=0,z=0){let m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=false;g.add(m);return m}
function box(g,n,x,y,z,w,h,d,m){return mesh(g,new T.BoxGeometry(w,h,d),m,n,x,y,z)}
function cyl(g,n,x,y,z,r,h,m,r2=r){return mesh(g,new T.CylinderGeometry(r2,r,h,10),m,n,x,y,z)}
function link(g,name,a,b,r,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=mesh(g,new T.CylinderGeometry(r,r,v.length(),6),m,name);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function surface(g,name,verts,uv,indices,m){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(verts,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals();return mesh(g,geom,m,name)}
// The broad cargo body has curved bows and stern; waterline and sheer increase
// continuously. Stations are an authored representative hull, not surveyed.
function stations(v){const J=[[-.5,.04,.48],[-.485,.24,.31],[-.455,.56,.14],[-.413,.86,.05],[-.35,.98,0],[-.22,1,0],[.22,1,0],[.35,.97,0],[.43,.88,.05],[.478,.59,.13],[.5,.25,.2]];return J.map(([z,w,y])=>({z:v.length*z,w:v.beam*w/2,deck:v.freeboard+y}))}
function hull(g,v){
 const sec=stations(v),paint=v.variant==='open'?M.dark:M.teal;
 const layers=[[-v.draft,.46],[-v.draft*.66,.82],[-.12,.99],[.03,1],[.22,1],[null,.99]];
 // Quad strips both sides, with true end closures.
 for(let l=0;l<layers.length-1;l++){
  let a=[],u=[],ix=[];for(let s of [-1,1])for(let i=0;i<sec.length;i++){
    const q=sec[i];
    for(let k of [l,l+1]){let [y,w]=layers[k];a.push(s*q.w*w,y===null?q.deck:y,q.z);u.push((q.z+v.length/2)/6,k*.5);}
    if(i>0){let j=(s>0?sec.length*2:0)+2*(i-1);if(s<0)ix.push(j,j+2,j+1,j+1,j+2,j+3);else ix.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  const mat=(l<2?M.red:l===2?M.rust:paint);surface(g,'F08 continuous shaped hull '+l,a,u,ix,mat);
 }
 for(let q of [sec[0],sec.at(-1)]){let a=[],u=[],ix=[];for(let j of [-1,1])for(let k=0;k<layers.length;k++){let [y,w]=layers[k];a.push(j*q.w*w,y===null?q.deck:y,q.z);u.push(j,k);}
  let n=layers.length;for(let k=0;k<n-1;k++)ix.push(k,k+1,k+n,k+1,k+n+1,k+n);
  let capMat=paint.clone();capMat.side=T.DoubleSide;surface(g,'F08 hull end closure',a,u,ix,capMat);}
 // actual horizontal deck outside the hold; deck ring follows hull stations and
 // central hatch opening. Mesh is double sided solely for precise top/bottom.
 const hx=v.beam*.33,z0=-v.length*.29,z1=v.length*.23,co=.72,deck=M.deck.clone();deck.side=T.DoubleSide;
 for(let i=1;i<sec.length;i++){
  const a=sec[i-1],b=sec[i],cuts=[a.z,...[z0,z1].filter(z=>z>a.z&&z<b.z),b.z];
  for(let k=1;k<cuts.length;k++){
   let l=cuts[k-1],r=cuts[k],at=z=>{let f=(z-a.z)/(b.z-a.z);return {w:a.w+(b.w-a.w)*f,deck:a.deck+(b.deck-a.deck)*f}};
   let L=at(l),R=at(r),inside=(l+r)/2>z0&&(l+r)/2<z1,lim=inside?hx:0;
   for(let s of [-1,1])surface(g,'F08 real deck ring',[s*lim,L.deck,l,s*L.w,L.deck,l,s*lim,R.deck,r,s*R.w,R.deck,r],[0,l/4,1,l/4,0,r/4,1,r/4],[0,2,1,1,2,3],deck);
  }
 }
 // The hold is physically recessed, with steel coaming and an internal load.
 const h=v.freeboard+co,y=v.freeboard+.26,depth=z1-z0;
 for(let s of [-1,1]){
  box(g,'F08 thick hold coaming',s*hx,v.freeboard+co/2,(z0+z1)/2,.18,co,depth,M.dark);
  box(g,'F08 coaming worn lip',s*hx,h,(z0+z1)/2,.26,.12,depth+.2,M.rust);
  box(g,'F08 inner hold wall',s*(hx-.085),v.freeboard-.52,(z0+z1)/2,.13,1.05,depth,M.dark);
 }
 for(let z of [z0,z1]){
  box(g,'F08 closed longitudinal coaming',0,v.freeboard+co/2,z,hx*2,co,.18,M.dark);
  box(g,'F08 coaming top flange',0,h,z,hx*2+.2,.12,.27,M.rust);
 }
 box(g,'F08 lower hold bed',0,v.freeboard-.65,(z0+z1)/2,hx*2-.25,.12,depth-.2,M.dark);
 if(v.variant==='open'){
   // physically undulating aggregate heap instead of flat painted rectangle.
   let a=[],u=[],ix=[],N=18,K=40,amp=.72;
   for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){let x=-hx+.20+(hx*2-.4)*i/N,z=z0+.30+(depth-.60)*j/K,y=v.freeboard-.22+amp*Math.sin(i/N*Math.PI)**.72*Math.sin(j/K*Math.PI)**.63+.08*Math.sin(i*3.23+j*7.19)+.05*Math.cos(j*2.7-i);a.push(x,y,z);u.push(x*1.1,z*1.1);if(j&&i){let q=j*(N+1)+i;ix.push(q,q-N-2,q-1,q,q-N-1,q-N-2);}}
   surface(g,'F08 covered-in-hold actual aggregate geometry',a,u,ix,M.sand);
 }else{
   // Tarpaulin bridging each transverse hatch bow. Tied knots and folded seams,
   // low silhouette like a true canvas-covered inland hold.
   let N=24,K=65,a=[],u=[],ix=[];
   for(let j=0;j<=K;j++)for(let i=0;i<=N;i++){let x=(-hx-.04)+(hx*2+.08)*i/N,z=z0+depth*j/K,y=h-.02+.30*Math.sin(i/N*Math.PI)+.035*Math.cos(z*2.8)+.015*Math.sin(i*2.0+j*.8);a.push(x,y,z);u.push(x/2,z/2);if(j&&i){let q=j*(N+1)+i;ix.push(q,q-N-2,q-1,q,q-N-1,q-N-2);}}
   surface(g,'F08 arched weathered canvas hatch cover',a,u,ix,M.tarp);
   for(let z=z0+.5;z<z1;z+=2.1)for(let s of [-1,1])link(g,'F08 tied hatch cover strap',[s*hx,h,z],[s*(hx+.15),y-.05,z+.18],.019,M.black);
 }
 // longitudinal bulwarks and deck rails, real posts with three spans.
 for(let s of [-1,1]){
  for(let i=1;i<sec.length;i++){let a=sec[i-1],b=sec[i],v1=[s*a.w*.98,a.deck+.31,a.z],v2=[s*b.w*.98,b.deck+.31,b.z];link(g,'F08 bulwark rolled sheer',v1,v2,.065,M.trim);link(g,'F08 lower sheer strip',[v1[0],v1[1]-.23,v1[2]],[v2[0],v2[1]-.23,v2[2]],.087,paint);}
  // compact bow and aft rails between stations.
  for(let i of [1,2,3,7,8,9]){let a=sec[i];cyl(g,'F08 deck rail stanchion',s*a.w*.89,a.deck+.5,a.z,.034,1.0,M.trim)}
  for(let i of [1,2,7,8]){let a=sec[i],b=sec[i+1];for(let h of [.48,.93])link(g,'F08 deck guard tube',[s*a.w*.89,a.deck+h,a.z],[s*b.w*.89,b.deck+h,b.z],.022,M.trim)}
 }
}
function bridge(g,v){
 const beam=v.beam,w=beam*.68,d=v.length*.115,z=v.length*.342,y=v.freeboard,wall=M.white;
 // cabin foundation, recessed window frames and separate metal roof around
 // individually recessed panes. Wheelhouse does not have a solid slab over glass.
 box(g,'F08 cabin base',0,y+.54,z,w,1.08,d,wall);
 box(g,'F08 cabin lower charcoal gasket',0,y+1.10,z,w+.02,.12,d+.02,M.dark);
 const camY=y+1.88,bottom=y+1.14,top=y+2.55,front=z-d/2,rear=z+d/2,side=w/2;
 // slanted front superstructure via glazing panels between physical mullions.
 for(let zz of [front,rear]){
  let s=zz===front?-1:1;
  for(let i=0;i<5;i++){let xx=-w/2+w*(i+.5)/5;box(g,'F08 separate wheelhouse pane',xx,camY,zz-s*.045,w/5-.085,1.24,.045,M.glass);box(g,'F08 vertical painted mullion',-w/2+i*w/5,camY,zz,.075,1.40,.10,wall)}
  box(g,'F08 edge mullion',w/2,camY,zz,.075,1.4,.10,wall);
  for(let i=0;i<3;i++){let xx=(i-1)*w*.19;link(g,'F08 windscreen wiper',[xx,camY-.44,zz+s*.06],[xx+.19,camY+.13,zz+s*.06],.018,M.black);}
 }
 for(let s of [-1,1])for(let i=0;i<4;i++){let zz=front+d*(i+.5)/4;box(g,'F08 side glazing',s*(side-.045),camY,zz,.045,1.24,d/4-.09,M.glass);box(g,'F08 glazed side frame',s*side,camY,front+d*i/4,.10,1.4,.075,wall)}
 box(g,'F08 wheelhouse lintel',0,top,z,w+.10,.16,d+.08,wall);box(g,'F08 weathered lifted roof',0,top+.18,z,w+.48,.19,d+.55,M.deck);
 const foreDeck=-v.length*.424,aft=v.length*.434;
 for(let zz of [foreDeck,aft])for(let s of [-1,1]){cyl(g,'F08 mooring bollard',s*beam*.26,y+.32,zz,.17,.48,M.metal);cyl(g,'F08 bollard head',s*beam*.26,y+.57,zz,.23,.095,M.dark)}
 cyl(g,'F08 working deck winch',0,y+.35,foreDeck,.35,.60,M.dark);let spool=cyl(g,'F08 anchor winch spool',0,y+.42,foreDeck,.38,1.16,M.metal);spool.rotation.z=Math.PI/2;
 // raised ventilators, antenna and lamp mast (visual appearance, not specification).
 for(let s of [-1,1]){cyl(g,'F08 engine exhaust/vent stack',s*w*.29,y+2.0,rear+.58,.14,1.7,M.dark);cyl(g,'F08 vent cap',s*w*.29,y+2.88,rear+.58,.205,.12,M.metal);}
 let my=top+.23,mastZ=z-.24;cyl(g,'F08 single radio mast',0,my+1.18,mastZ,.055,2.4,M.trim);
 link(g,'F08 mast stay',[-w*.36,my,mastZ],[0,my+1.6,mastZ],.018,M.trim);link(g,'F08 mast stay',[w*.36,my,mastZ],[0,my+1.6,mastZ],.018,M.trim);
 box(g,'F08 compact radar assembly',0,my+1.88,mastZ,1.25,.12,.15,M.white);
 cyl(g,'F08 antenna whip',.35,my+1.95,mastZ+.3,.018,1.8,M.dark);
 // Small self-emissive navigational lamps. Arcs are masked at runtime against
 // the observer; no fake emphatic bloom or invented ship name/identity.
 const lamps=[];
 function light(x,yy,zz,kind,color,az,half,r=.095){
  box(g,'F08 '+kind+' lamp dark shield',x,yy,zz,.25,.24,.23,M.dark);
  const c=new T.Color(color).multiplyScalar(3.2),l=mesh(g,new T.SphereGeometry(r,12,8),new T.MeshBasicMaterial({color:c,toneMapped:true}),kind,x,yy+.035,zz+(kind==='stern white'?.13:kind==='mast white'?-.13:0));lamps.push({l,az,half});
 }
 light(-w/2-.09,camY+.28,front+.06,'port red',0xff3425,-56.25,56.25);
 light(w/2+.09,camY+.28,front+.06,'starboard green',0x64ff7d,56.25,56.25);
 light(0,my+1.58,mastZ,'mast white',0xffead5,0,112.5,.11);
 light(0,y+.94,v.length*.482,'stern white',0xffe6c6,180,67.5,.09);
 // observer-independent very low cabin light, not lit orange window walls.
 const cabinLamp=new T.MeshBasicMaterial({color:0x9d8b63,toneMapped:true});box(g,'F08 subtle recessed cabin deck light',w*.45,y+1.08,rear-.16,.045,.11,.24,cabinLamp);return lamps;
}
function buildCargo(v){
 const g=new T.Group();g.name='F08 '+v.id+' representative physical cargo vessel';hull(g,v);let lamps=bridge(g,v);
 // Bake static model parts to material batches. Keep directional light bulbs
 // independently visible for the observer; no scene-level draw multiplication.
 const keep=new Set(lamps.map(i=>i.l)),by=new Map();
 for(let o of [...g.children]){if(!o.isMesh||keep.has(o))continue;o.updateMatrix();let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(o.matrix);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(geo);g.remove(o);o.geometry.dispose();}
 for(let [m,a] of by){let geo=mergeGeometries(a,false);if(!geo)throw Error('F08 material batch failure');mesh(g,geo,m,'F08 material batch: '+m.name);a.forEach(k=>k.dispose());}
 return {g,lamps};
}
// Persistent wake: world-space ribbon sample at the vessel's past position,
// fading according to age. Two faint diverging crests and a narrow, turbulent
// central propwash imitate the actual electric commuter/cargo imagery broadly.
const wakeShader={
 vertexShader:`attribute float alphaWeight; varying vec2 uv0;varying float a0; varying vec3 wp;void main(){uv0=uv; a0=alphaWeight; wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 uv0;varying float a0;varying vec3 wp;uniform vec3 tint;uniform float wing;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}void main(){float a=sin(uv0.x*3.14159265);float t=n(wp.xz*1.7)+.40*n(wp.xz*7.0);float ribbon=mix(smoothstep(.15,.83,t),pow(max(0.,sin(uv0.y*150.+n(wp.xz*.6)*4.)),1.6),wing*.32);float mask=pow(max(0.,a),1.1)*a0*ribbon;gl_FragColor=vec4(tint,mask);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`
};
function makeWake(v,kind){
 const N=48,P=new Float32Array((N+1)*6),A=new Float32Array((N+1)*2),uv=[],idx=[];
 for(let i=0;i<=N;i++){uv.push(0,i/N,1,i/N);if(i){let j=i*2;idx.push(j-2,j,j-1,j-1,j,j+1)}}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('alphaWeight',new T.BufferAttribute(A,1).setUsage(T.DynamicDrawUsage));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(idx);
 const material=new T.ShaderMaterial({...wakeShader,uniforms:{tint:{value:new T.Color(kind===0?0xcbd6cf:0xafc4bf)},wing:{value:kind===0?0:1}},transparent:true,depthWrite:false,side:T.DoubleSide});
 let m=new T.Mesh(geometry,material);m.name='F08 persistent '+(kind?'diverging crest':'propwash');m.frustumCulled=false;m.renderOrder=5;
 function update(t,waterY){for(let i=0;i<=N;i++){
  let age=i/N*20,p=trafficPose(v,t-age),behind=v.length/2+1.1,dx=Math.sin(p.yaw),dz=Math.cos(p.yaw),nx=Math.cos(p.yaw),nz=-Math.sin(p.yaw),div=kind?kind*(v.beam*.32+age*p.speed*.29):0,half=kind?(0.12+age*.035):(v.beam*.12+age*.11),alpha=(kind?.23:.58)*Math.min(1,age*.95+.22)*Math.pow(1-i/N,1.30);
  let e=p.en[0]-dx*behind+nz*0,s=p.en[1]-dz*behind;let b=shoreBounds(s);if(!b||e<b[0]+16||e>b[1]-16)alpha=0;
  for(let side of [-1,1]){let j=i*2+(side>0?1:0),x=p.x+dx*behind-nx*(div+side*half),z=p.z+dz*behind-nz*(div+side*half);P.set([x,waterY+.025+Math.abs(kind)*.005,z],j*3);A[j]=alpha;}
 }geometry.attributes.position.needsUpdate=true;geometry.attributes.alphaWeight.needsUpdate=true;}
 return {m,update};
}
export function createF08Traffic({enabled=true}={}){
 const group=new T.Group();group.name='F08 authored Huangpu longitudinal traffic';group.visible=enabled;
 const ships=enabled?F08.traffic.map(v=>{let o=buildCargo(v),w=[-1,0,1].map(k=>makeWake(v,k));group.add(o.g,...w.map(k=>k.m));return {...o,w,v}}):[];
 const observer=new T.Vector3();
 function update(seconds,waterY,viewPosition=null){
  for(const s of ships){let p=trafficPose(s.v,seconds);s.g.position.set(p.x,waterY+.035*Math.sin(seconds*.79+s.v.length),p.z);s.g.rotation.set(.004*Math.sin(seconds*.94),p.yaw,.008*Math.sin(seconds*.64+s.v.length),'YXZ');s.w.forEach(w=>w.update(seconds,waterY));
   if(viewPosition){s.g.updateMatrixWorld(true);observer.copy(viewPosition);s.g.worldToLocal(observer);let az=Math.atan2(observer.x,-observer.z)*180/Math.PI;for(let l of s.lamps){let d=Math.abs(((az-l.az+540)%360)-180);l.l.visible=d<=l.half;}}
  }
 }
 return {group,update,poses:seconds=>F08.traffic.map(v=>trafficPose(v,seconds)),audit:trafficAudit,ships};
}
