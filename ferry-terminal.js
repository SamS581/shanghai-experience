import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {toWorld} from './bund-frame.js'
import {TERMINAL_ROUTES,terminalSource,HALLS,terminalFrame,frameEN,bridgeIsOpen,routeLength,sampleTerminal} from './terminal-route.js'
const vec=(x)=>new T.Vector3(...x),up=new T.Vector3(0,1,0)
const mat=(color,roughness=.65,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more})
const tex=(w,h,draw,isColor=true)=>{let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function rnd(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function surfaceMaps(kind){let n=512,w=n,h=n;const img=new Uint8ClampedArray(n*n*4),height=new Uint8ClampedArray(img.length),rough=new Uint8ClampedArray(img.length),r=rnd(712+kind.length),tileNoise=rnd(983),cells=[];for(let i=0;i<256;i++)cells.push(tileNoise());
 let base=kind==='stone'?[155,154,150]:kind==='beige'?[162,146,126]:kind==='panel'?[191,188,180]:kind==='metal'?[137,145,147]:kind==='tread'?[107,119,124]:[73,81,86];
 const cell=kind==='stone'||kind==='beige'?{nx:4,ny:6}:kind==='panel'?{nx:2,ny:4}:null;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let U=i/n,V=j/n,id=(j*n+i)*4,grain=(r()-.5)*18+(r()-.5)*9,large=2.7*Math.sin(U*18.31+Math.sin(V*9.4))+2*Math.sin(V*41.7),d=1,t=0;
  if(cell){let x=U*cell.nx,y=V*cell.ny;let a=Math.floor(y),b=Math.floor(x+(a%2)*.5),fx=(x+(a%2)*.5)%1,fy=y%1;d=Math.min(fx,1-fx,fy,1-fy);t=(cells[(a*17+b+32)%256]-.5)*13;if(d<.022){grain-=28;large-=20;}}
  else if(kind==='metal'){grain=(r()-.5)*5+3*Math.sin(i*.14)+(r()-.5)*2;large=1.6*Math.cos(V*12);}
  else if(kind==='tread'){let fx=(U*18)%1-.5,fy=(V*18)%1-.5;let u=(fx+fy)*.707,v=(fx-fy)*.707;if(Math.abs(u)<.25&&Math.abs(v)<.055){t=20;d=.9;}else d=.1;}
  for(let k=0;k<3;k++)img[id+k]=base[k]+grain+large+t;img[id+3]=255;
  let b=cell?(d<.022?83:145+(r()-.5)*9):kind==='tread'?70+d*130:130+(r()-.5)*17;for(let k=0;k<3;k++){height[id+k]=b;rough[id+k]=kind==='metal'?100+(r()-.5)*12:178+(r()-.5)*22};height[id+3]=rough[id+3]=255;
 }
 const tx=(a,c)=>tex(n,n,g=>g.putImageData(new ImageData(a,n,n),0,0),c);return {map:tx(img,true),bumpMap:tx(height,false),roughnessMap:tx(rough,false),bumpScale:kind==='panel'?.009:kind==='metal'?.002:kind==='tread'?.016:.014}
}
function makeMaterials(){const m={stone:mat(0xffffff,.82,0,surfaceMaps('stone')),beige:mat(0xffffff,.81,0,surfaceMaps('beige')),panel:mat(0xffffff,.65,.02,surfaceMaps('panel')),metal:mat(0xffffff,.43,.73,surfaceMaps('metal')),tread:mat(0xffffff,.72,.24,surfaceMaps('tread')),asphalt:mat(0xa0a5a8,.91,0,surfaceMaps('asphalt')),concrete:mat(0xb9b5ad,.9),dark:mat(0x303638,.74),black:mat(0x192022,.64),steel:mat(0x9ca5a5,.31,.83),frame:mat(0x4d565a,.5,.5),ivory:mat(0xc8ccca,.57,.23),blue:mat(0x1e4d7f,.4,.19),red:mat(0xb12e2f,.45,.2),orange:mat(0xee8032,.54),yellow:mat(0xb68f33,.73),rubber:mat(0x232627,.8),glass:mat(0x457289,.16,.5,{envMapIntensity:1.6}),darkglass:mat(0x3f585d,.22,.32,{envMapIntensity:1.2}),white:mat(0xe4e4df,.47),led:mat(0xeee7d2,.4,0,{emissive:0xffe6bc,emissiveIntensity:2.5}),grn:mat(0x2d8464,.45,0,{emissive:0x1d7f54,emissiveIntensity:.75}),grass:mat(0x456046,.92),track:mat(0x835148,.83),weathered:mat(0x756d62,.85),warning:mat(0xc2aa40,.66)};return m}
function worldKit(group){let batches=new Map();function add(m,g){if(g.index){let n=g.toNonIndexed();g.dispose();g=n}let a=batches.get(m)||[];a.push(g);batches.set(m,a)}function box(m,x,y,z,w,h,d,r=0){let g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d);if(m.bumpMap){let p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){if(Math.abs(n.getY(i))>.55)uv.setXY(i,(p.getX(i)+x)/2.4,(p.getZ(i)+z)/2.4);else uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i)+z:p.getX(i)+x)/2.4,(p.getY(i)+y)/2.4)}}g.translate(x,y,z);add(m,g)}
 function pipe(m,a,b,r=.028,sides=12){const A=vec(a),B=vec(b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),sides);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...A.clone().add(B).multiplyScalar(.5).toArray());add(m,g)}
 function finish(){for(let [m,a] of batches){if(!a.length)continue;let g=mergeGeometries(a);let mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);a.forEach(x=>x.dispose())}batches.clear()}
 return {box,pipe,add,finish}}
