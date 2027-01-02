/** Optional combined west gate, kiosk and stone surround geometry; native floor support untouched.
 * Source photos show rounded stainless rails, circular stop badges and narrow payment heads.
 * Dimensions are source-constrained estimates; no photograph is embedded.
 */
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {geomDigestBrowser} from './hotel-lod-replace.js';
const PIN='7d947be316fffeb4e9d88257c05543cd63be4319';
const SOURCE_GEOMETRY={"frame":"96b5ccb92acac24db32e7764bcfadf413b009394a7f8f2477a7f5e173fb7d991","panel":"8ae800d058f506bd77d7146dadb5c5b61fea524e144c8180487e18ac284f688f","metal":"56d249187e713169f5fcb03a9bd811d86ccf094eb3fae79482e64b175e1b969f","led":"2357f8441f1a0de000ec45dd7c83e7ab47eef9466e3c31fd83c035956881d900","steel":"27bfe11efcdadc10511e5c5ddd2660b3e27a3777c2aa2f0adb5a3f2594ad7be5","black":"363602c0d703185b76e52e1ea291e7aa51779380493e912771cabd4cf8189893","dark":"cd18bf526cf4082912adfb1440457ff0691c2407192f5441e9ab9be9548dbbeb","grn":"4e972b4e2a34d21543b5cdd42031c42b6f7921f2659ff6138ad78788a89a3ffd","darkglass":"777bb42ad62341c777dbdcd5dcf7cefc226ee8525441aad49d8d2b4268563392","red":"5814a9b442abc35d4d6a99f91eb3b7008f0f532df3ac8b087a96263483521be4","ivory":"2297e967ebf27fd308e6157902d6db0c1260256585d021614c274b0f412e0510"};
const v=(a)=>new T.Vector3(...a), up=v([0,1,0]);
function box(x,y,z,w,h,d,r=0){let g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d);g.translate(x,y,-z);return g}
function rod(a,b,r,s=12){const A=v([a[0],a[1],-a[2]]),B=v([b[0],b[1],-b[2]]),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),s);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize()));g.translate(...A.clone().add(B).multiplyScalar(.5).toArray());return g}
function batch(){const m=new Map();return {m,add(k,g){if(g.index){let n=g.toNonIndexed();g.dispose();g=n}if(!m.has(k))m.set(k,[]);m.get(k).push(g)},build(k){return mergeGeometries(m.get(k))},dispose(){for(const a of m.values())a.forEach(g=>g.dispose())}}}
const rails=[[-2.62,-6.8,-1.1],[2.61,-6.8,-1.1],[4.05,-6.7,-.9],[6.1,-6.7,-.9]],gates=[[0,true],[-2.14,false],[2.14,false]];
function prior(){let k=batch(),b=(m,...a)=>k.add(m,box(...a)),p=(m,...a)=>k.add(m,rod(...a));for(let [x,a,z] of rails){for(let q=a;q<=z+.01;q+=1.35){p('steel',[x,.04,q],[x,1.02,q],.04);b('steel',x,.022,q,.15,.043,.15,.008)}for(let y of [.22,.48,.76,1.02])p('steel',[x,y,a],[x,y,z],y===1.02?.04:.023)}
for(let [x,open] of gates){let z=.70;for(let i of [-1,1]){let u=x+i*.73;b('steel',u,.48,z,.43,.96,1.14,.055);b('black',u,.93,z,.36,.15,.79,.035);b('dark',u,1.025,z-.31,.31,.026,.29,.012);b('grn',u,1.05,z-.31,.09,.014,.075,.009);b('dark',u,.71,z-.59,.24,.31,.018,.008);b(open?'grn':'red',u,.57,z-.609,.12,.064,.019,.012)}if(!open){b('ivory',x,.72,z,.98,.46,.085,.035);b('red',x,.72,z-.05,.52,.16,.021,.013)}else for(let side of [-1,1])b('darkglass',x+side*.49,.66,z+.14,.042,.53,.78,.024)}
// Old single red oversized ticket cabinet and its two independent authored screen planes.
 let x=5.4,z=-1.28;
 b('red',x,1.04,z,1.62,2.08,.51,.07);b('panel',x,1.05,z-.27,1.51,1.93,.035,.02);b('black',x,1.24,z-.303,1.23,1.25,.04,.05);b('black',x-.34,.51,z-.32,.24,.13,.043,.016);b('metal',x+.33,.52,z-.33,.28,.18,.06,.02);b('led',x,2.13,z,1.63,.18,.59,.056);
 // Original front sill crossed the new alcove in actual near views. Remove exact original and retain both exposed end pieces.
 b('frame',x,1.20,-.11,2.8,.11,.44);
 const w=wallPrior();for(let g of w.m.get('panel'))k.add('panel',g);return k}
