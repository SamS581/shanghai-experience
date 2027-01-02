import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {toWorld} from './bund-frame.js';
import {buildTerminalF02,addF02ShoreContext} from './ferry-terminal.js';
import {F05,berthFrame,pontoonEN,f05Routes,sideDockPlate,berthOpen} from './f05-phase2-domain.js';

const mat=(color,roughness=.65,metalness=.1,options={})=>new T.MeshStandardMaterial({color,roughness,metalness,...options});
function tex(w,h,draw,isColor=true){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=isColor?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function noise(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function treadMaps(red=false){
 let color=tex(768,768,g=>{
  let r=noise(red?45:68);g.fillStyle=red?'#805a4c':'#8c9393';g.fillRect(0,0,768,768);
  for(let i=0;i<60000;i++){g.fillStyle=r()<.5?'#161c1d16':'#ffffff16';g.fillRect(r()*768,r()*768,1+r()*2,1+r()*2)}
  if(red){for(let x=0;x<768;x+=384){g.fillStyle='#51463c';g.fillRect(x,0,2,768)}for(let y=0;y<768;y+=192){g.fillStyle='#4b4541';g.fillRect(0,y,768,2)}}
  else {for(let j=0;j<20;j++)for(let i=0;i<20;i++){g.save();g.translate((i+.5)*38.4,(j+.5)*38.4);g.rotate(((i+j)%2===0?.78:-.78));g.fillStyle='#515b5c';g.fillRect(-8,-2,16,5);g.fillStyle='#b8bec0';g.fillRect(-8,-3,16,3);g.restore();}}
  for(let i=0;i<80;i++){let x=r()*768,y=r()*768;let gr=g.createRadialGradient(x,y,0,x,y,10+r()*36);gr.addColorStop(0,red?'#252a2c20':'#3c343016');gr.addColorStop(1,'#00000000');g.fillStyle=gr;g.fillRect(x-45,y-45,90,90)}
 });
 let bump=tex(512,512,g=>{g.fillStyle='#929292';g.fillRect(0,0,512,512);if(!red)for(let y=0;y<20;y++)for(let x=0;x<20;x++){g.save();g.translate((x+.5)*25.6,(y+.5)*25.6);g.rotate((x+y)%2?.78:-.78);g.fillStyle='#dedede';g.fillRect(-6,-1.5,12,3);g.restore()}},false);
 let rough=tex(256,256,g=>{let r=noise(152);g.fillStyle='#a5a5a5';g.fillRect(0,0,256,256);for(let i=0;i<15000;i++){let n=Math.round(130+r()*95);g.fillStyle='rgb('+n+','+n+','+n+')';g.fillRect(r()*256,r()*256,2,2)}},false)
 return {map:color,bumpMap:bump,bumpScale:red?.005:.014,roughnessMap:rough};
}
function kit(root){let parts=new Map();
 function add(m,g,at=[0,0,0],q=null){if(g.index)g=g.toNonIndexed();if(q)g.applyQuaternion(q);g.translate(...at);if(!parts.has(m))parts.set(m,[]);parts.get(m).push(g)}
 function box(m,x,y,z,w,h,d,r=0,q=null){let g=r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.4,h*.4,d*.4)):new T.BoxGeometry(w,h,d);add(m,g,[x,y,z],q)}
 function pipe(m,a,b,r=.028,sides=10){let v=new T.Vector3(...b).sub(new T.Vector3(...a));if(v.length()<1e-8)return;add(m,new T.CylinderGeometry(r,r,v.length(),sides),a.map((n,i)=>(n+b[i])/2),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))}
 function finish(){for(let [m,a] of parts){let mesh=new T.Mesh(mergeGeometries(a),m);mesh.name='F05 '+m.name;mesh.castShadow=!m.transparent;mesh.receiveShadow=true;root.add(mesh)}parts.clear();return root}
 return {add,box,pipe,finish}
}
function seg(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t)}
function up(p,y){return [p[0],p[1]+y,p[2]]}
function d2(a,b){return Math.hypot(a[0]-b[0],a[2]-b[2])}
const lower=(p,h)=>[p[0],p[1]-h,p[2]];
function meshQuad(points,m,name,indices=[0,2,1,1,2,3],uvScale=1.5){
 let g=new T.BufferGeometry(),uv=[];for(let p of points)uv.push(p[0]/uvScale,p[2]/uvScale);g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();let mesh=new T.Mesh(g,m);mesh.name=name;mesh.receiveShadow=true;return mesh
}
function rowEdges(rows,physicalWidth=1.60){
 const tan=(a,b)=>{let x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return[x/l,z/l]};
 return rows.map((r,i)=>{
  let prev=i?tan(rows[i-1].en,r.en):tan(r.en,rows[i+1].en),next=i<rows.length-1?tan(r.en,rows[i+1].en):prev,avg=[prev[0]+next[0],prev[1]+next[1]],l=Math.hypot(...avg),d=l?avg.map(x=>x/l):next,right=[-d[1],d[0]],baseRight=[-prev[1],prev[0]],scale=1/Math.max(.65,right[0]*baseRight[0]+right[1]*baseRight[1]);
  const cap=i===0?-.035:i===rows.length-1?.035:0;return [-1,1].map(s=>toWorld(r.en[0]+d[0]*cap+right[0]*s*physicalWidth*scale,r.en[1]+d[1]*cap+right[1]*s*physicalWidth*scale,r.y));
 });
}
function materials(old){
 let m={...old,deckRed:mat(0xffffff,.72,.15,{...treadMaps(true),side:T.DoubleSide}),tread5:mat(0xffffff,.65,.36,{...treadMaps(false),side:T.DoubleSide}),canopyBlue:mat(0x235f8b,.46,.12,{side:T.DoubleSide}),steel5:mat(0xa6b1b1,.34,.64),galvanized:mat(0x8c9697,.51,.51),fender:mat(0x1d2121,.88,.0),pontoonSide:mat(0x5b5e5e,.75,.22),warmLED:mat(0xeee9da,.3,.04,{emissive:0xffe6bc,emissiveIntensity:2.4}),yellow5:mat(0xd0a833,.66,.01,{side:T.DoubleSide}),gateRed:mat(0xc34132,.47,.12),blueSign:mat(0x266193,.50,.02)};
 Object.entries(m).forEach(([n,v])=>v.name=n);
 for(let v of [m.stone,m.tread5,m.deckRed])v.side=T.DoubleSide;
 return m
}
function sign(cn,en){
 let map=tex(768,256,g=>{g.fillStyle='#1f6092';g.fillRect(0,0,768,256);g.textAlign='center';g.fillStyle='#f4f3e8';let f='"Noto Sans CJK SC",sans-serif';g.font='600 74px '+f;g.fillText(cn,384,100,730);g.font='bold 34px Arial';g.fillText(en,384,180,725);g.fillStyle='#e07e32';g.fillRect(0,243,768,13)});
 return mat(0xffffff,.49,.0,{map,emissiveMap:map,emissive:0x9ca5b0,emissiveIntensity:.23,side:T.DoubleSide})
}
function framePoint(bank,along,outward,y){return toWorld(...pontoonEN(bank,along,outward),y)}
function spanRails(k,m,A,B,{height=1.12,maxPost=1.1,brace=true}={}){
 let n=Math.max(1,Math.ceil(d2(A,B)/maxPost));for(let j=0;j<=n;j++){let p=seg(A,B,j/n);k.pipe(m.steel5,p,up(p,height),.035);k.box(m.galvanized,p[0],p[1]+.025,p[2],.14,.045,.14,.012);
  if(j<n&&brace){let q=seg(A,B,(j+1)/n);k.pipe(m.galvanized,up(p,.12),up(q,height-.13),.028)}}
 for(let y of [.13,.43,.74,height])k.pipe(y===height?m.steel5:m.galvanized,up(A,y),up(B,y),y===height?.037:.021);
}
function bridgeCanopy(group,k,m,A,B,bank){
 // Source images show roll-curved blue roof on a steel truss. Both 2026
 // bridges were replaced; exact roof/bay dimensions are not established.
 let length=d2(A[0],B[0]),n=Math.max(1,Math.ceil(length/2.6)),N=14,points=[],uv=[],idx=[];
 for(let i=0;i<=n;i++){let t=i/n,l=seg(A[0],B[0],t),r=seg(A[1],B[1],t);
  for(let j=0;j<=N;j++){let u=j/N,p=seg(l,r,u),crown=2.35+.40*Math.sin(Math.PI*u);points.push(p[0],p[1]+crown,p[2]);uv.push(j/N,i/n);
   if(i<n&&j<N){let a=i*(N+1)+j,b=(i+1)*(N+1)+j;idx.push(a,b,a+1,a+1,b,b+1)}
   if(j<N){let q=seg(l,r,(j+1)/N);k.pipe(m.galvanized,up(p,crown-.045),up(q,2.305+.40*Math.sin(Math.PI*(j+1)/N)),.038)}
  }
  for(const p of [l,r]){k.pipe(m.galvanized,up(p,.15),up(p,2.35),.059);k.pipe(m.galvanized,up(p,1.1),up(p,2.35),.050)}
  const p=up(seg(l,r,.5),2.68),q=up(p,-.04);k.pipe(m.warmLED,p,q,.085,14);
  if(i<n){let l2=seg(A[0],B[0],(i+1)/n),r2=seg(A[1],B[1],(i+1)/n);k.pipe(m.galvanized,up(l,2.35),up(l2,2.35),.05);k.pipe(m.galvanized,up(r,2.35),up(r2,2.35),.05);}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();let mesh=new T.Mesh(g,m.canopyBlue);mesh.name=bank+' F05 curved blue canopy (interpreted)';mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
}
function f05RouteKind(bank,i){
 if(bank==='west'){if(i<=4)return 'fixed';if(i<=6)return 'gangway';if(i<=9)return 'pontoon';if(i===10)return 'plate';return 'boat'}
 if(i===0)return 'boat';if(i===1)return 'plate';if(i<=4)return 'pontoon';if(i<=6)return 'gangway';return 'fixed'
}
function buildBankF05(root,bank,m,routes){
 const group=new T.Group();group.name=bank+' F05 side-berth candidate';root.add(group);const k=kit(group),rows=routes[bank],points=rowEdges(rows),floors=[],plateMeshes=[],floatY=routes.pontoonY;
 // 2026-10-14 Shanghai Observer source images show cyan curved roofs,
 // pale trussed steel and red-brown railing/deck in the replacement works.
 // Geometry remains interpreted F05; material scope is gangway only.
 const bridgeM=bank==='west'?{...m,canopyBlue:m.canopyBlue.clone(),steel5:m.steel5.clone(),galvanized:m.galvanized.clone(),tread5:m.tread5.clone()}:m;
 if(bank==='west'){
  bridgeM.canopyBlue.color.setHex(0x75b7c1);bridgeM.canopyBlue.roughness=.51;bridgeM.canopyBlue.name='Jinling 2026 works-stage cyan roof approximation';
  bridgeM.steel5.color.setHex(0x91453d);bridgeM.steel5.metalness=.27;bridgeM.steel5.roughness=.56;bridgeM.steel5.name='Jinling works red-brown upper rail';
  bridgeM.galvanized.color.setHex(0xc9d2d2);bridgeM.galvanized.metalness=.40;bridgeM.galvanized.roughness=.47;bridgeM.galvanized.name='Jinling works pale steel truss';
  bridgeM.tread5.color.setHex(0xd0a595);bridgeM.tread5.name='Jinling reddish nonslip plate (approximate)';
 }
 // New fixed and sloped strips share exact original hall/route positions.
 for(let i=0;i<rows.length-1;i++){
  const kind=f05RouteKind(bank,i);if(kind==='pontoon'||kind==='plate'||kind==='boat')continue;let A=points[i],B=points[i+1],floor=meshQuad([A[0],A[1],B[0],B[1]],kind==='gangway'?bridgeM.tread5:m.stone,bank+' F05 '+kind+' segment '+i);group.add(floor);floors.push(floor);
  if(kind==='gangway'){
   for(let j of [0,1]){
    let a=A[j],b=B[j];group.add(meshQuad([a,b,lower(a,.22),lower(b,.22)],bridgeM.galvanized,bank+' bridge edge flange',[0,2,1,1,2,3]));
    spanRails(k,bridgeM,a,b,{height:1.13,maxPost:1.9,brace:true});
    let n=Math.max(1,Math.ceil(d2(a,b)/2.3));for(let t=0;t<n;t++){
     let p=seg(a,b,t/n),q=seg(a,b,(t+1)/n);k.pipe(bridgeM.galvanized,lower(p,.20),lower(q,.20),.13,8);k.pipe(bridgeM.galvanized,up(p,.10),up(q,1.10),.042,8);k.pipe(bridgeM.galvanized,up(p,1.10),up(q,.10),.032,8);
     // Continuous lower metal kick strip so feet cannot visually pass through.
     k.pipe(bridgeM.galvanized,up(p,.08),up(q,.08),.048,8);
    }
   }
   bridgeCanopy(group,k,bridgeM,A,B,bank);
  }
 }
 // Mapped seaward pier edge contains this floating planked/panelled platform.
 let f=berthFrame(bank),[lo,hi]=f.strip,inside=-F05.pontoonWidth;
 let a=framePoint(bank,lo,inside,floatY),b=framePoint(bank,hi,inside,floatY),
     c=framePoint(bank,lo,0,floatY),d=framePoint(bank,hi,0,floatY);
 // Real notch at the articulated hinged plate: do not leave a flat deck
 // behind the sloping transfer plate (which would mask the native floor).
 const platform=new T.Group();platform.name=bank+' F05 floating platform top';group.add(platform);
 for(let [A,B,outer] of [[lo,f.shift-F05.plateHalfWidth,0],[f.shift-F05.plateHalfWidth,f.shift+F05.plateHalfWidth,-F05.plateInboard],[f.shift+F05.plateHalfWidth,hi,0]]){
   const ps=[framePoint(bank,A,inside,floatY),framePoint(bank,B,inside,floatY),framePoint(bank,A,outer,floatY),framePoint(bank,B,outer,floatY)];
   const patch=meshQuad(ps,m.deckRed,bank+' F05 pontoon floor patch',[0,2,1,1,2,3],2.8);platform.add(patch);floors.push(patch);
 }
 for(let [A,B] of [[a,b],[a,c],[b,d]])group.add(meshQuad([A,B,lower(A,1.42),lower(B,1.42)],m.pontoonSide,bank+' floating steel side',[0,2,1,1,2,3]));
 for(let [A,B] of [[lo,f.shift-F05.plateHalfWidth],[f.shift+F05.plateHalfWidth,hi]]){
  let P=framePoint(bank,A,0,floatY),Q=framePoint(bank,B,0,floatY);group.add(meshQuad([P,Q,lower(P,1.42),lower(Q,1.42)],m.pontoonSide,bank+' pontoon outer side',[0,2,1,1,2,3]));
 }
 const P=framePoint(bank,f.shift-F05.plateHalfWidth,0,floatY-.19),Q=framePoint(bank,f.shift+F05.plateHalfWidth,0,floatY-.19);
 group.add(meshQuad([P,Q,lower(P,1.23),lower(Q,1.23)],m.pontoonSide,bank+' recessed plate notch wall',[0,2,1,1,2,3]));
 // Shadow/weathered rubbing edge and seam along platform sides.
 for(let x of [inside,-.035])for(let y of [-.40,-.68])k.pipe(m.fender,framePoint(bank,lo,x,floatY+y),framePoint(bank,hi,x,floatY+y),.095,10);
 // Red vessel-facing deck with yellow warning stripe, interrupted at gate.
 for(let [A,B] of [[lo,f.shift-1.20],[f.shift+1.20,hi]]){
  let p=[framePoint(bank,A,-.18,floatY+.004),framePoint(bank,B,-.18,floatY+.004),framePoint(bank,A,-.29,floatY+.004),framePoint(bank,B,-.29,floatY+.004)];group.add(meshQuad(p,m.yellow5,bank+' dock edge warning',[0,2,1,1,2,3]));
  spanRails(k,m,framePoint(bank,A,-.13,floatY),framePoint(bank,B,-.13,floatY),{brace:false});
 }
 spanRails(k,m,a,c,{brace:false});spanRails(k,m,b,d,{brace:false});
 let entry=bank==='west'?rows[7]:rows[5],entryAlong=(entry.en[0]-f.marker[0])*f.tangent[0]+(entry.en[1]-f.marker[1])*f.tangent[1];
 for(let [A,B] of [[lo,entryAlong-1.9],[entryAlong+1.9,hi]])if(B-A>.2)spanRails(k,m,framePoint(bank,A,inside+.09,floatY),framePoint(bank,B,inside+.09,floatY),{brace:false});
 // Actual rubber fenders stow below rail line, visible mooring loops and
 // small service cleats. Ship-contact equipment inferred, not operational CAD.
 for(let along=lo+1.2;along<hi-1.1;along+=2.6){
  if(Math.abs(along-f.shift)<1.65)continue;
  const p=framePoint(bank,along,-.06,floatY-.48);
  const yaw=Math.atan2(f.tangent[0],f.tangent[1]),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  k.box(m.fender,...p,.34,.75,.56,.11,q);
  let u=framePoint(bank,along,-.50,floatY+.05);k.box(m.galvanized,u[0],u[1],u[2],.23,.10,.26,.025,q);k.pipe(m.steel5,up(seg(framePoint(bank,along-.14,-.50,floatY),framePoint(bank,along+.14,-.50,floatY),0),.09),up(framePoint(bank,along+.14,-.50,floatY),.09),.058,10);
 }
 // Discrete dock lamp and warning signage. No source photo projection.
 for(let along of [f.shift-2.0,f.shift+2.0]){
  let p=framePoint(bank,along,-.60,floatY);k.box(m.galvanized,p[0],p[1]+.07,p[2],.30,.14,.30,.028);k.pipe(m.galvanized,p,up(p,2.52),.057,12);
  k.add(m.warmLED,new T.CylinderGeometry(.14,.125,.11,18),up(p,2.50));k.add(m.galvanized,new T.ConeGeometry(.235,.13,18),up(p,2.62));
  let l=new T.PointLight(0xffe9cf,8.5,6.0,2);l.position.set(...up(p,2.43));group.add(l);
 }
 const signGeo=new T.PlaneGeometry(1.50,.49),smesh=new T.Mesh(signGeo,sign('注意高低空档','MIND THE GAP'));smesh.position.set(...framePoint(bank,f.shift+1.95,-.22,floatY+.74));smesh.rotation.y=Math.atan2(f.out[0],f.out[1]);group.add(smesh);
 // Side-door hinged transfer plate. The end is the exact native lower
 // deck edge; the last 0.34m traversal is on F04's actual boat floor.
 const plate=sideDockPlate(bank,routes.vesselUpperY,routes.tide),outward=f.out,tangent=f.tangent;
 let ends=[plate.start,plate.end],pRows=ends.map(p=>[-1,1].map(s=>toWorld(p.en[0]+tangent[0]*s*F05.plateHalfWidth,p.en[1]+tangent[1]*s*F05.plateHalfWidth,p.y)));
 let ramp=meshQuad([pRows[0][0],pRows[0][1],pRows[1][0],pRows[1][1]],m.tread5,bank+' F05 exact hinged lower-floor transfer plate',[0,2,1,1,2,3],1.2);group.add(ramp);floors.push(ramp);plateMeshes.push(ramp);
 // A 15 mm overlap into the sloped plate and 35 mm onto the level boat
 // provides a real flat threshold lip for numerical edge/physical bridging.
 // Analytic side seam remains exactly at the F04 deck edge.
 const lip=[-.015,.035].map(d=>[-1,1].map(s=>toWorld(plate.end.en[0]+outward[0]*d+tangent[0]*s*F05.plateHalfWidth,plate.end.en[1]+outward[1]*d+tangent[1]*s*F05.plateHalfWidth,plate.end.y)));
 const lipMesh=meshQuad([lip[0][0],lip[0][1],lip[1][0],lip[1][1]],m.tread5,bank+' F05 exact seam flat overlap lip',[0,2,1,1,2,3],.3);group.add(lipMesh);floors.push(lipMesh);plateMeshes.push(lipMesh);
 const pg=new T.Group();pg.name=bank+' plate rails and hinge';group.add(pg);plateMeshes.push(pg);
 const pk=kit(pg);
 for(let side of [0,1]){let A=pRows[0][side],B=pRows[1][side];let stop=seg(A,B,.65);
  pk.pipe(m.galvanized,lower(A,.07),lower(B,.07),.075,8);pk.pipe(m.steel5,up(A,.72),up(stop,.72),.032);
  for(let p of [A,stop])pk.pipe(m.galvanized,p,up(p,.72),.030);
  // Raised narrow side-edge texture/strip.
  pk.pipe(m.galvanized,up(A,.02),up(B,.02),.019);
 }
 pk.pipe(m.steel5,pRows[0][0],pRows[0][1],.047,12);pk.finish();
 // Driver-controlled red gate and closed passage barrier remains visible afloat.
 // Open gate does not teleport or expose an unmodelled gangplank.
 const closed=new T.Group();closed.name=bank+' F05 closed berth rail';group.add(closed);const ck=kit(closed);
 let gA=framePoint(bank,f.shift-1.04,-.22,floatY),gB=framePoint(bank,f.shift+1.04,-.22,floatY);
 for(let y of [.18,.46,.77,1.13])ck.pipe(m.gateRed,up(gA,y),up(gB,y),.027);
 for(let p of [gA,gB])ck.pipe(m.galvanized,p,up(p,1.17),.053);
 let mid=up(seg(gA,gB,.5),.64);let stop=new T.Mesh(new T.PlaneGeometry(.72,.30),sign('暂停登船','WAIT HERE'));stop.position.set(...mid);stop.rotation.y=Math.atan2(f.out[0],f.out[1]);closed.add(stop);ck.finish();
 k.finish();
 return {group,floors,plateMeshes,closed,platform,ramp,frame:f};
}
// Reversible wrapper: F02 halls remain exact prior source; only old route
// groups/upper-end pier envelopes omitted from the F05 candidate. Existing
// F02 module/branch not mutated. Source context remains independent of F04.
export function buildTerminalF05(scene,{deckY=-.70,vesselUpperY=1.12,eastDeckY=-.10,tide=0,includeEastBridge=true,includeShore=false}={}){
 const previous=buildTerminalF02(scene,{deckY,includeEastBridge,includePierEnvelopes:false});
 previous.root.remove(previous.westRoute.group,previous.eastRoute.group);
 previous.east.position.y+=eastDeckY-deckY;if(previous.bridge)previous.bridge.position.y+=eastDeckY-deckY;
 const root=previous.root;root.name='F05 contemporary lower-side berth terminal candidate';
 const m=materials(previous.materials),routes=f05Routes(deckY,tide,vesselUpperY,eastDeckY);
 const west=buildBankF05(root,'west',m,routes),east=buildBankF05(root,'east',m,routes);
 if(includeShore)addF02ShoreContext(scene,m,deckY);
 function setProgress(t){for(let [bank,p] of [['west',west],['east',east]]){let open=berthOpen(bank,t);for(let q of p.plateMeshes)q.visible=open;p.closed.visible=!open}}
 setProgress(0);root.updateMatrixWorld(true);
 return {root,west,east,previous,materials:m,routes,deckY,tide,setProgress};
}