function localFrame(bank,deckY){const f=HALLS[bank],g=new T.Group();g.name=bank+' terminal architecture';g.position.set(...toWorld(...f.origin,deckY+.70));g.rotation.y=Math.atan2(f.forward[0],f.forward[1]);const k=worldKit(g);return {g,depth:f.depth,box:(m,x,y,z,w,h,d,r)=>k.box(m,x,y,-z,w,h,d,r),pipe:(m,a,b,r,s)=>k.pipe(m,[a[0],a[1],-a[2]],[b[0],b[1],-b[2]],r,s),add:k.add,finish:k.finish}}
function signTexture(cn,en,{blue=true,arrow='',small='',emblem=false}={}){return tex(1024,256,g=>{g.fillStyle=blue?'#19548e':'#262a2c';g.fillRect(0,0,1024,256);if(blue){g.fillStyle='#ed8735';g.fillRect(0,235,1024,21)}let x=512;if(emblem){g.fillStyle='#e7e4dc';g.fillRect(0,0,178,235);g.save();g.translate(89,105);g.fillStyle='#bf3234';g.beginPath();g.moveTo(-63,-28);g.lineTo(63,-28);g.quadraticCurveTo(49,31,0,46);g.quadraticCurveTo(-52,31,-63,-28);g.closePath();g.fill();g.fillRect(-6,-72,12,126);g.fillRect(-59,-51,118,12);g.fillStyle='#e7e4dc';g.beginPath();g.moveTo(-35,-15);g.lineTo(-8,24);g.lineTo(-8,-15);g.fill();g.beginPath();g.moveTo(35,-15);g.lineTo(8,24);g.lineTo(8,-15);g.fill();g.fillStyle='#258c73';for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(i*40-42,66);g.quadraticCurveTo(i*40,35,i*40+42,66);g.lineTo(i*40+42,77);g.quadraticCurveTo(i*40,53,i*40-42,77);g.fill()}g.restore();x=600;}
 const f='"Noto Sans CJK SC","Noto Sans CJK JP","Microsoft YaHei",sans-serif';g.textAlign='center';g.fillStyle=blue?'#f0efed':'#d28b52';g.font='600 91px '+f;g.fillText(cn,x,111,emblem?780:960);g.font='600 39px Arial';g.fillText(en,x,185,emblem?780:940);if(small){g.font='24px Arial';g.fillText(small,x,220,900)}if(arrow){g.textAlign='right';g.font='bold 62px Arial';g.fillText(arrow,1002,110)}},true)}
