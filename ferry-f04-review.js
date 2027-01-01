import * as T from 'three';import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';import {Water} from 'three/examples/jsm/objects/Water.js';import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createF04Wake} from './ferry-f04-wake.js';import {buildContemporaryF04,crossingF04} from './ferry-contemporary-f04.js';import {buildCrossing,crossing} from './ferry.js';import {toWorld,fromWorld,bundFrame} from './bund-frame.js';import {F04 as D,canOccupy,navFloor,advanceF04,initialF04} from './ferry-f04-domain.js';
const q=new URLSearchParams(location.search),baseline=q.get('baseline')==='1',capture=q.get('capture')==='1',lite=q.get('lite')==='1';if(capture)document.body.classList.add('capture');const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.94;r.shadowMap.enabled=!lite;r.shadowMap.type=T.PCFShadowMap;document.body.prepend(r.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.055,8500),deckY=-.11,waterline=deckY+D.waterY;
const envgen=new T.PMREMGenerator(r),env=new RoomEnvironment();scene.environment=envgen.fromScene(env,.04).texture;scene.environmentIntensity=.39;env.dispose();
const hemi=new T.HemisphereLight(0xb7d2f3,0x897569,1.10),key=new T.DirectionalLight(0xffdfbc,1.35);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-24,right:24,top:25,bottom:-25,near:.1,far:100});key.shadow.normalBias=.017;key.shadow.bias=-.00015;scene.add(hemi,key,key.target);scene.fog=new T.FogExp2(0x9eaabe,.00032);
const sky=new T.Mesh(new T.SphereGeometry(6900,60,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 d;void main(){vec3 v=normalize(d);float h=smoothstep(-.08,.38,v.y),h2=pow(max(0.,dot(v,normalize(vec3(.94,.02,-.31)))),26.);vec3 c=mix(vec3(.58,.47,.40),vec3(.16,.28,.48),h);c+=vec3(.36,.19,.04)*h2;float n=sin(v.x*8.+sin(v.z*7.))*sin(v.z*17.+sin(v.x*12.));c+=vec3(.024)*n*smoothstep(.04,.17,v.y);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));scene.add(sky);
const bytes=new Uint8Array(256*256*4);for(let i=0;i<256*256;i++){const a=i%256*Math.PI/128,b=(i>>8)*Math.PI/128;let x=0,y=0;for(let j=1;j<=13;j++){const v=(j*j%43-21)*a+(2*j+1)*b+j*j;x+=Math.sin(v)*.09;y+=Math.cos(v+j)*.10;}bytes.set([128+82*x,128+75*y,239,255],4*i)}let nmap=new T.DataTexture(bytes,256,256);nmap.generateMipmaps=true;nmap.minFilter=T.LinearMipmapLinearFilter;nmap.magFilter=T.LinearFilter;nmap.wrapS=nmap.wrapT=T.RepeatWrapping;nmap.needsUpdate=true;
const water=new Water(new T.PlaneGeometry(6500,6500),{textureWidth:768,textureHeight:384,waterNormals:nmap,waterColor:0x515e64,sunDirection:new T.Vector3(1,.17,-.37).normalize(),sunColor:0xd9bfa9,distortionScale:.9,fog:true});water.rotation.x=-Math.PI/2;water.position.set(-600,waterline,-900);water.material.uniforms.size.value=4.8;water.material.fragmentShader=water.material.fragmentShader.replace('8907.0','458.0').replace('9803.0','512.0').replace('0.001 + invDistance','0.006 + min(invDistance,.041)').replace('float theta =',`vec2 st=mirrorCoord.xy/mirrorCoord.w+distortion;vec3 blur=.5*(texture2D(mirrorSampler,st+vec2(.001,.007)).rgb+texture2D(mirrorSampler,st-vec2(.001,.007)).rgb);reflectionSample=mix(mix(reflectionSample,blur,.40),waterColor,.37);float theta =`);scene.add(water);if(lite){water.visible=false;let surf=new T.Mesh(new T.PlaneGeometry(6500,6500),new T.MeshStandardMaterial({color:0x56646c,roughness:.36,metalness:.18}));surf.rotation.x=-Math.PI/2;surf.position.copy(water.position);scene.add(surf);}
const ferry=baseline?buildCrossing():buildContemporaryF04();scene.add(ferry.vessel);const wake=baseline?null:createF04Wake();if(wake)scene.add(wake.group);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);let progress=.45,elapsed=0,state=initialF04(),bearing=0,pitch=2,auto=false,ready=false,lastFrame=0;
function moveBoat(t){progress=Math.max(0,Math.min(1,t));let p=(baseline?crossing:crossingF04)(progress);ferry.vessel.position.set(p.x,deckY+.045*Math.sin(progress*Math.PI)*Math.sin(progress*82*1.55),p.z);ferry.vessel.rotation.y=p.yaw;ferry.update(progress,progress<.00001?1:progress>.99999?-1:0);wake?.update(progress,p,waterline,elapsed+progress*82);scene.updateMatrixWorld(true);return p}
function orient(az,el){const a=az*Math.PI/180,b=el*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))))}
function render(){key.target.position.copy(camera.position);key.target.position.y-=1.65;key.position.copy(key.target.position).add(new T.Vector3(24,16,-14));sky.position.copy(camera.position);water.material.uniforms.time.value=elapsed+progress*82;r.render(scene,camera)}
function hitFloor(level,x,z){
 let y=baseline?0:navFloor(level,x,z),p=ferry.vessel.localToWorld(new T.Vector3(x,y,z));
 ray.set(new T.Vector3(p.x,p.y+.135,p.z),down);
 let o=baseline?ferry.vessel:[ferry.decks,ferry.steps];
 let h=(baseline?ray.intersectObject(o,true):ray.intersectObjects(o,true)).find(h=>Math.abs(h.point.y-p.y)<.13);
 return {p,h,y};
}
function viewLocal(level,x,z,az,el,t=.45){
 moveBoat(t);if(!baseline&&!canOccupy(level,x,z,t<.00001?1:t>.99999?-1:0))throw Error('F04 denied station '+[level,x,z]);
 let f=hitFloor(level,x,z);if(!f.h)throw Error('F04 floor missing '+[level,x,z]);
 camera.position.copy(f.p);camera.position.y=f.h.point.y+D.eye;
 // Heading relative to vessel frame, 0 gazes toward vessel bow (-Z).
 const d=new T.Vector3(Math.sin(az*Math.PI/180)*Math.cos(el*Math.PI/180),Math.sin(el*Math.PI/180),-Math.cos(az*Math.PI/180)*Math.cos(el*Math.PI/180));d.applyQuaternion(ferry.vessel.quaternion);camera.lookAt(camera.position.clone().add(d));render();
 return {level,x,z,t,az,el,eye:camera.position.y-f.h.point.y,floor:f.h.point.y,localFloor:f.y,camera:camera.position.toArray(),tris:r.info.render.triangles,calls:r.info.render.calls};
}
function externalView(t=.45,x=-23,y=13,z=-22,lookY=-.5){
 moveBoat(t);camera.position.copy(ferry.vessel.localToWorld(new T.Vector3(x,y,z)));camera.lookAt(ferry.vessel.localToWorld(new T.Vector3(0,lookY,0)));render();
 return {t,camera:camera.position.toArray(),tris:r.info.render.triangles,calls:r.info.render.calls};
}
const stations={
 lowerAisle:['lower',.25,4,0,1,.45],lowerWindow:['lower',2.55,-4,90,4,.45],
 stair:['stair',-.86,9.21,180,4,.45],upperInterior:['upper',0,4,0,1,.45],
 upperInteriorShift:['upper',.58,2.8,14,2,.52],upperAft:['upper',2.1,10.3,180,4,.48],
 upperRing:['upper',4.42,-3.6,0,1,.37],upperRingShift:['upper',4.42,-1.7,20,1,.39],
 upperBow:['upper',0,-11.65,180,4,.55],upperBowOut:['upper',0,-11.65,0,0,.55],
 upperCabinWest:['upper',-4.45,3.8,270,4,.60],upperCabinEast:['upper',4.45,3.8,90,4,.40],
 dockSide:['lower',4.65,.0,90,0,0],
};
function view(id){if(id==='exterior')return externalView(.45);if(id==='exteriorAft')return externalView(.45,22,12,23);return viewLocal(...stations[id])}
function audit(){
 if(baseline)return {baseline:true};
 let tested=0,miss=[],max=0,levels={upper:0,lower:0,stair:0};
 for(let t of [0,.5,1]){
  moveBoat(t);
  for(let level of ['upper','lower','stair']){
    for(let x=-5.0;x<=5.001;x+=.31)for(let z=-12.9;z<=12.901;z+=.29){
      if(!canOccupy(level,x,z,t<.00001?1:t>.99999?-1:0))continue;let f=hitFloor(level,x,z);tested++;levels[level]++;if(!f.h)miss.push({t,level,x,z,y:f.y});else max=Math.max(max,Math.abs(f.h.point.y-f.p.y));
    }
  }
 }
 return {tested,levels,miss:miss.slice(0,30),missN:miss.length,maxFloorErrorM:max,
  dimensions:{length:D.length,beam:D.beam,mouldedDepth:D.depth,draft:D.draft,lowerFreeboard:D.lowerY-D.waterY},
  limit:'Native floor rays for interpreted passenger domain; not a surveyed or certified access/collision design.'};
}
function drawLive(){let eye=viewLocal(state.level,state.x,state.z,bearing,pitch,progress);document.querySelector('#status').textContent=(auto?'Crossing · '+Math.round(progress*82)+' / 82 s':'Shanghai Ferry 11 · '+state.level+' deck');return eye}
const keys=new Set();window.addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'){auto=true;progress=0;e.preventDefault()}if(e.code==='Digit1'){state=initialF04();bearing=0;if(ready)drawLive()}if(e.code==='Digit2'){state={level:'upper',x:4.42,z:-3.6};bearing=0;if(ready)drawLive()}if(e.code==='Digit3'){state={level:'upper',x:0,z:-11.65};bearing=180;if(ready)drawLive()}});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());r.domElement.onpointerdown=e=>r.domElement.setPointerCapture(e.pointerId);r.domElement.onpointermove=e=>{if(e.buttons&&ready&&!capture){bearing+=e.movementX*.14;pitch=Math.max(-65,Math.min(70,pitch-e.movementY*.14));drawLive()}};
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.09,(now-lastFrame)/1000);lastFrame=now;if(!ready||capture||baseline)return;
 let v=((keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0))*1.28*dt,side=((keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0))*1.1*dt;
 if(v||side||auto){let a=bearing*Math.PI/180;state=advanceF04(state,v*Math.sin(a)+side*Math.cos(a),-v*Math.cos(a)+side*Math.sin(a),progress<.00001?1:progress>.99999?-1:0);elapsed+=dt;if(auto){progress=Math.min(1,progress+dt/82);if(progress>=1)auto=false}drawLive()}
}
window.addEventListener('resize',()=>{r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(ready)drawLive()});
async function start(){
 if(q.get('city')!=='0'){
  const url='./private-assets/pudong-architectural-heroes-meshopt.glb',loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);let gltf=await loader.loadAsync(url),city=gltf.scene;city.rotation.y=Math.PI;city.position.set(...toWorld(0,0,1.97));scene.add(city);city.traverse(o=>{let m=o.material;if(m?.userData.observedTint){m.color.fromArray(m.userData.observedTint);m.emissive.fromArray(m.userData.observedTint);m.emissiveIntensity=.20;}});
 }
 ready=true;window.f04Review={view,stations,viewLocal,externalView,audit,
  advance(dx,dz){state=advanceF04(state,dx,dz,progress<.00001?1:progress>.99999?-1:0);return {...state}},getState:()=>({...state}),setState(s){if(!canOccupy(s.level,s.x,s.z,progress<.00001?1:progress>.99999?-1:0))throw Error('unsafe station');state={...s};return {...state}},drawLive,progress(t){moveBoat(t);return progress}};
 if(capture){if(baseline)externalView();else view('upperRing')}else if(!baseline)drawLive();else externalView();requestAnimationFrame(loop)
}
start().catch(e=>{document.querySelector('#status').textContent=e.message;throw e});