function wallPrior(){const k=batch(),b=(...a)=>k.add('panel',box(...a));for(let x of [-14.75,-9.6,-4.4,-3.1,3.1,8.0,12.9,15.0])b(x,1.52,.04,.35,3.05,.40);for(let x of [5.4,8.5,11.4])b(x,.56,.05,2.55,1.12,.28);return k}
function triangleKey(p,i){let a=[];for(let j=i;j<i+3;j++)a.push([p.getX(j),p.getY(j),p.getZ(j)].map(x=>Math.round(x*1e6)).join(','));return a.join(';')}
function sliceExact(source,target){
 if(source.index||target.index)throw Error('F05 requires exact nonindexed source');let sp=source.attributes.position,tp=target.attributes.position,counts=new Map();for(let i=0;i<tp.count;i+=3){let k=triangleKey(tp,i);counts.set(k,(counts.get(k)||0)+1)}
 let keep=[],taken=[],removed=0;for(let i=0;i<sp.count;i+=3){let k=triangleKey(sp,i),n=counts.get(k)||0;if(n>0){counts.set(k,n-1);removed++;taken.push(i,i+1,i+2);}else keep.push(i,i+1,i+2)}
 if([...counts.values()].some(n=>n)||removed!==tp.count/3)throw Error('F05 exact native target triangle mismatch '+removed+'/'+(tp.count/3));
 let g=new T.BufferGeometry();for(let [name,a] of Object.entries(source.attributes)){let array=new a.array.constructor(keep.length*a.itemSize);for(let i=0;i<keep.length;i++)for(let j=0;j<a.itemSize;j++)array[i*a.itemSize+j]=a.array[keep[i]*a.itemSize+j];g.setAttribute(name,new T.BufferAttribute(array,a.itemSize,a.normalized))}g.computeBoundingBox();g.computeBoundingSphere();return {g,removed,keep,taken};
}
function cloneSelected(source,indices){const g=new T.BufferGeometry();for(let [n,a] of Object.entries(source.attributes)){let v=new a.array.constructor(indices.length*a.itemSize);for(let i=0;i<indices.length;i++)for(let j=0;j<a.itemSize;j++)v[i*a.itemSize+j]=a.array[indices[i]*a.itemSize+j];g.setAttribute(n,new T.BufferAttribute(v,a.itemSize,a.normalized));}g.computeBoundingBox();g.computeBoundingSphere();return g;}
function copyGroups(orig,repl,keep){repl.clearGroups();if(!orig.groups.length)return;for(let g of orig.groups){let count=0,start=-1;for(let i=0;i<keep.length;i+=3){const p=keep[i];if(p>=g.start&&p+2<g.start+g.count){if(start<0)start=i;count+=3}}if(count)repl.addGroup(start,count,g.materialIndex)}}
function sweep(points,r=.032){const a=points.map(([x,y,z])=>v([x,y,-z])),path=new T.CurvePath();let last=a[0];for(let i=1;i<a.length-1;i++){let p=a[i],pre=p.clone().lerp(a[i-1],Math.min(.5,.045/p.distanceTo(a[i-1]))),post=p.clone().lerp(a[i+1],Math.min(.5,.045/p.distanceTo(a[i+1])));if(last.distanceTo(pre)>1e-6)path.add(new T.LineCurve3(last,pre));path.add(new T.QuadraticBezierCurve3(pre,p,post));last=post}path.add(new T.LineCurve3(last,a.at(-1)));return new T.TubeGeometry(path,56,r,12,false)}
function candidate(term){const materials={steel:new T.MeshStandardMaterial({color:0xb4bab9,metalness:.88,roughness:.27}),gasket:new T.MeshStandardMaterial({color:0x303536,roughness:.69}),reader:new T.MeshStandardMaterial({color:0x1d282c,metalness:.19,roughness:.34}),white:new T.MeshStandardMaterial({color:0xf5f2e7,roughness:.50}),red:new T.MeshStandardMaterial({color:0xc52c36,roughness:.48}),green:new T.MeshStandardMaterial({color:0x398445,emissive:0x27a63b,emissiveIntensity:.3,roughness:.5}),darkred:new T.MeshStandardMaterial({color:0xa62928,emissive:0x8c1414,emissiveIntensity:.15,roughness:.5})};
 const west=term.previous.west, ray=new T.Raycaster(), floors=[...west.children.filter(o=>o.isMesh&&o.material===term.materials.stone),...term.west.floors], contacts=[];
 function base(x,z){const w=west.localToWorld(v([x,0,-z]));ray.set(v([w.x,w.y+4,w.z]),v([0,-1,0]));const h=ray.intersectObjects(floors,true).find(h=>h.object.visible);if(!h)throw Error('F05 unsupported queue post');let y=west.worldToLocal(h.point.clone()).y;contacts.push({x,z,y,floor:h.object.name});return y;}
 const k=batch(),b=(m,...a)=>k.add(m,box(...a)),p=(m,...a)=>k.add(m,rod(...a)),foot=(x,z,y)=>{p('steel',[x,y+.004,z],[x,y+.026,z],.072,20);p('gasket',[x,y,z],[x,y+.007,z],.074,20)};
 // Rounded U top rail at original footprint; lower rail, brushed post and flange.
 for(let [x,a,z] of rails){let n=Math.ceil((z-a)/1.35),ya=base(x,a),yz=base(x,z),grade=q=>ya+(yz-ya)*(q-a)/(z-a),c=.085;
 k.add('steel',sweep([[x,ya+.022,a],[x,ya+.89,a],[x,grade(a+c)+.96,a+c],[x,grade(a+2*c)+.975,a+2*c],[x,grade((a+z)/2)+.975,(a+z)/2],[x,grade(z-2*c)+.975,z-2*c],[x,grade(z-c)+.96,z-c],[x,yz+.89,z],[x,yz+.022,z]],.032));foot(x,a,ya);foot(x,z,yz);
 for(let i=1;i<n;i++){let q=a+i*(z-a)/n,y=base(x,q);p('steel',[x,y+.023,q],[x,grade(q)+.975,q],.027,12);foot(x,q,y)}p('steel',[x,ya+.43,a],[x,yz+.43,z],.026,12);}
 for(let [x,open] of gates){let z=.70;
  // Narrow independent payment heads occupy a subset of the existing cabinet envelopes.
  for(let i of [-1,1]){let u=x+i*.73,y=base(u,z);foot(u,z,y);b('steel',u,y+.47,z,.22,.91,.39,.025);b('gasket',u,y+.927,z,.22,.047,.39,.014);let head=new RoundedBoxGeometry(.205,.092,.263,2,.017);head.rotateX(-.18);head.translate(u,y+.985,-z+.035);k.add('reader',head);b('white',u,y+.998,z-.068,.105,.008,.075,.004);b(open?'green':'darkred',u,y+.945,z-.14,.065,.012,.012,.004);}
  if(!open){let lo=x-.49,hi=x+.49; // stainless swing barrier and red no-entry circular badge
   k.add('steel',sweep([[lo,.68,z],[lo+.04,.82,z],[lo+.09,.86,z],[hi-.09,.86,z],[hi-.04,.82,z],[hi,.67,z],[hi-.04,.57,z],[lo+.04,.57,z],[lo,.68,z]],.027));
   p('steel',[lo,.58,z],[lo,.85,z],.024);p('steel',[hi,.58,z],[hi,.85,z],.024);p('white',[x,.715,z-.027],[x,.715,z-.038],.143,40);p('red',[x,.715,z-.04],[x,.715,z-.046],.131,40);b('white',x,.715,z-.050,.205,.039,.008,.008);
  }
 }
 const group=new T.Group();group.name='F05 reference-constrained west queue and readers';for(let name of k.m.keys()){let mesh=new T.Mesh(k.build(name),materials[name]);mesh.name='F05 queue '+name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)}k.dispose();return {group,materials,contacts}
}
const GRANITE=[['private-assets/f03-textures/granite_tile_04_neutral.webp','b908466a5628c1a915e0c57318d2201a097025088bd89e289b34ded53ea92810',48676],['private-assets/f03-textures/granite_tile_04_normal.webp','72ad536324e3cbfad722463d56dab696beb033faa73cd9254f6deff896be3395',7712],['private-assets/f03-textures/granite_tile_04_roughness.webp','bc4c8817218b04bc8aa001ef02e73adf4e748b86da12ebfbafbcb352e96e6a0d',57958]];
function graphite(granite,manifest){let textures=[granite?.map,granite?.normalMap,granite?.roughnessMap];for(let i=0;i<3;i++){let [path,sha,bytes]=GRANITE[i],rec=manifest.find(e=>e.path===path);if(!rec||rec.sha256!==sha||rec.bytes!==bytes||textures[i]?.image?.width!==512||textures[i]?.image?.height!==512)throw Error('F05 graphite source map pin mismatch '+path)}
 let maps=textures.map(t=>{let q=t.clone();q.repeat.multiplyScalar(.75);q.needsUpdate=true;return q});return {maps,material:new T.MeshStandardMaterial({name:'source-constrained dark polished stone CC0 proxy',color:0x92908e,map:maps[0],normalMap:maps[1],normalScale:new T.Vector2(.29,.29),roughness:.43,roughnessMap:maps[2],metalness:0})};}