function addSign(f,cn,en,x,y,z,w,h,front=true,opts={}){let t=signTexture(cn,en,opts),m=mat(0xffffff,.43,0,{map:t,emissiveMap:t,emissive:0x888888,emissiveIntensity:.38});let p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,-z);if(!front)p.rotation.y=Math.PI;f.g.add(p);return p}
function screenTex(title,mode='ticket'){return tex(512,640,g=>{g.fillStyle='#15364b';g.fillRect(0,0,512,640);g.fillStyle='#288db0';g.fillRect(0,0,512,118);g.fillStyle='white';g.font='bold 31px Arial';g.fillText(title,25,48);g.font='20px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';g.fillText('上海轮渡 / Shanghai Ferry',25,87);g.fillStyle='#e0e8ec';g.fillRect(18,147,476,420);g.fillStyle='#20415b';g.font='bold 27px Arial';g.fillText(mode==='ticket'?'Dongjin Line':'Ferry information',36,192);g.font='23px "Noto Sans CJK SC",Arial';g.fillText('东金线   /   Ferry crossing',36,238);g.fillText('金陵东路 - 东昌路',36,277);g.font='25px Arial';g.fillText('¥ 2.00',36,342);g.fillStyle='#1f83a0';g.fillRect(42,386,425,65);g.fillStyle='#fff';g.textAlign='center';g.font='24px Arial';g.fillText('Languages / 语言',252,430);g.fillStyle='#738b9b';g.font='18px Arial';g.fillText('Illustrative visitor information',252,524);g.fillStyle='#31485c';g.fillRect(0,583,512,57)},true)}
function light(f,x,y,z,intensity=12,range=5){let l=new T.PointLight(0xffefd7,intensity,range,2);l.position.set(x,y,-z);f.g.add(l);return l}
function railing(f,m,x,a,b,h=1.02,step=1.5){for(let z=a;z<=b+.01;z+=step){f.pipe(m,[x,.04,z],[x,h,z],.04);f.box(m,x,.022,z,.15,.043,.15,.008)}for(let y of [.22,.48,.76,h])f.pipe(m,[x,y,a],[x,y,b],y===h?.04:.023)}
function gate(f,m,x,z,open,front=true){let dir=front?1:-1;for(let i of [-1,1]){let p=x+i*.73;f.box(m.steel,p,.48,z,.43,.96,1.14,.055);f.box(m.black,p,.93,z,.36,.15,.79,.035);f.box(m.dark,p,1.025,z-.31*dir,.31,.026,.29,.012);f.box(m.grn,p,1.05,z-.31*dir,.09,.014,.075,.009);f.box(m.dark,p,.71,z-.59*dir,.24,.31,.018,.008);f.box(open?m.grn:m.red,p,.57,z-.609*dir,.12,.064,.019,.012);}
 if(!open){f.box(m.ivory,x,.72,z,.98,.46,.085,.035);f.box(m.red,x,.72,z-.05*dir,.52,.16,.021,.013)}
 else {for(let side of [-1,1])f.box(m.darkglass,x+side*.49,.66,z+.14,.042,.53,.78,.024)}
}
function kiosk(f,m,x,z,front=true){let dir=front?-1:1;f.box(m.red,x,1.04,z,1.62,2.08,.51,.07);f.box(m.panel,x,1.05,z+dir*.27,1.51,1.93,.035,.02);f.box(m.black,x,1.24,z+dir*.303,1.23,1.25,.04,.05);let screen=new T.Mesh(new T.PlaneGeometry(1.08,1.10),new T.MeshStandardMaterial({map:screenTex('FERRY TICKETS'),emissiveMap:screenTex('FERRY TICKETS'),emissive:0x777777,emissiveIntensity:.85,roughness:.48}));screen.position.set(x,1.24,-(z+dir*.33));if(!front)screen.rotation.y=Math.PI;f.g.add(screen);f.box(m.black,x-.34,.51,z+dir*.32,.24,.13,.043,.016);f.box(m.metal,x+.33,.52,z+dir*.33,.28,.18,.06,.02);f.box(m.led,x,2.13,z,1.63,.18,.59,.056);addSign(f,'综合文旅服务站','TICKETS+',x,2.13,z+dir*.307,1.57,.22,front,{blue:false});}
function panelWall(f,m,x,y,z,w,h,d=.2){f.box(m.panel,x,y,z,w,h,d);for(let yy=y-h/2+.5;yy<y+h/2-.08;yy+=.51)f.box(m.dark,x,yy,z-d/2-.004,w,.009,.009);for(let xx=x-w/2+.95;xx<x+w/2-.08;xx+=1.02)f.box(m.weathered,xx,y,z-d/2-.004,.009,h,.009)}
function signMount(f,m,x,y,z,w,h,front=true){f.box(m.frame,x,y,z,w+.05,h+.05,.10,.01);return z+(front?-.056:.056)}
function buildWest(m,deckY){let f=localFrame('west',deckY),D=f.depth;
 // 2022 photograph: broad pale rectangular cassette fascia, continuous grey
 // recessed soffit with small round downlights, public gate right of cruise.
 f.g.add(meshQuad([[-15.5,-.77,15.5],[15.5,-.77,15.5],[-15.5,-.015,1.7],[15.5,-.015,1.7]],[0,2,1,1,2,3],m.stone,'sloping west forecourt'));f.box(m.stone,0,-.087,-.85,31,.15,1.7);f.box(m.stone,0,-.087,D/2,27,.15,D);f.box(m.panel,0,5.25,.14,31,3.8,.34);f.box(m.frame,0,3.43,-3.3,31,.24,7.0);f.box(m.metal,0,3.29,-3.3,31,.075,7.0);f.box(m.panel,0,5.40,D/2,31,.27,D+.1);f.box(m.panel,-15.25,2.85,D/2,2.0,5.7,D);f.box(m.panel,15.25,2.85,D/2,1.2,5.7,D);
 // Cassette facade, 1.05×.51 m panel joints, dark drip trim and soffit seams.
 for(let y=3.68;y<7.0;y+=.51)f.box(m.frame,0,y,-.041,31,.012,.015);for(let x=-15.3;x<15.5;x+=1.05)f.box(m.frame,x,5.25,-.041,.009,3.8,.016);
 for(let i=-15;i<=15;i+=.51)f.box(m.frame,i,3.244,-3.3,.008,.009,6.96);f.box(m.frame,0,3.23,-.33,31,.055,.15);
 for(let x=-13.6;x<=14;x+=3.4)for(let z of [-5.7,-1.7]){f.pipe(m.frame,[x,3.26,z],[x,3.15,z],.12,24);f.pipe(m.led,[x,3.16,z],[x,3.142,z],.073,24);if(Math.abs(x)<8)light(f,x,3.11,z,12,4.7)}
 // Bay limits: cruise entrance (left), public ferry open gates at centre,
 // then enclosed ticket windows. Historical pandemic sign intentionally omitted.
 for(let x of [-14.75,-9.6,-4.4,-3.1,3.1,8.0,12.9,15.0])f.box(m.panel,x,1.52,.04,.35,3.05,.40);
 for(let x of [-12.2,-7.0]){f.box(m.black,x,1.44,.45,4.6,2.84,.22);for(let y=.22;y<2.8;y+=.26){f.pipe(m.steel,[x-2.25,y,.29],[x+2.25,y,.29],.018)}for(let b=-2.2;b<2.3;b+=.29){f.pipe(m.frame,[x+b,0,.25],[x+b,2.84,.25],.017)}}
 addSign(f,'浦江游览登船处','RIVER CRUISE EMBARKATION',-9.55,2.89,signMount(f,m,-9.55,2.89,-.06,9.3,.57),9.3,.57,true,{blue:false});
 let signz=signMount(f,m,-.38,2.91,-.06,5.43,.68);addSign(f,'金陵东路渡口','JINLING RD. (E) PIER',-.38,2.91,signz,5.43,.68,true,{emblem:true});addSign(f,'东金线  东昌路','DONGJIN · DONGCHANG RD',6.9,2.91,signMount(f,m,6.9,2.91,-.06,5.0,.62),5,.62,true);
 for(let x of [5.4,8.5,11.4]){f.box(m.panel,x,.56,.05,2.55,1.12,.28);f.box(m.darkglass,x,1.95,.16,2.5,1.64,.06);f.box(m.frame,x,1.20,-.11,2.8,.11,.44);for(let xx of [x-1.28,x+1.28])f.box(m.frame,xx,1.94,.11,.064,1.74,.12);f.box(m.frame,x,2.72,.11,2.60,.07,.12);f.box(m.white,x,1.30,.42,2.4,.05,.39);}
 // Real stainless queue rail system and public transport reader gates.
 railing(f,m.steel,-2.62,-6.8,-1.1,1.02,1.35);railing(f,m.steel,2.61,-6.8,-1.1,1.02,1.35);railing(f,m.steel,4.05,-6.7,-.9,1.02,1.35);railing(f,m.steel,6.1,-6.7,-.9,1.02,1.35);gate(f,m,0,.70,true,true);gate(f,m,-2.14,.70,false,true);gate(f,m,2.14,.70,false,true);
 kiosk(f,m,5.4,-1.28,true);f.box(m.dark,-3.18,.54,1.6,.41,1.08,.42,.045);f.box(m.metal,-3.18,1.09,1.6,.42,.06,.43,.019);
 // Hall aisle and interior visible through the street opening, real depth.
 for(let x of [-3.15,3.15]){f.box(m.frame,x,1.42,D*.55,.16,2.84,D*.89);f.box(m.glass,x,1.48,D*.55,.035,1.56,D*.89);f.box(m.panel,x,.42,D*.55,.17,.81,D*.89);for(let z=2;z<D;z+=1.8)f.box(m.frame,x,1.64,z,.16,2.44,.075)}
 for(let z=1.9;z<D;z+=2.1){f.box(m.dark,0,2.89,z,6.25,.10,.09);for(let x of [-1.4,1.4]){f.box(m.led,x,2.78,z,.13,.07,1.28);light(f,x,2.72,z,15,4.9)}}
 for(let x=-2.9;x<3.0;x+=.14)f.box(m.frame,x,2.93,D*.52,.04,.035,D*.93);f.box(m.ivory,0,3.03,D*.55,6.5,.12,D*.95);
 // Smaller side utility and dark interior window recess rather than a void.
 f.box(m.panel,-8.7,1.5,D*.65,5.15,3.0,D*.55);f.box(m.darkglass,7.5,1.85,D*.8,4.8,1.54,.12);f.box(m.panel,11.6,1.46,D*.7,6.5,2.92,D*.55);
 // Route signage above the interpreted gangway connection.
 addSign(f,'候船区','WAITING AREA',0,2.68,D-.6,2.4,.37,true,{small:'东昌路 / DONGCHANG RD'});
 f.finish();return f.g}
