import {createF08Traffic} from './ferry-traffic-f08.js';
import {installF09Wake} from './ferry-wake-f09.js';
import {installF09WakeV2} from './ferry-wake-f09-v2.js';
import {applyF06Appearance} from './ferry-appearance-f06.js';
import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';import {Water} from 'three/examples/jsm/objects/Water.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createF04Wake} from './ferry-f04-wake.js';import {buildContemporaryF04} from './ferry-contemporary-f04.js';import {toWorld,fromWorld,bundFrame} from './bund-frame.js';import {F04 as D,canOccupy,navFloor} from './ferry-f04-domain.js';import {F05,tideValue,berthFrame,sideDockPlate,f05Routes,sampleF05,makeF05Traversal,crossingF05,dockedSide,berthOpen,fixedSideSeam,safeSideHandoff,boatLocalAtDock,f05MapAudit} from './ferry-side-berth-f05-domain.js';import {buildTerminalF05} from './ferry-side-berth-f05.js';import {terminalSource} from './terminal-route.js';import {removeMappedDongchangProxy} from './ferry-city-conflict.js';
const q=new URLSearchParams(location.search),tide=tideValue(Number(q.get('tide')||0)),capture=q.get('capture')==='1',lite=q.get('lite')==='1';if(capture)document.body.classList.add('capture');const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.94;r.shadowMap.enabled=!lite;r.shadowMap.type=T.PCFShadowMap;document.body.prepend(r.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.055,8500),deckY=-.11,waterline=deckY+D.waterY+tide;
const envgen=new T.PMREMGenerator(r),env=new RoomEnvironment();scene.environment=envgen.fromScene(env,.04).texture;scene.environmentIntensity=.39;env.dispose();
const hemi=new T.HemisphereLight(0xb7d2f3,0x897569,1.10),key=new T.DirectionalLight(0xffdfbc,1.35);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-24,right:24,top:25,bottom:-25,near:.1,far:100});key.shadow.normalBias=.017;key.shadow.bias=-.00015;scene.add(hemi,key,key.target);scene.fog=new T.FogExp2(0x9eaabe,.00032);
const sky=new T.Mesh(new T.SphereGeometry(6900,60,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);float h=smoothstep(-.08,.38,v.y),h2=pow(max(0.,dot(v,normalize(vec3(.94,.02,-.31)))),26.);vec3 c=mix(vec3(.58,.47,.40),vec3(.16,.28,.48),h);c+=vec3(.36,.19,.04)*h2;float n=sin(v.x*8.+sin(v.z*7.))*sin(v.z*17.+sin(v.x*12.));c+=vec3(.024)*n*smoothstep(.04,.17,v.y);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));scene.add(sky);
const bytes=new Uint8Array(256*256*4);for(let i=0;i<256*256;i++){const a=i%256*Math.PI/128,b=(i>>8)*Math.PI/128;let x=0,y=0;for(let j=1;j<=13;j++){const v=(j*j%43-21)*a+(2*j+1)*b+j*j;x+=Math.sin(v)*.09;y+=Math.cos(v+j)*.10;}bytes.set([128+82*x,128+75*y,239,255],4*i)}let nmap=new T.DataTexture(bytes,256,256);nmap.generateMipmaps=true;nmap.minFilter=T.LinearMipmapLinearFilter;nmap.magFilter=T.LinearFilter;nmap.wrapS=nmap.wrapT=T.RepeatWrapping;nmap.needsUpdate=true;
const water=new Water(new T.PlaneGeometry(6500,6500),{textureWidth:384,textureHeight:192,waterNormals:nmap,waterColor:0x515e64,sunDirection:new T.Vector3(1,.17,-.37).normalize(),sunColor:0xd9bfa9,distortionScale:.9,fog:true});water.rotation.x=-Math.PI/2;water.position.set(-600,waterline,-900);water.material.uniforms.size.value=4.8;water.material.fragmentShader=water.material.fragmentShader.replace('8907.0','458.0').replace('9803.0','512.0').replace('0.001 + invDistance','0.006 + min(invDistance,.041)').replace('float theta =',`vec2 st=mirrorCoord.xy/mirrorCoord.w+distortion;vec3 blur=.5*(texture2D(mirrorSampler,st+vec2(.001,.007)).rgb+texture2D(mirrorSampler,st-vec2(.001,.007)).rgb);reflectionSample=mix(mix(reflectionSample,blur,.40),waterColor,.37);float theta =`);scene.add(water);if(q.get('flat')==='1'){water.visible=false;let surf=new T.Mesh(new T.PlaneGeometry(6500,6500),new T.MeshStandardMaterial({color:0x56646c,roughness:.36,metalness:.18}));surf.rotation.x=-Math.PI/2;surf.position.copy(water.position);scene.add(surf);}
let f09=installF09Wake(water,{enabled:true});let wakeCandidate=true,wakeV2=false;
const ferry=buildContemporaryF04(),f06=applyF06Appearance(ferry);let f07=null;scene.add(ferry.vessel);const wake=createF04Wake();scene.add(wake.group);const traffic=createF08Traffic({enabled:q.get('traffic')!=='0'});scene.add(traffic.group);
const terminals=buildTerminalF05(scene,{deckY,tide,includeShore:true});const routes=terminals.routes;
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const routeState=makeF05Traversal({deckY,tide});let elapsed=0,lifeElapsed=0,progress=0,ready=false,bearing=48,pitch=2,autoGuide=false,lastFrame=0;
function moveBoat(t){progress=Math.max(0,Math.min(1,t));let p=crossingF05(progress);const heave=.045*Math.sin(progress*Math.PI)*Math.sin(progress*82*1.55);ferry.vessel.position.set(p.x,deckY+tide+heave,p.z);ferry.vessel.rotation.y=p.yaw;ferry.update(progress,dockedSide(progress));terminals.setProgress(progress);wake.update(progress,p,waterline,elapsed+progress*82);traffic.update(progress*82,waterline,camera.position);scene.updateMatrixWorld(true);return p}
function orient(az,el){const a=az*Math.PI/180,b=el*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))))}
function render(){traffic.update(progress*82,waterline,camera.position);f09.update(progress*82,{traffic:traffic.group.visible});wake.group.visible=!wakeCandidate&&progress>.001&&progress<.999;for(let ship of traffic.ships)for(let w of ship.w)w.m.visible=!wakeCandidate;key.target.position.copy(camera.position);key.target.position.y-=1.65;key.position.copy(key.target.position).add(new T.Vector3(24,16,-14));sky.position.copy(camera.position);water.material.uniforms.time.value=elapsed+progress*82;r.render(scene,camera)}
function surfaceHit(bank,p){
 let floors=terminals[bank].floors.filter(o=>o.visible),meshes=[...floors,ferry.decks,ferry.steps];
 let w=p.world;ray.set(new T.Vector3(w[0],w[1]+.22,w[2]),down);let hits=ray.intersectObjects(meshes,true);
 let h=hits.find(x=>Math.abs(x.point.y-w[1])<.075);
 return {h,first:hits[0],delta:h?h.point.y-w[1]:null,firstDelta:hits[0]?hits[0].point.y-w[1]:null};
}
function drawRoute(bank,s,x=0,az=null,el=1,t=bank==='west'?0:1){
 moveBoat(t);let p=sampleF05(bank,s,x,deckY,tide,routes),h=surfaceHit(bank,p);if(!h.h)throw Error('Missing F05 native support '+[bank,s,x,JSON.stringify(p),JSON.stringify({d:h.delta,fd:h.firstDelta})]);camera.position.set(p.world[0],h.h.point.y+D.eye,p.world[2]);orient(az??p.heading,el);render();
 return {bank,arc:p.arc,lateral:p.lateral,world:camera.position.toArray(),actualFloor:h.h.point.y,designFloor:p.y,firstFloor:h.first?.point.y,hit:h.h.object.name,eyeHeight:camera.position.y-h.h.point.y,heading:az??p.heading,t,triangles:r.info.render.triangles,calls:r.info.render.calls};
}
function drawDeck(level,x,z,az,el,t){
 moveBoat(t);let y=navFloor(level,x,z),p=ferry.vessel.localToWorld(new T.Vector3(x,y,z));ray.set(new T.Vector3(p.x,p.y+.135,p.z),down);let hits=ray.intersectObjects([ferry.decks,ferry.steps],true),h=hits.find(h=>Math.abs(h.point.y-p.y)<.13);if(!h)throw Error('deck support failure '+[level,x,z]);camera.position.copy(p);camera.position.y=h.point.y+D.eye;orient(az,el);render();return {level,x,z,t,world:camera.position.toArray(),nativeFloor:h.point.y,eyeHeight:camera.position.y-h.point.y,triangles:r.info.render.triangles,calls:r.info.render.calls}
}
function trafficView(id,seconds,shift=0,az=null){
 const t=seconds/82;moveBoat(t);let p=traffic.poses(seconds).find(q=>q.id===id);if(!p)throw Error('unknown F08 actor');let x=-4.42,z=1.8+shift;
 let eye=ferry.vessel.localToWorld(new T.Vector3(x,D.eye,z)),dx=p.x-eye.x,dz=p.z-eye.z,head=az??Math.atan2(-dx,dz)*180/Math.PI;
 const r=drawDeck('upper',x,z,head,-4,t);return {...r,actor:p,head,seconds,viewerClearanceM:Math.hypot(dx,dz),trafficVisible:traffic.group.visible};
}
function wakeView(which,seconds,shift=0){
 const t=seconds/82,p=crossingF05(t),deg=p.yaw*180/Math.PI;
 if(which==='aft')return drawDeck('upper',.35+shift,12.37-shift*.12,-deg,-29,t);
 if(which==='side')return drawDeck('upper',-4.42,1.8+shift,90-deg,-36,t);
 if(which==='far')return drawDeck('upper',-4.42,-3.6+shift,90-deg,13,t);
 if(which==='cargo')return trafficView('dry500-north',seconds,shift);
 throw Error('F09 wake station');
}
function selectWake(enabled){wakeCandidate=!!enabled;f09.setEnabled(enabled);}
function selectV2(v2){if(wakeV2===!!v2)return;f09.restore();wakeV2=!!v2;f09=(wakeV2?installF09WakeV2:installF09Wake)(water,{enabled:wakeCandidate});f09.update(progress*82,{traffic:traffic.group.visible});}
function facingOut(bank){const n=berthFrame(bank).out;return Math.atan2(n[0],-n[1])*180/Math.PI}
function lastArc(bank,role){let x=routes[bank].find(q=>q.role===role);if(!x)throw Error(role);return x.arc}
const wlen=routes.west.at(-1).arc,elen=routes.east.at(-1).arc;
const stations={
 lowerInterior:['deck','lower',0.0,4.0,111.03286,1,.45],
 lowerSideTranslated:['deck','lower',2.55,-4.0,201.03286,-5,.45],
 lowerNearSeat:['deck','lower',2.55,3.8,201.03286,-8,.45],
 lowerAft:['deck','lower',.45,5.8,291.03286,-8,.45],
 upperInterior:['deck','upper',0,4.0,111.03286,1,.45],
 upperInteriorShift:['deck','upper',.58,2.8,125.03286,2,.52],
 upperNearSeat:['deck','upper',2.03,-3.15,197.03286,-12,.45],
 upperWindow:['deck','upper',2.05,4.4,213.03286,-2,.45],
 stair:['deck','stair',-.86,9.21,291.03286,4,.45],
 westApproach:['west',8,.0,48,3,0],
 westGangway:['west',37,.18,null,0,0],
 westGangwayLow:['west',45,-.28,null,0,0],
 westPontoon:['west',57.5,-.3,85,-2,0],
 westBerth:['west',wlen-3.1,0,facingOut('west'),-7,0],
 westBerthShift:['west',wlen-2.65,.42,facingOut('west')-.8,-10,0],
 westHinge:['west',wlen-1.6,.15,facingOut('west'),-17,0],
 westSeam:['west',wlen-.34,.0,facingOut('west'),-.8,0],
 westLower:['deck','lower',2.55,0,facingOut('west'),1,0],
 westUpper:['deck','upper',4.42,-3.6,90,3,0],
 midUpperRing:['deck','upper',4.42,3.8,80,3,.50],
 eastLower:['deck','lower',-2.65,0,facingOut('east')+180,1,1],
 eastSeam:['east',.34,0,facingOut('east')+180,-10,1],
 eastHinge:['east',1.45,.18,facingOut('east')+180,-10,1],
 eastBerth:['east',3.65,-.42,facingOut('east'),2,1],
 eastBerthShift:['east',4.30,.42,facingOut('east')+3,1,1],
 eastGangway:['east',18.5,.20,null,1,1],
 eastForecourt:['east',elen-10.0,0,43,3,1]
};
function view(id){const p=stations[id];if(!p)throw Error(id);return p[0]==='deck'?drawDeck(...p.slice(1)):drawRoute(...p)}
function audit(){
 let n=0,fail=[],firstObstructions=[],maxDelta=0,maxFirstDelta=0,counts={};
 for(let bank of ['west','east']){
  moveBoat(bank==='west'?0:1);let a=routes[bank],length=a.at(-1).arc;counts[bank]=0;
  let arcs=[];for(let s=0;s<length;s+=.20)arcs.push(s);arcs.push(length,...a.map(v=>v.arc));
  for(let arc of arcs){let p=sampleF05(bank,arc,0,deckY,tide,routes);
   for(let x of [-Math.min(.55,p.halfWidth*.65),0,Math.min(.55,p.halfWidth*.65)]){let q=sampleF05(bank,arc,x,deckY,tide,routes),h=surfaceHit(bank,q);n++;counts[bank]++;if(!h.h)fail.push({bank,arc,x,q:q.world,segment:q.segment,fd:h.firstDelta});else {maxDelta=Math.max(maxDelta,Math.abs(h.delta));if(h.first&&Math.abs(h.firstDelta)>.075)firstObstructions.push({bank,arc,x,fd:h.firstDelta,hit:h.first.object.name});else if(h.first)maxFirstDelta=Math.max(maxFirstDelta,Math.abs(h.firstDelta))}}
  }
 }
 const seams={};for(let bank of ['west','east']){let t=bank==='west'?0:1;moveBoat(t);let seam=fixedSideSeam(bank,deckY,tide),b=ferry.vessel.localToWorld(new T.Vector3(...seam.local));let safe=safeSideHandoff(bank,deckY,tide),p=sampleF05(bank,bank==='west'?routes.west.at(-1).arc:0,0,deckY,tide,routes);let plate=sideDockPlate(bank,deckY,tide);
  seams[bank]={geometricSeamM:Math.hypot(...b.toArray().map((v,i)=>v-seam.world[i])),nativeSideSupport:surfaceHit(bank,{world:seam.world}).h?.object.name??null,nativeHandoffSupport:surfaceHit(bank,p).h?.object.name??null,handoffErrorM:Math.hypot(...p.world.map((v,i)=>v-safe.world[i])),plateSpanM:plate.horizontalM,plateGrade:plate.grade};
 }
 moveBoat(.5);let closed={};for(let bank of ['west','east'])closed[bank]=terminals[bank].plateMeshes.every(o=>!o.visible)&&terminals[bank].closed.visible;
 return {tide,nativeFloorRays:n,counts,failN:fail.length,fail:fail.slice(0,30),maxDeltaM:maxDelta,maxFirstDeltaM:maxFirstDelta,firstObstructionN:firstObstructions.length,firstObstructions:firstObstructions.slice(0,20),seams,closedWhileAfloat:closed,mapAudit:f05MapAudit(),scope:'Actual native floor support on authored map-constrained path and exact F04 lower side seam. No certified accessibility, actual tide prediction, or actual dock survey.'};
}
function nativeHullMapAudit(){
 const polys=[];for(let bank of ['west','east'])for(let [id,v] of Object.entries(terminalSource.data[bank].ways))if(v.tags.man_made==='pier'&&v.en.length>=4&&Math.hypot(v.en[0][0]-v.en.at(-1)[0],v.en[0][1]-v.en.at(-1)[1])<.03)polys.push({id,ring:v.en});
 function inside(p,r){let q=false;for(let i=0;i<r.length-1;i++){let a=r[i],b=r[i+1];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])q=!q}return q}
 // Actual native hull meshes from F04 material kit, lower than deck.
 // Navigation equipment/interior ignored; true below-floor vertices only.
 const meshes=ferry.vessel.children.filter(o=>o.isMesh&&['F04 white','F04 orange','F04 rubber'].includes(o.material?.name));
 let counts={},overlap=0,n=0,examples=[],v=new T.Vector3();
 for(let t of [0,.015,.045,.10,.50,.90,.955,.985,1]){
  moveBoat(t);let k=0,bad=0;
  for(let m of meshes){let pos=m.geometry.attributes.position;for(let i=0;i<pos.count;i++){if(pos.getY(i)>D.lowerY+.02)continue;v.fromBufferAttribute(pos,i);m.localToWorld(v);let q=fromWorld(...v.toArray()),b=polys.find(poly=>inside(q,poly.ring));n++;k++;if(b){bad++;overlap++;if(examples.length<12)examples.push({t,material:m.material.name,way:b.id,en:q.slice(0,2)})}}}
  counts[t]={samples:k,overlap:bad};
 }
 return {samples:n,overlap,counts,examples,scope:'Native lower hull material vertices vs mapped pier polygons; complementary to dense rounded nominal hull footprint samples, not continuous collision certificate.'};
}
function nativeBodyClearance(){
 let roots=[terminals.root,ferry.vessel];for(let o of scene.children)if(o.name==='F02 local shoreline section context'||o.name==='F05 repaired city source')roots.push(o);
 function visible(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 const fail=[];let n=0,maxDelta=0;const vec=new T.Vector3();
 for(let bank of ['west','east']){
  moveBoat(bank==='west'?0:1);let meshes=[];for(let root of roots)root.traverse(o=>{if(o.isMesh&&visible(o)&&!o.material?.transparent){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();let b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);meshes.push({o,b})}});
  let len=routes[bank].at(-1).arc;
  for(let arc=0.25;arc<len-.24;arc+=.45){
   let p=sampleF05(bank,arc,0,deckY,tide,routes);for(let lateral of [0,Math.min(.22,p.halfWidth*.5),-Math.min(.22,p.halfWidth*.5)]){
    let q=sampleF05(bank,arc,lateral,deckY,tide,routes),w=q.world;let near=meshes.filter(({b})=>w[0]>=b.min.x-.01&&w[0]<=b.max.x+.01&&w[2]>=b.min.z-.01&&w[2]<=b.max.z+.01&&b.max.y>=w[1]-.12&&b.min.y<=w[1]+1.7).map(a=>a.o);
    ray.set(vec.set(w[0],w[1]+1.70,w[2]),down);let hits=ray.intersectObjects(near,false);let h=hits[0];n++;if(h&&h.point.y>w[1]+.17&&h.point.y<w[1]+1.70){if(fail.length<30)fail.push({bank,arc,lateral,delta:h.point.y-w[1],name:h.object.name,material:h.object.material.name});}else if(h&&h.point.y>w[1])maxDelta=Math.max(maxDelta,h.point.y-w[1]);
   }
  }
 }
 return {samples:n,obstructionN:fail.length,examples:fail,maxClearSmallRiseM:maxDelta,scope:'Actual vertical center/±0.22m head-to-floor route probe through terminal/boat/shore/optional city; does not replace full-body swept collider or certify accessibility.'};
}
function state(){return routeState.state}
function drawLive(){let s=state();let v=s.stage==='deck'?drawDeck(s.level,s.x,s.z,bearing,pitch,s.progress):drawRoute(s.stage,s.arc,s.lateral,bearing,pitch,s.progress);document.querySelector('#status').textContent=s.stage==='deck'?(s.riding?'Afloat · '+Math.round(s.progress*82)+' / 82 s':s.progress>=1?'Docked at Dongchang · exit lower side':'Aboard · Space departs when inside'):(s.stage==='west'?'Jinling east road pier':'Dongchang road pier')+' · '+s.arc.toFixed(1)+' m';return v}
function forwardVector(heading){let a=heading*Math.PI/180;return [Math.sin(a),-Math.cos(a)]}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function advanceInput(dt,forward,side){
 let s=state(),f=forwardVector(bearing),right=forwardVector(bearing+90),de=(f[0]*forward+right[0]*side)*1.28*dt,ds=(f[1]*forward+right[1]*side)*1.28*dt;
 if(s.stage==='deck'){const yaw=crossingF05(s.progress).yaw;let localX=-Math.cos(yaw)*de+Math.sin(yaw)*ds,localZ=-Math.sin(yaw)*de-Math.cos(yaw)*ds;routeState.deckAdvance(localX,localZ,dt);}
 else {let p=sampleF05(s.stage,s.arc,s.lateral,deckY,tide,routes),axis=forwardVector(p.heading),normal=forwardVector(p.heading+90);
   let along=autoGuide&&forward===0&&side===0?1.28*dt:dot([de,ds],axis),left=dot([de,ds],normal);
   routeState.routeAdvance(along,left);
 }
 elapsed+=dt;return state();
}
function setDiagnostic(name){
 if(name==='west'){routeState.inspect({stage:'west',arc:2,lateral:0,progress:0,riding:false});bearing=48}
 if(name==='westBoard'){routeState.inspect({stage:'west',arc:wlen-3,lateral:0,progress:0,riding:false});bearing=facingOut('west')}
 if(name==='east'){routeState.inspect({stage:'east',arc:2.5,lateral:0,progress:1,riding:false});bearing=facingOut('east')+180}
 if(name==='deck'){routeState.inspect({stage:'deck',level:'lower',x:0,z:0,progress:0,riding:false});bearing=facingOut('west')+180}
 if(name==='mid'){routeState.inspect({stage:'deck',level:'upper',x:4.42,z:3.8,progress:.5,riding:false});bearing=80}
 if(ready)drawLive();
}
const keys=new Set();window.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'){routeState.depart();e.preventDefault()}if(e.code==='KeyG')autoGuide=!autoGuide;if(e.code==='Digit1')setDiagnostic('west');if(e.code==='Digit2')setDiagnostic('westBoard');if(e.code==='Digit3')setDiagnostic('east');if(e.code==='Digit4')setDiagnostic('deck');if(e.code==='Digit5')setDiagnostic('mid')});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());r.domElement.onpointerdown=e=>r.domElement.setPointerCapture(e.pointerId);r.domElement.onpointermove=e=>{if(e.buttons&&ready&&!capture){bearing+=e.movementX*.14;pitch=Math.max(-65,Math.min(70,pitch-e.movementY*.14));drawLive()}};
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.09,(now-lastFrame)/1000);lastFrame=now;if(!ready||capture)return;lifeElapsed+=dt;let f=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),s=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);if(f||s||state().riding||autoGuide){advanceInput(dt,f,s);drawLive()}else if(q.get('people')==='1'&&Math.floor(lifeElapsed*12)!==Math.floor((lifeElapsed-dt)*12)){drawLive()}}
window.addEventListener('resize',()=>{r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(ready)drawLive()});
async function start(){
 let cityRemediation=null;
 if(q.get('city')!=='0'){
  const url='./private-assets/pudong-architectural-heroes-meshopt.glb',loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),res=await fetch(url),bytes=await res.arrayBuffer(),digest=await crypto.subtle.digest('SHA-256',bytes),sha=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join(''),gltf=await loader.parseAsync(bytes,new URL('.',new URL(url,location.href)).href),city=gltf.scene;city.rotation.y=Math.PI;city.position.set(...toWorld(0,0,1.97));scene.add(city);city.traverse(o=>{let m=o.material;if(m?.userData.observedTint){m.color.fromArray(m.userData.observedTint);m.emissive.fromArray(m.userData.observedTint);m.emissiveIntensity=.20;}});cityRemediation=removeMappedDongchangProxy(city,T,{sourceSHA256:sha,apply:true});city.name='F05 repaired city source'
 }

 ready=true;window.f05Review={view,stations,drawDeck,drawRoute,audit,nativeHullMapAudit,nativeBodyClearance,cityRemediation,
  f06:f06?.stats??null,wakeView,selectWake,selectV2,f09Audit:()=>f09.audit(),wakeState:t=>f09.update(t,{traffic:traffic.group.visible}),trafficPose:t=>traffic.poses(t),trafficAudit:()=>traffic.audit(),trafficView,trafficVisible:enabled=>{traffic.group.visible=enabled},getState:state,inspect:p=>routeState.inspect(p),advanceRoute:(ds,dl)=>routeState.routeAdvance(ds,dl),advanceDeck:(dx,dz,dt)=>routeState.deckAdvance(dx,dz,dt),depart:()=>routeState.depart(),advanceInput,
  routeLengths:{west:wlen,east:elen},drawLive,diagnostic:setDiagnostic,progress:t=>moveBoat(t)};
 if(capture)wakeView('aft',41);else drawLive();requestAnimationFrame(loop)
}
start().catch(e=>{document.querySelector('#status').textContent=e.message;throw e});