const mat=(color,roughness=.55,metalness=0,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
function shapeRect(w,h,r){let q=new T.Shape(),x=-w/2,y=-h/2;q.moveTo(x+r,y);q.lineTo(x+w-r,y);q.quadraticCurveTo(x+w,y,x+w,y+r);q.lineTo(x+w,y+h-r);q.quadraticCurveTo(x+w,y+h,x+w-r,y+h);q.lineTo(x+r,y+h);q.quadraticCurveTo(x,y+h,x,y+h-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);return q}
function roundedPanel(w,h,r,d,x,y,z,b=.003){let g=new T.ExtrudeGeometry(shapeRect(w,h,r),{depth:d,bevelEnabled:b>0,bevelSegments:2,steps:1,bevelSize:b,bevelThickness:b,curveSegments:8});g.translate(x,y,z);return g}
function authoredTexture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function textAt(g,t,x,y,size,color='#e6e9e9',align='center',weight='500'){g.fillStyle=color;g.textAlign=align;g.font=weight+' '+size+'px "Noto Sans CJK SC",Arial,sans-serif';g.fillText(t,x,y)}
function displayTexture(kind){return authoredTexture(512,kind==='header'?128:768,g=>{let w=512,h=kind==='header'?128:768;
 if(kind==='header'){g.fillStyle='#eddca5';g.fillRect(0,0,w,h);textAt(g,'TICKETS+',256,54,43,'#3b3426','center','700');textAt(g,'综合文旅服务站',256,86,24,'#514334');textAt(g,'MORE THAN A FERRY TICKET',256,112,13,'#6b624b');return;}
 if(kind==='payment'){
  g.fillStyle='#e7e8df';g.fillRect(0,0,w,h);g.fillStyle='#243338';g.fillRect(0,0,w,88);textAt(g,'渡轮票 / Ferry ticket',256,51,29,'#eef2ee','center','600');
  textAt(g,'金陵东路 — 东昌路',256,142,24,'#263b3b');textAt(g,'Jinling Rd (E) → Dongchang Rd',256,178,18,'#546667');
  g.fillStyle='#d2d7cd';g.fillRect(28,220,456,198);textAt(g,'成人 / Adult',256,274,26,'#293b39');textAt(g,'¥ 2.00',256,346,64,'#294f48','center','700');
  g.fillStyle='#be393b';g.fillRect(36,479,440,83);textAt(g,'购票  BUY TICKET',256,532,28);textAt(g,'English · 中文',256,619,23,'#2d4d47');textAt(g,'Illustrative visitor information',256,735,15,'#65736e');return;
 }
 if(kind==='display'){g.fillStyle='#284e55';g.fillRect(0,0,w,h);g.fillStyle='#3f777a';g.fillRect(0,20,w,170);textAt(g,'上海轮渡',256,87,48);textAt(g,'SHANGHAI FERRY',256,132,22);textAt(g,'穿越黄浦江',256,245,30);textAt(g,'Cross the Huangpu',256,286,23);g.strokeStyle='#c9d4c7';g.lineWidth=4;g.beginPath();g.moveTo(58,415);g.bezierCurveTo(150,365,366,475,454,399);g.stroke();for(const [x,y] of [[58,415],[454,399]]){g.fillStyle='#d9bb7a';g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill();}textAt(g,'外滩  ·  陆家嘴',256,501,24);textAt(g,'东金线 / Dongjin Line',256,548,21);g.fillStyle='#c7d7c6';g.fillRect(38,586,436,118);textAt(g,'步行 · 轮渡 · 游览',256,633,26,'#405950');textAt(g,'Walk · Ferry · Discover',256,674,18,'#405950');return;}
 g.fillStyle='#344d4c';g.fillRect(0,0,w,h);g.fillStyle='#dccc9a';g.fillRect(20,24,472,125);textAt(g,'SHANGHAI',256,103,34,'#3a5549','center','700');for(let i=0;i<4;i++){let y=186+i*123;g.fillStyle=i%2?'#b9d1c2':'#ddd2ae';g.fillRect(24,y,464,101);textAt(g,['城市漫步','滨江风景','轮渡','文旅咨询'][i],256,y+60,25,'#355d52');}
 });}
function screenMap(tex,emissive=.16){return mat(0xffffff,.34,0,{map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:emissive});}
function kiosk(){const group=new T.Group();group.name='F05 TICKETS+ two-device wall alcove (source-constrained)';
 // Coordinates in native west frame; placement assumed at retained x survey bay,
 // front against the existing ticket-office facade rather than in queue.
 const X=5.4,C=1.09,Z=.172;
 const mats={edge:mat(0x63282a,.44,.10),red:mat(0xa64442,.41,.09),cream:mat(0xdcd3b9,.54,.0),awning:mat(0x344c6b,.68),black:mat(0x24292a,.44,.12),dark:mat(0x161b1c,.29,.04),screenRim:mat(0x444746,.29,.42),key:mat(0x989d96,.58),payGreen:mat(0x558467,.63),payRed:mat(0xb15350,.58),muted:mat(0x596a65,.47)};
 const k=batch();const add=(m,g)=>k.add(m,g);
 const rp=(m,w,h,r,d,x,y,z,b)=>add(m,roundedPanel(w,h,r,d,x,y,z,b));
 const rb=(m,x,y,z,w,h,d,r)=>{const g=r?new RoundedBoxGeometry(w,h,d,Math.max(w,h,d)<.25?1:2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d);g.translate(x,y,z);add(m,g)};
 // Backer occupies the retained native ticket bay; touches underlying lower panel/window instead of floating.
 rp('edge',1.91,2.08,.12,.303,X,C,-.13,.004);
 // Frame has layered real corners and a cream recessed face; no flat card or floating texture.
 rp('edge',1.98,2.18,.139,.075,X,C,Z,.008);
 rp('red',1.94,2.14,.127,.072,X,C,Z+.056,.006);
 rp('cream',1.81,2.01,.102,.018,X,C,Z+.123,.003);
 rp('edge',1.39,.283,.135,.019,X,1.95,Z+.169,.004);
 rp('cream',1.33,.234,.107,.020,X,1.95,Z+.192,.004);
 const maps=[displayTexture('header'),displayTexture('display'),displayTexture('payment'),displayTexture('poster')];
 const displayM=[screenMap(maps[0],.18),screenMap(maps[1],.25),screenMap(maps[2],.18),screenMap(maps[3],.06)];
 const plane=(m,w,h,x,y,z,rx=0)=>{let o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.x=rx;group.add(o);return o};
 plane(displayM[0],1.22,.195,X,1.95,Z+.217);
 // scalloped blue fascia below header: rounded lower scallops form the visible lip.
 const aw=new T.Shape(),W=1.44,x0=-W/2;aw.moveTo(x0,.055);aw.lineTo(x0+W,.055);aw.lineTo(x0+W,-.025);
 for(let i=8;i>=1;i--){let a=x0+W*i/8,b=x0+W*(i-1)/8;aw.quadraticCurveTo((a+b)/2,-.11,b,-.025)}aw.lineTo(x0,.055);
 let awg=new T.ExtrudeGeometry(aw,{depth:.052,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:1,curveSegments:6,steps:1});awg.translate(X,1.75,Z+.175);add('awning',awg);rb('red',X,1.806,Z+.214,1.52,.036,.10,.018);
 // Left upright visitor information unit. Portrait display, black lower body and independent feet.
 const A=X-.34,B=X+.30,face=Z+.172;
 rb('black',A,.82,face,.463,1.36,.137,.025);rb('dark',A,1.12,face+.081,.422,.76,.032,.011);
 plane(displayM[1],.385,.676,A,1.13,face+.100);
 rb('screenRim',A,.61,face+.079,.423,.037,.018,.006);
 for(let j=0;j<3;j++)rb('key',A+(j-1)*.095,.531,face+.091,.055,.055,.012,.008);
 rb('black',A,.14,face,.484,.085,.19,.012);
 // Right angled touch/pay device. Display enclosure tilts backward approximately 12°.
 const tilt=-.20,ty=1.26,tz=face+.12;const panel=(m,w,h,d,x,y,z,rx,r)=>{let q=new RoundedBoxGeometry(w,h,d,2,r);q.rotateX(rx);q.translate(x,y,z);add(m,q)};
 panel('black',.37,.625,.098,B,ty,tz,tilt,.02);panel('screenRim',.335,.57,.010,B,ty,tz+.051,tilt,.009);
 plane(displayM[2],.304,.497,B,ty+.015,tz+.059,tilt);
 rb('black',B,.71,face+.046,.276,.238,.115,.016);rb('dark',B,.72,face+.107,.167,.172,.030,.008);
 // Separate miniature display and raised keypad cells; no real checkout or scannable code.
 rb('muted',B,.768,face+.127,.117,.052,.009,.006);
 for(let row=0;row<3;row++)for(let col=0;col<3;col++)rb(row===2&&col===2?'payGreen':row===2&&col===0?'payRed':'key',B+(col-1)*.028,.721-row*.026,face+.127,.021,.018,.012,.004);
 rb('black',B,.38,face+.018,.12,.58,.103,.012);rb('dark',B,.081,face+.028,.24,.062,.196,.012);
 // Two compact upright framed side posters; authored city information rather than copied graphics.
 for(let side of [-1,1]){let x=X+side*.735;rb('screenRim',x,1.20,face-.022,.20,.53,.025,.013);plane(displayM[3],.177,.486,x,1.20,face-.006);}
 // Batch authored colors in material-family groups. Keep distinct physical
 // roughness/metalness for stone-coated paint, powdercoat/plastic, metal rims, awning.
 const family={edge:'paint',red:'paint',cream:'paint',black:'powder',dark:'powder',key:'powder',payGreen:'powder',payRed:'powder',muted:'powder',screenRim:'rim',awning:'fabric'};
 const combined=batch(),familyM={paint:mat(0xffffff,.48,.06,{vertexColors:true}),powder:mat(0xffffff,.42,.09,{vertexColors:true}),rim:mat(0xffffff,.29,.42,{vertexColors:true}),fabric:mat(0xffffff,.68,0,{vertexColors:true})};
 for(let n of k.m.keys()){let g=k.build(n),p=g.attributes.position,a=new Float32Array(p.count*3),c=mats[n].color;for(let i=0;i<p.count;i++)a.set([c.r,c.g,c.b],3*i);g.setAttribute('color',new T.BufferAttribute(a,3));combined.add(family[n],g)}
 for(let n of combined.m.keys()){let o=new T.Mesh(combined.build(n),familyM[n]);o.name='F05 kiosk '+n;o.castShadow=true;o.receiveShadow=true;group.add(o)}combined.dispose();k.dispose();
 return {group,mats:Object.values(mats).concat(Object.values(familyM),displayM),maps,placement:{x:X,yBottom:0,zRear:Z,width:1.98,height:2.18,positionStatus:'assumed retained x bay, wall-mounted form source supported; exact absolute location not calibrated'}};
}
export async function installF05WestEntryReview(term,{sourcePin,graniteMaterial,graniteManifest}={}){
 if(sourcePin!==PIN)throw Error('F05 source commit mismatch');const west=term.previous.west,src=prior(),parts=[];
 for(let name of src.m.keys()){const meshes=west.children.filter(o=>o.isMesh&&o.material===term.materials[name]);if(meshes.length!==1)throw Error('F05 expected unique native material '+name);let o=meshes[0],target=src.build(name),orig=o.geometry,r=sliceExact(orig,target);target.dispose();const digest=await geomDigestBrowser(orig);if(digest!==SOURCE_GEOMETRY[name])throw Error('F05 source geometry digest mismatch '+name);parts.push({name,o,orig,...r,digest});}
 src.dispose();const c=candidate(term),ks=kiosk(),wall=wallPrior(),panel=parts.find(p=>p.name==='panel'),wt=wall.build('panel'),wallSubset=sliceExact(panel.orig,wt);wall.dispose();wt.dispose();wallSubset.g.dispose();
 const stone=graphite(graniteMaterial,graniteManifest),cladding=new T.Mesh(cloneSelected(panel.orig,wallSubset.taken),stone.material);cladding.name='F05 dark polished stone pilasters and ticket wall physical surface';cladding.castShadow=true;cladding.receiveShadow=true;c.group.add(cladding,ks.group);const sillBatch=batch();for(let x of [4.20,6.60])sillBatch.add('frame',box(x,1.20,-.11,.40,.11,.44));const sill=new T.Mesh(sillBatch.build('frame'),term.materials.frame);sill.name='F05 exposed window sill ends outside kiosk backing';sill.castShadow=true;sill.receiveShadow=true;c.group.add(sill);sillBatch.dispose();
 // Exact 2 separate old screen meshes, identified by native planar geometry and position.
 const planes=[[5.4,1.24,1.61,1.08,1.1],[5.4,2.13,1.587,1.57,.22]].map(([x,y,z,w,h])=>{let a=west.children.filter(o=>o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x-x)<1e-6&&Math.abs(o.position.y-y)<1e-6&&Math.abs(o.position.z-z)<1e-6&&o.geometry.parameters.width===w&&o.geometry.parameters.height===h);if(a.length!==1)throw Error('F05 old kiosk sign plane pin mismatch');return {o:a[0],visible:a[0].visible};});
 let on=false;function setEnabled(next){if(next===on)return;for(let p of parts){if(p.o.geometry!==(on?p.g:p.orig))throw Error('F05 external mutation '+p.name);if(next)copyGroups(p.orig,p.g,p.keep);p.o.geometry=next?p.g:p.orig;}for(let p of planes)p.o.visible=next?false:p.visible;if(next)west.add(c.group);else west.remove(c.group);on=next;west.updateMatrixWorld(true);}
 function audit(){let added=0,calls=0;c.group.traverse(o=>{if(o.isMesh){added+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;calls++}});return {on,removed:parts.map(p=>({material:p.name,triangles:p.removed,sourceSHA256:p.digest,retained:p.keep.length/3})),oldKioskPlanesHidden:planes.every(p=>!p.o.visible),added,addedCalls:calls,claddingTriangles:cladding.geometry.attributes.position.count/3,kiosk:ks.placement,onlyWest:true,sourceFloorUnchanged:true,contacts:c.contacts,limits:'Photo-constrained geometry estimates, original lane centerlines. No scan or calibrated photometry. Install before canopy activation, then enable canopy first and entry last; disable in reverse order.'};}
 return {setEnabled,audit,parts,group:c.group,planes,dispose(){setEnabled(false);for(let p of parts)p.g.dispose();c.group.traverse(o=>{if(o.isMesh)o.geometry.dispose()});for(let m of Object.values(c.materials).concat(ks.mats,stone.material))m.dispose();for(let t of ks.maps.concat(stone.maps))t.dispose();}};
}