function buildEast(m,deckY){let f=localFrame('east',deckY),D=f.depth;let c=13.0,L=41.9,zf=D;
 f.box(m.beige,c,-.085,D/2,L,.14,D);f.box(m.beige,c,-.085,D+1.7,L,.14,3.4);f.g.add(meshQuad([[-8,-.015,-(D+3.4)],[33.9,-.015,-(D+3.4)],[-8,-.615,-(D+14.4)],[33.9,-.615,-(D+14.4)]],[0,2,1,1,2,3],m.beige,'sloping east forecourt'));f.box(m.panel,c,4.2,D/2,L,.22,D+.32);f.box(m.panel,c,8.35,D/2,L,.23,D+.2);f.box(m.panel,-7.9,4.15,D/2,.32,8.3,D);f.box(m.panel,33.9,4.15,D/2,.32,8.3,D);f.box(m.frame,c,3.54,zf,L,.17,.24);
 // Land-facing glass upper ribbon, real facade divided in a different
 // rhythm from the west. Half-width louvre screen and service riser.
 f.box(m.glass,2.8,6.15,zf+.04,21.6,4.12,.13);f.box(m.glass,2.8,6.15,-.03,21.6,4.12,.13);
 for(let y of [4.06,5.12,6.16,7.2,8.22])f.box(m.steel,2.8,y,zf+.13,21.65,.055,.062);
 for(let x=-8.0;x<=13.62;x+=1.36)f.box(m.frame,x,6.15,zf+.13,.055,4.20,.07);
 f.box(m.dark,23.75,6.07,zf+.04,20.15,4.24,.15);for(let y=4.0;y<8.30;y+=.135)f.box(m.metal,23.75,y,zf+.25,20.12,.045,.36);for(let x of [13.7,23.7,33.8])f.box(m.frame,x,6.13,zf+.262,.045,4.2,.11);
 // Freestanding service tower above louver grid; roof deck rail.
 f.box(m.panel,26.8,10.05,4.5,7.2,5.6,6.2);f.box(m.panel,20.6,9.08,4.5,5.2,2.1,6.2);for(let y=8.4;y<12.9;y+=.55)f.box(m.frame,26.8,y,7.61,7.1,.009,.010);
 for(let x=-7.8;x<34;x+=1.65)f.pipe(m.steel,[x,8.38,zf-.12],[x,9.22,zf-.12],.028);for(let y of [8.52,8.83,9.18])f.pipe(m.steel,[-7.8,y,zf-.12],[33.6,y,zf-.12],.025)
 // The two distinct halls are visible, with a central separate red-walled
 // recess. Contemporary business identity not inferred from old photo.
 for(let x of [-7.8,-4.1,4.0,8.4,18.3,23.8,31.0,33.9])f.box(m.panel,x,1.79,zf,.31,3.58,.38);
 f.box(m.panel,-6.0,1.60,zf-.01,3.45,3.2,.28);f.box(m.panel,6.1,1.6,zf,3.5,3.2,.28);f.box(m.panel,21.0,1.6,zf,5.05,3.2,.28);f.box(m.dark,13.4,1.52,zf-.22,8.6,3.04,.18);f.box(m.red,9.9,1.55,zf+.05,.32,3.14,.38);f.box(m.red,16.9,1.55,zf+.05,.32,3.14,.38);f.box(m.red,13.4,3.04,zf+.05,7.32,.27,.39);f.box(m.frame,13.4,3.77,zf+.50,9.3,.14,.95);f.box(m.darkglass,13.4,3.1,zf+.22,8.9,.75,.08);f.box(m.white,13.4,.014,zf+.18,7.1,.028,.39);
 for(let x of [-.8,27.0]){let dst=x<0?'金陵东路方向':'复兴东路方向',english=x<0?'TO EAST JINLING RD':'TO EAST FUXING RD';addSign(f,'东昌路渡口','DONG CHANG ROAD PIER',x,3.10,signMount(f,m,x,3.1,zf+.16,6.5,.66,false),6.5,.66,false,{emblem:true});addSign(f,dst,english,x,2.63,zf+.247,6.5,.36,false);f.box(m.black,x,2.35,zf+.22,6.45,.16,.12);}
 // Approximate public ferry emblem as physical red/green shape (not a copied photo).
 // Logo constructed as separate stylized geometry, no photo texture.
 let emblem=new T.Group();emblem.position.set(24.1,6.2,-(zf+.56));emblem.rotation.y=Math.PI;
 let logoMaterial=mat(0xb93235,.52,.08),waveMat=mat(0x21947c,.47,.12);
 const logoShape=new T.Shape();logoShape.moveTo(-1.6,.12);logoShape.lineTo(1.6,.12);logoShape.quadraticCurveTo(1.25,-.7,0,-.98);logoShape.quadraticCurveTo(-1.25,-.7,-1.6,.12);let gLogo=new T.ExtrudeGeometry(logoShape,{depth:.13,bevelEnabled:true,bevelSegments:2,bevelSize:.04,bevelThickness:.03,steps:1});emblem.add(new T.Mesh(gLogo,logoMaterial));for(const [x,y,w,h] of [[0,.22,.23,2.05],[0,.94,2.62,.23]]){let o=new T.Mesh(new RoundedBoxGeometry(w,h,.26,2,.04),logoMaterial);o.position.set(x,y,.10);emblem.add(o)}for(let i=-1;i<=1;i++){let p=[];for(let j=0;j<=10;j++)p.push(new T.Vector3(i*.93-.62+j*.124,-1.16+.30*Math.sin(j/10*Math.PI),.18));emblem.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,.10,8,false),waveMat))}f.g.add(emblem);
 // Covered bracket canopy projects toward forecourt, daylight-visible steel.
 f.box(m.metal,c,3.56,zf+1.12,L,.095,2.24);for(let x=-7.7;x<34;x+=2.1){f.pipe(m.frame,[x,3.47,zf],[x,3.46,zf+2.05],.035);f.pipe(m.frame,[x,3.78,zf],[x,3.46,zf+1.8],.032);f.box(m.led,x,3.45,zf+1.0,.24,.035,.11);}
 // actual modeled Dongjin exit aisle align with mapped footway; opposite gate
 // visible but not navigable. Glass/translucent enclosure has lower panels.
 for(let x of [-4.1,4.0,23.8,31]){f.box(m.ivory,x,.42,D/2,.12,.82,D);f.box(m.darkglass,x,1.62,D/2,.04,1.55,D);for(let z=.8;z<D;z+=1.4)f.box(m.frame,x,1.54,z,.15,2.30,.077)}
 for(let x of [-2.4,2.4])railing(f,m.steel,x,D*.33,zf-2.0,.97,1.35);gate(f,m,0,zf-1.18,true,false);gate(f,m,-2.25,zf-1.18,false,false);gate(f,m,2.25,zf-1.18,false,false);gate(f,m,27,zf-1.18,false,false);
 kiosk(f,m,5.7,zf+.48,false);for(let i=0;i<4;i++){let z=.9+i*2.35;f.box(m.led,0,2.84,z,1.5,.08,.13);light(f,0,2.76,z,18,4.8)}
 for(let x=-3.9;x<4;x+=.26)f.box(m.frame,x,3.03,D/2,.03,.045,D-.30);f.box(m.ivory,0,3.13,D/2,8.05,.12,D);
 // Other rooms have shells and real depth, not walk-through portal illusions.
 for(let x of [7,20.5,32.4]){f.box(m.panel,x,1.57,D/2,2.6,3.14,D-.6);f.box(m.darkglass,x,1.8,-.08,1.4,1.3,.09);}
 addSign(f,'出口  滨江大道','EXIT · BINJIANG AVENUE',0,2.50,.95,3.65,.38,true,{arrow:'→'});
 f.finish();return f.g}
function meshQuad(points,indices,m,name,uvScale=2.4){let g=new T.BufferGeometry(),p=points.flat(),uv=[];for(let c of points)uv.push(c[0]/uvScale,c[2]/uvScale);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();m.side=T.DoubleSide;let mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=false;return mesh}
function polygonFloor(ring,y,m,name){let r=ring.slice();if(Math.hypot(r[0][0]-r.at(-1)[0],r[0][1]-r.at(-1)[1])<.01)r.pop();let pts=r.map(p=>toWorld(...p,y)),tri=T.ShapeUtils.triangulateShape(r.map(x=>new T.Vector2(...x)),[]).flat();return meshQuad(pts,tri,m,name)}
function tangent(A,B){let a=B[0]-A[0],b=B[1]-A[1],l=Math.hypot(a,b);return [a/l,b/l]}
function stripRows(routes,deckY,width=1.8){ // contiguous miter along polyline; route control remains inside the clear lane
 return routes.map((r,i)=>{let prev=i?tangent(routes[i-1].en,r.en):tangent(r.en,routes[i+1].en),next=i<routes.length-1?tangent(r.en,routes[i+1].en):prev,avg=[prev[0]+next[0],prev[1]+next[1]],l=Math.hypot(...avg),d=l?avg.map(x=>x/l):next,right=[-d[1],d[0]],baseRight=[-prev[1],prev[0]],scale=1/Math.max(.60,right[0]*baseRight[0]+right[1]*baseRight[1]);const cap=i===0?-.035:i===routes.length-1?.035:0;return [-1,1].map(side=>toWorld(r.en[0]+d[0]*cap+side*right[0]*width*scale,r.en[1]+d[1]*cap+side*right[1]*width*scale,deckY+r.offset));});}
function buildRoute(bank,m,deckY){let g=new T.Group(),floors=[],bridgeMeshes=[],r=TERMINAL_ROUTES[bank],rows=stripRows(r,deckY,1.66),k=worldKit(g);g.name=bank+' continuous F02 floor and gangway';
 for(let i=0;i<rows.length-1;i++){let A=rows[i],B=rows[i+1],bridge=(bank==='west'&&i===rows.length-2)||(bank==='east'&&i===0),inGangway=bank==='west'?i>=5:i<=3;
  const floor=meshQuad([A[0],A[1],B[0],B[1]],[0,2,1,1,2,3],inGangway?m.tread:m.stone,bank+' route segment '+i);g.add(floor);floors.push(floor);if(bridge)bridgeMeshes.push(floor);
  for(let side of [0,1]){let a=A[side],b=B[side],sideFace=meshQuad([a,b,[b[0],b[1]-.16,b[2]],[a[0],a[1]-.16,a[2]]],[0,1,2,0,2,3],m.frame,bank+' deck edge');g.add(sideFace);if(bridge)bridgeMeshes.push(sideFace);
   if(!inGangway)continue;
   // Braced steel access bridge, individual flange plates and tubular handrail.
   const span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.ceil(span/2.5));const rr=new T.Group(),kk=worldKit(rr);for(let j=0;j<=n;j++){let t=j/n,p=a.map((v,q)=>v+(b[q]-v)*t);kk.pipe(m.steel,p,[p[0],p[1]+1.17,p[2]],.036);kk.box(m.metal,p[0],p[1]+.025,p[2],.16,.045,.15,.012);if(j<n){let t2=(j+1)/n,q=a.map((v,i)=>v+(b[i]-v)*t2);kk.pipe(m.frame,[p[0],p[1]+.08,p[2]],[q[0],q[1]+1.07,q[2]],.039);}}for(let hh of [.18,.47,.78,1.15])kk.pipe(hh===1.15?m.steel:m.ivory,[a[0],a[1]+hh,a[2]],[b[0],b[1]+hh,b[2]],hh===1.15?.044:.025);kk.finish();g.add(rr);if(bridge)bridgeMeshes.push(rr);
  }
  if(inGangway&&!bridge){let span=Math.hypot(B[0][0]-A[0][0],B[0][2]-A[0][2]),n=Math.max(1,Math.ceil(span/3));for(let j=0;j<n;j++){let t=j/n,inter=(a,b)=>a.map((v,q)=>v+(b[q]-v)*t),l=inter(A[0],B[0]),r=inter(A[1],B[1]);for(let p of [l,r]){k.pipe(m.frame,[p[0],p[1]+1.15,p[2]],[p[0],p[1]+2.72,p[2]],.057)}k.pipe(m.frame,[l[0],l[1]+2.72,l[2]],[r[0],r[1]+2.72,r[2]],.063);let mid=l.map((v,q)=>(v+r[q])/2);k.pipe(m.led,[mid[0],mid[1]+2.62,mid[2]],[mid[0],mid[1]+2.66,mid[2]],.10,14)}
   // Thin roof profile, ends open; only over the fixed covered section,
   // last floating transfer plate deliberately open to preserve threshold.
   let roof=[A[0],A[1],B[0],B[1]].map(p=>[p[0],p[1]+2.78,p[2]]);g.add(meshQuad(roof,[0,2,1,1,2,3],m.ivory,bank+' gangway roof'));
  }
  // Raised yellow warning stripe at each transfer edge, not lit floor paint.
  if(bridge){let A0=A.map(p=>[p[0],p[1]+.006,p[2]]),B0=B.map(p=>[p[0],p[1]+.006,p[2]]);let t=.14/Math.hypot(B0[0][0]-A0[0][0],B0[0][2]-A0[0][2]),C=A0.map((p,j)=>p.map((v,q)=>v+(B0[j][q]-v)*t));let m0=meshQuad([A0[0],A0[1],C[0],C[1]],[0,2,1,1,2,3],m.warning,bank+' hinge warning');g.add(m0);bridgeMeshes.push(m0)}
 }
 k.finish();return {group:g,floors,bridgeMeshes}}
function addPierFootprints(scene,m,deckY){let group=new T.Group(),ids={west:['160033700'],east:['165245207','165246081','165246084','165246085']};group.name='OSM local pier polygon envelopes (inferred grades)';let k=worldKit(group);
 for(let bank of ['west','east'])for(let id of ids[bank]){const r=terminalSource.data[bank].ways[id].en,y=deckY-.25;const p=polygonFloor(r,y,m.concrete,'OSM way '+id);group.add(p);for(let j=0;j<r.length-1;j++){let a=toWorld(...r[j],y),b=toWorld(...r[j+1],y),c=[b[0],y-.6,b[2]],d=[a[0],y-.6,a[2]];group.add(meshQuad([a,b,c,d],[0,1,2,0,2,3],m.weathered,'pier hull edge'));let span=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(span/9);for(let t=.5;t<n;t+=1){let f=t/n,q=a.map((x,k)=>x+f*(b[k]-x));k.pipe(m.dark,[q[0],deckY-3.8,q[2]],[q[0],deckY-.30,q[2]],.26,14);}}}
 k.finish();scene.add(group);return group;}
// Mapped east-bank cycleway centerline, primary engineering report supports
// the shared-Y-pier structure and elevated lane; deck height/width inferred.
function addEastBridge(scene,m,deckY){let rows=terminalSource.data.east.ways['1167918418'].en.filter(p=>p[1]>755&&p[1]<930).map((en)=>({en,offset:5.25}));let g=new T.Group(),edges=stripRows(rows,deckY,2.8),k=worldKit(g);g.name='Dongchang elevated slow-route bridge (mapped centerline)';let dist=0;
 for(let i=0;i<edges.length-1;i++){let a=edges[i],b=edges[i+1];g.add(meshQuad([a[0],a[1],b[0],b[1]],[0,2,1,1,2,3],m.asphalt,'bridge deck'));let n=(r,f)=>r[0].map((p,j)=>p+(r[1][j]-p)*f),a1=[n(a,.08),n(a,.38)],b1=[n(b,.08),n(b,.38)];for(let q of [...a1,...b1])q[1]+=.012;g.add(meshQuad([...a1,...b1],[0,2,1,1,2,3],m.track,'red walking lane'));for(let s of [0,1]){let A=a[s],B=b[s];g.add(meshQuad([A,B,[B[0],B[1]-.48,B[2]],[A[0],A[1]-.48,A[2]]],[0,1,2,0,2,3],m.frame,'steel box girder edge'));for(let y of [.18,.43,.83,1.13])k.pipe(m.steel,[A[0],A[1]+y,A[2]],[B[0],B[1]+y,B[2]],y===1.13?.034:.014,8);k.pipe(m.steel,A,[A[0],A[1]+1.13,A[2]],.025,8);}
 dist+=Math.hypot(b[0][0]-a[0][0],b[0][2]-a[0][2]);if(dist>=24){let mid=n(a,.5),f=(p)=>[p[0],p[1]-.46,p[2]],low=[mid[0],deckY+.1,mid[2]],split=[mid[0],deckY+2.35,mid[2]];k.pipe(m.ivory,low,split,.36,12);k.pipe(m.ivory,split,f(n(a,.19)),.29,12);k.pipe(m.ivory,split,f(n(a,.81)),.29,12);dist=0;}}
 k.finish();scene.add(g);return g;}
export function buildTerminalF02(scene,{deckY=-.13,includeEastBridge=true,includePierEnvelopes=true}={}){const root=new T.Group();root.name='F02 mapped terminal candidate';scene.add(root);const m=makeMaterials(),west=buildWest(m,deckY),east=buildEast(m,deckY),westRoute=buildRoute('west',m,deckY),eastRoute=buildRoute('east',m,deckY);root.add(west,east,westRoute.group,eastRoute.group);const envelopes=includePierEnvelopes?addPierFootprints(root,m,deckY):null,bridge=includeEastBridge?addEastBridge(root,m,deckY):null;
 function setProgress(t){for(const [bank,p] of [['west',westRoute],['east',eastRoute]])for(let q of p.bridgeMeshes)q.visible=bridgeIsOpen(bank,t)}
 setProgress(0);root.updateMatrixWorld(true);
 return {root,west,east,westRoute,eastRoute,envelopes,bridge,deckY,setProgress,materials:m};}
// optional review-only shore ground patches from authoritative water polygon
// cross-sections. Main integration should pass include=false where overlapping.
export function addF02ShoreContext(scene,materials,deckY=-.13){let group=new T.Group(),rows=terminalSource.shoreline.rows;group.name='F02 local shoreline section context';for(let i=0;i<rows.length-1;i++){let [s,a,b]=rows[i],[t,c,d]=rows[i+1];for(let [A,B,F,m] of [[a,c,a-260,materials.stone],[b,d,b+260,materials.beige]]){let y=deckY-.05,A0=toWorld(A,s,y),B0=toWorld(B,t,y),A1=toWorld(F,s,y),B1=toWorld(F,t,y);group.add(meshQuad([A0,A1,B0,B1],[0,1,2,1,3,2],m,'shore land'));group.add(meshQuad([A0,B0,[B0[0],deckY-3.6,B0[2]],[A0[0],deckY-3.6,A0[2]]],[0,1,2,0,2,3],materials.weathered,'seawall'));}}
 let k=worldKit(group);for(let id of ['964420103','964420104','961322844','10639408']){let ring=terminalSource.data.east.ways[id]?.en;if(!ring)continue;let xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs),h=id==='961322844'?27:id==='10639408'?3.4:10;const w=toWorld((a+b)/2,(c+d)/2,deckY+h/2);k.box(materials.panel,...w,b-a,h,d-c);for(let y=2;y<h-1;y+=3)for(let s=c+2;s<d-1;s+=3)k.box(materials.darkglass,...toWorld(a-.04,s,deckY+y),.095,1.45,1.75);}
 k.finish();scene.add(group);return group;}
