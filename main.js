import {createMetricCity} from './metric-city.js'
import {metricWestRoute,newWalker,walkerPose,routeTangent,advanceWalker,aimWalker} from './metric-walk.js'
import {metricFerrySource,newFerryWalker,ferryWalkPose,advanceFerryWalker,aimFerryWalker} from './metric-ferry.js'
import {terminalJourneySource,gateArcM,newPortJourney,newLowerJourney,portPose,advancePort,departPort,aimPort,sampleTerminal} from './metric-port-journey.js'
import {loadArcade,nativePocketStream} from './native-assets.js'
import {sharedLight} from './shared-light.js'
import {instrument,sights,support} from './review-meter.js'
import {narrator} from './narration.js'
import {legacyDeckZ} from './ferry.js'
import {surfacesReady} from './materials.js'
import * as T from 'three'
import {world} from './world.js'
import {act,advance,center,height,ease,clamp,drift,stops,times} from './route.js'
surfacesReady.then(startTour).catch(error=>{
 const message=document.querySelector('#intro p')
 message.textContent='The tour could not load its textures. Please reopen the downloaded file.'
 console.error(error)
})
async function startTour(){
let pipeline,streaming
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const meter=location.search.includes('review')?instrument(canvas):null
let stats
const renderer=new T.WebGLRenderer({canvas,antialias:!__PHYSICAL__,preserveDrawingBuffer:true})
if(meter)renderer.info.autoReset=false
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.05,3500)
function resize(){renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();pipeline?.resize()}
window.onresize=resize;resize();cam.layers.enable(1)
const arcade=__ARCADE__?await loadArcade(renderer):null
const env=world(scene,arcade,__PHYSICAL__,__STREAM_ARCADE__),sun=new T.DirectionalLight(0xffdb9f,3),sky=new T.HemisphereLight(0xe4efff,0xae8773,1.58)
const metric=__METRIC_CITY__?await createMetricCity(scene,env):null
scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:.1,far:170})
sun.shadow.normalBias=.045;sun.shadow.bias=-.00015
scene.background=new T.Color();scene.fog=new T.FogExp2(0xffebcb,.009)
const dome=new T.Mesh(new T.SphereGeometry(2900,40,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{horizon:{value:scene.background},zenith:{value:new T.Color()}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 horizon,zenith;
 void main(){vec3 d=normalize(v);float a=pow(max(0.,dot(d,normalize(vec3(.6,.42,.3)))),12.);
 gl_FragColor=vec4(mix(horizon,zenith,pow(max(d.y,0.),.48))+a*horizon*.46,1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(dome)
const palette=[0xffe6bc,0xffbb78,0x596c98,0x34446a,0x101c38].map(c=>new T.Color(c))
if(__PHYSICAL__){
 scene.remove(dome,sky,sun,sun.target)
 pipeline=await sharedLight(renderer,scene,cam,env)
 pipeline.resize()
 streaming=await nativePocketStream(renderer,env,pipeline,metric)
 window.addEventListener('pagehide',e=>{if(!e.persisted){void streaming.close().finally(()=>{arcade?.dispose();pipeline.dispose()})}})
}
const p={s:0,x:0,boat:0,lift:0}
let yaw=.51,pitch=.342,guide=false,breeze=false,started=false,t=0,lastInput=0,aim=null,joy=[0,0],drag,shoot=false,unlocked=false
let keys=new Set(),album={},audio=true,cc=true,walker=null,walkEnded=false,ferryWalker=null,ferryEnded=false,port=null,portEnded=false
try{album=JSON.parse(localStorage.postcards||'{}');unlocked=localStorage.complete==='yes'}catch{}
for(let i=0;i<5;i++){
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle')
 c.setAttribute('cx',10+50*i);c.setAttribute('cy',21-54*i/4*(1-i/4));c.setAttribute('r',3.6);document.querySelector('svg').append(c)
 $('jump').add(new Option(stops[i],i))
}
function goto(i){
 walker=null;walkEnded=false;ferryWalker=null;ferryEnded=false;port=null;portEnded=false;metric?.setReview(null);
 Object.assign(p,{s:[0,108,246,481,510,657][i],x:0,boat:i>=4?82:0,lift:i===5?15:0})
 yaw=i===5?Math.PI:i===0?.51:.2;pitch=i===5?-.46:i===0?.342:.14;aim=null;setGuide(false);$('strip').hidden=true
}
$('jump').add(new Option('Observatory',5));$('jump').onchange=()=>goto(+$('jump').value)
const setGuide=b=>{guide=b;$('guide').textContent=b?'Pause drift':'Guide me';$('guide').classList.toggle('on',b);aim=null;if(walker)walker.aim=null;if(ferryWalker)ferryWalker.aim=null;if(port)port.aim=null}
$('guide').onclick=()=>setGuide(!guide)
$('thread').onclick=()=>{$('thread').classList.toggle('on',breeze=!breeze)}
$('info').onclick=()=>{$('card').hidden=false;setGuide(false)}
$('close').onclick=()=>$('card').hidden=true
$('cc').onclick=()=>{$('cc').classList.toggle('on',cc=!cc)}
$('sound').onclick=()=>{audio=!audio;$('sound').classList.toggle('on',audio);if(ctx)ctx[audio?'resume':'suspend']();if(!audio)stopSpeech()}
$('era').onclick=()=>{if(p.s>=320&&p.s<480)$('peel').hidden=!$('peel').hidden;else notify('Era study available along the Bund railing.')}
let flash='',until=0
function notify(msg){flash=msg;until=t+4}
function strip(index){
 const el=$('strip');el.replaceChildren();el.hidden=false
 for(const [i,url] of Object.entries(album)){
 if(index!==undefined&&+i!==index)continue
 const a=document.createElement('a'),im=new Image();im.src=url;a.href=url;a.download=stops[i]+'.jpg';a.title=stops[i];a.append(im);el.append(a)
 }
 if(!el.children.length)notify('No postcard captured here yet.')
}
$('photo').onclick=()=>{
 if(shoot){
 const c=document.createElement('canvas');c.width=Math.min(1280,canvas.width);c.height=c.width/cam.aspect
 c.getContext('2d').drawImage(canvas,0,0,c.width,c.height)
 album[act(p.s)]=c.toDataURL('image/jpeg',.91)
 try{localStorage.postcards=JSON.stringify(album)}catch{notify('Storage full. Download your postcard now.')}
 strip(act(p.s));setTimeout(()=>$('strip').hidden=true,5500)
 }
 shoot=!shoot;$('frame').hidden=!shoot;$('photo').textContent=shoot?'Capture':'Postcard'
}
const ray=new T.Raycaster(),markers=[]
for(let i=0;i<4;i++){
 let m=new T.Mesh(new T.SphereGeometry(.24),new T.MeshBasicMaterial({color:0xffcb69}));m.position.set(-4.5+i*3,547.05,-1252.7);scene.add(m);markers.push(m)
}
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,0];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 yaw-=dx*.004;pitch=clamp(pitch-dy*.004,-1.55,1.55);drag=[e.clientX,e.clientY,drag[2]+Math.hypot(dx,dy)];lastInput=t
}
canvas.onpointerup=e=>{
 if(!drag||drag[2]>5){drag=null;return}drag=null
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const hit=ray.intersectObjects(markers)[0]
 if(hit&&p.lift===15){strip(markers.indexOf(hit.object));return}
 const d=ray.ray.direction
 if(d.y<-.04){setGuide(false);let k=Math.min(12,-1.65/d.y);if(walker)aimWalker(walker,cam.position.x+k*d.x,cam.position.z+k*d.z);else if(ferryWalker)aimFerryWalker(ferryWalker,cam.position.x+k*d.x,cam.position.z+k*d.z);else if(port)aimPort(port,cam.position.x+k*d.x,cam.position.z+k*d.z);else aim=[p.x+k*d.x,p.s-k*d.z]}
}
$('joy').onpointerdown=e=>{$('joy').setPointerCapture(e.pointerId);setGuide(false)}
$('joy').onpointermove=e=>{if(!$('joy').hasPointerCapture(e.pointerId))return
 const r=$('joy').getBoundingClientRect();joy=[clamp((e.clientX-r.left-50)/40,-1,1),clamp((50-e.clientY+r.top)/40,-1,1)]
 $('joy').firstChild.style.transform='translate('+joy[0]*32+'px,'+(-joy[1]*32)+'px)'}
$('joy').onlostpointercapture=()=>{joy=[0,0];$('joy').firstChild.style.transform=''}
window.onkeydown=e=>{keys.add(e.code);if(/^Key[WASD]$/.test(e.code))setGuide(false);if(e.code==='KeyG'&&!e.repeat)setGuide(!guide);if(e.code==='KeyB'&&!e.repeat)$('thread').click()}
window.onkeyup=e=>keys.delete(e.code);window.onblur=()=>{keys.clear();drag=null}
const ribbon=new T.Mesh(new T.PlaneGeometry(1,1,1,65),new T.MeshBasicMaterial({color:0xffce81,transparent:true,opacity:.48,side:T.DoubleSide}))
ribbon.frustumCulled=false;scene.add(ribbon)
function thread(){
 ribbon.visible=breeze||guide||t-lastInput>18
 if(!ribbon.visible)return
 let a=ribbon.geometry.attributes.position
 for(let j=0;j<=65;j++){
 if(walker){const pose=walkerPose({distance:Math.min(metricWestRoute.lengthM,walker.distance+j*.26),offset:walker.offset*Math.exp(-j/8)});for(let k=0;k<2;k++)a.setXYZ(j*2+k,pose.world[0]+pose.right[0]*(k-.5)*.16,.071+.015*Math.sin(j*.5-t*3),pose.world[2]+pose.right[1]*(k-.5)*.16);continue}
 const s=Math.min(p.s+j*.26,p.boat<82?504.5:p.lift<15?651:671)
 for(let k=0;k<2;k++)a.setXYZ(j*2+k,center(s)+(p.x-center(p.s))*Math.exp(-j/8)+(k-.5)*.16,height(s,p.lift)+.065+.015*Math.sin(j*.5-t*3),-s-env.deck.position.z*-1)
 }
 a.needsUpdate=true
}
const nextCue=narrator()
let ctx,filter,source,step=0,voice=null,voiceDone=false
function stopSpeech(){
 voice=null;voiceDone=false
 window.speechSynthesis?.cancel()
 if(window.speechSynthesis?.paused)window.speechSynthesis.resume()
}
function playCue(cue){
 const speech=window.speechSynthesis
 if(cue.action==='cancel'){stopSpeech();return}
 if(!speech||!window.SpeechSynthesisUtterance||!audio)return
 if(cue.action==='pause'&&voice){speech.pause();return}
 if(cue.action==='resume'&&voice){speech.resume();return}
 if(cue.action!=='speak'&&cue.action!=='resume')return
 stopSpeech()
 const line=new SpeechSynthesisUtterance(cue.caption)
 line.lang='en-US';voice=line
 line.onend=()=>{if(voice===line){voiceDone=true;voice=null}}
 line.onerror=()=>{if(voice===line){voiceDone=false;voice=null}}
 speech.speak(line)
}
function initAudio(){
 if(!window.AudioContext)return
 ctx=new AudioContext();filter=ctx.createBiquadFilter();filter.connect(ctx.destination)
 let buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),data=buf.getChannelData(0),v=0
 for(let i=0;i<data.length;i++)data[i]=v=.95*v+.05*(Math.random()*2-1)
 function noise(gain,end){let n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf;n.loop=true;g.gain.value=gain;n.connect(g).connect(end);n.start()}
 noise(.22,filter);source=ctx.createPanner();source.panningModel='HRTF';source.refDistance=4;source.connect(filter);noise(.7,source)
}
function tone(hz,len,vol){
 if(!ctx||!audio)return
 let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;o.type='triangle';o.connect(g).connect(filter);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+len);o.start();o.stop(ctx.currentTime+len)
}
function sound(dt,d,i){
 const roof=Math.abs(p.s-100)<4||Math.abs(p.s-177)<4||p.s>645&&p.s<652
 if(ctx){
 filter.frequency.setTargetAtTime(roof?480:5600,ctx.currentTime,.12)
 source.setPosition(5*Math.cos(yaw)-8*Math.sin(yaw),0,-8*Math.cos(yaw)-5*Math.sin(yaw))
 step+=d;if(step>.72){tone(p.s<100?95:p.s<171?148:p.s<480?85:p.s<505?255:340,.13,.048);step=0}
 }
 const cue=nextCue(dt,{act:i,s:p.s,x:cam.position.x,y:cam.position.y,worldS:-cam.position.z,
   yaw,pitch,speaking:!!voice,voiceDone})
 playCue(cue)
 $('caption').textContent=t<until?flash:cc?cue.caption:''
}
function terminalAvailable(){return !!metric?.stats().modelKeys.includes('terminals')}
function syncWalker(){
 const d=walker.distance,r=metricWestRoute;p.s=d<=r.revealM?240+80*d/r.revealM:320+159.5*(d-r.revealM)/(r.lengthM-r.revealM);p.x=walker.offset;p.boat=0;p.lift=0
 const pose=walkerPose(walker);return metric.setWalkPosition(pose.world)
}
async function startMetricWalk(distance=0){
 if(!metric)throw Error('Not metric development build');goto(2);walker=newWalker(distance);walkEnded=false;syncWalker();const t=routeTangent(walker.distance);yaw=Math.atan2(-t[0],-t[1]);pitch=.06
 await streaming.update(2);await streaming.wait();if(!metric.stats().loaded)throw Error('Metric source asset load failed');if(!syncWalker())throw Error('No mapped floor support at route start')
 started=true;$('intro').hidden=true;lastInput=t;audio=false
}
function syncFerryWalker(){
 const progress=ferryWalker.elapsed/metricFerrySource.previewDurationS;p.s=480+24.5*progress;p.x=ferryWalker.x;p.boat=ferryWalker.elapsed;p.lift=0
 metric.setFerryReview(progress,ferryWalker.x,ferryWalker.z,ferryWalker.elapsed)
}
async function startMetricFerry(progress=0,side=1){
 if(!metric)throw Error('Not metric development build');goto(3);ferryWalker=newFerryWalker(progress,side);ferryEnded=false;syncFerryWalker();yaw=ferryWalkPose(ferryWalker).pose.yaw;pitch=.1
 await streaming.update(3);await streaming.wait();if(!metric.stats().loaded||!metric.stats().modelKeys.includes('ferry'))throw Error('Native ferry asset load failed')
 started=true;$('intro').hidden=true;lastInput=t;audio=false
}
function syncPort(){p.s=port.stage==='west'?480:port.stage==='east'?504.5:480+24.5*port.elapsed/82;p.x=port.x??0;p.boat=port.elapsed;p.lift=0;metric.setPortPosition(port)}
async function startMetricPort(bank='west',arc=bank==='west'?terminalJourneySource.legacyRootHandoff.terminalArcM:0){
 if(!metric)throw Error('Not metric development build');goto(3);port=newPortJourney(bank,arc);syncPort();const p=portPose(port);yaw=Math.atan2(-p.tangent[0],-p.tangent[1]);pitch=.05;await streaming.update(3);await streaming.wait();if(!terminalAvailable())throw Error('Native terminal asset missing');syncPort();started=true;$('intro').hidden=true;audio=false
}
async function startMetricLower(elapsed=0,x=1.6,z=0){if(!metric)throw Error('Not metric development build');goto(3);port=newLowerJourney(elapsed,x,z);syncPort();yaw=portPose(port).ship.yaw;pitch=.1;await streaming.update(3);await streaming.wait();if(!terminalAvailable())throw Error('Native terminal asset missing');syncPort();started=true;$('intro').hidden=true;audio=false}
const departButton=document.createElement('button');departButton.id='metric-depart';departButton.textContent='Depart';departButton.hidden=true;document.querySelector('nav').append(departButton);departButton.onclick=()=>{if(port)departPort(port)};
const ferryButton=document.createElement('button');ferryButton.id='metric-ferry-preview';ferryButton.textContent='Off-berth ferry preview';ferryButton.hidden=true;document.querySelector('nav').append(ferryButton);ferryButton.onclick=()=>{ferryButton.disabled=true;void startMetricFerry().catch(e=>{console.error(e);ferryButton.disabled=false})}
if(metric){$('start').textContent='Explore the mapped Bund →';$('intro').querySelector('p').textContent='Metric development journey · Nanjing arrival, Bund, modeled Jinling boarding, compressed Huangpu crossing and Dongchang terminal. WASD / touch / drag to look. Guide me follows the real mapped route. Terminal grades and mooring are source-informed modeled interpretations; upper stair landing and onward city route remain under development.'}
$('start').onclick=async()=>{
 if(metric){$('start').disabled=true;$('start').textContent='Preparing the mapped walk…';try{await startMetricWalk()}catch(error){$('start').disabled=false;$('start').textContent='Retry mapped walk';console.error(error)}return}
 started=true;$('intro').hidden=true;lastInput=t;initAudio();$('cc').classList.add('on');$('sound').classList.add('on')
}
let last=performance.now(),previous=-1
function draw(now){
 const dt=Math.min(.1,(now-last)/1000);last=now;t+=dt
 const s=p.s,x=p.x,priorWalk=walker?walkerPose(walker).world:null,priorFerry=ferryWalker?{x:ferryWalker.x,z:ferryWalker.z}:null,priorPort=port?{...port}:null
 if(started){
 const a=joy[0]+keys.has('KeyD')-keys.has('KeyA'),b=joy[1]+keys.has('KeyW')-keys.has('KeyS')
 let dx=a*Math.cos(yaw)-b*Math.sin(yaw),ds=b*Math.cos(yaw)+a*Math.sin(yaw)
 if(walker){const old={...walker};const pose=advanceWalker(walker,dx,-ds,dt,guide);if(terminalAvailable()&&walker.distance>=gateArcM){walker.distance=gateArcM;if(Math.abs(walker.offset)<.04){port=newPortJourney();walker=null;syncPort();notify('Jinling Road ferry terminal · modeled source route')}else{syncWalker();if(!guide)notify('Walk toward the center of the ticket gate.')}}
 if(walker&&!syncWalker()){Object.assign(walker,old);syncWalker();setGuide(false);notify('End of verified floor support.')}
 if(pose.end&&!walkEnded){walkEnded=true;setGuide(false);notify('Jinling pier. Ferry boarding is under development.')}else if(!pose.end)walkEnded=false
 }else if(port){
 const pose=advancePort(port,dx,-ds,dt,guide);syncPort();if(port.done&&!portEnded){portEnded=true;setGuide(false);notify('Dongchang Road terminal · onward city route under development.')}else if(!port.done)portEnded=false
 }else if(ferryWalker){
 const pose=advanceFerryWalker(ferryWalker,dx,-ds,dt,guide);syncFerryWalker()
 if(pose.finished&&!ferryEnded){ferryEnded=true;setGuide(false);notify('Off-berth preview complete. Actual docking and disembarkation are under development.')}
 }else{
 if(aim){dx=aim[0]-x;ds=aim[1]-s;if(Math.hypot(dx,ds)<.12)aim=null}
 const k=dt*1.35/Math.max(aim?0.12:1,Math.hypot(dx,ds))
 const [u,v]=guide?drift(p,dt):[dx*k,ds*k]
 advance(p,u,v,dt)
 if(aim&&Math.hypot(p.s-s,p.x-x)<.00001)aim=null
 if(s<465&&p.s>=465)tone(109,2,.19)
 }
 }
 const d=walker&&priorWalk?Math.hypot(walkerPose(walker).world[0]-priorWalk[0],walkerPose(walker).world[2]-priorWalk[2]):ferryWalker&&priorFerry?Math.hypot(ferryWalker.x-priorFerry.x,ferryWalker.z-priorFerry.z):port&&priorPort?port.stage===priorPort.stage?(port.stage==='lower'?Math.hypot(port.x-priorPort.x,port.z-priorPort.z):Math.hypot(port.arc-priorPort.arc,port.lateral-priorPort.lateral)):0:Math.hypot(p.s-s,p.x-x),i=act(p.s)
 if(streaming)void streaming.update(i,p.s-s)
 if(d>.0001)lastInput=t
 if(p.s<657&&s>=657)$('strip').hidden=true
 document.body.classList.toggle('moving',d>.0001)
 if(previous!==i){
 previous=i;$('label').textContent=ferryWalker?'Huangpu Ferry　·　winter 18:10–18:20 preview':stops[i]+'　·　'+times[i];$('jump').value=i
 document.querySelectorAll('circle').forEach((el,j)=>el.setAttribute('fill',j<=i?'#ffcd83':'#ffffff77'))
 }
 $('info').hidden=!(p.s>182&&p.s<237)
 if(p.s<320||p.s>=480)$('peel').hidden=true
 if(p.s>=657&&s<657){
 setGuide(false);unlocked=true;try{localStorage.complete='yes'}catch{}
 strip();notify('Look back across the river. Select a light for your postcard.')
 }
 $('jump').hidden=!!walker||!!ferryWalker||!!port||!unlocked;$('dial').hidden=!walker&&!ferryWalker&&!port&&!unlocked;ferryButton.hidden=!metric||!walker||!walkEnded||terminalAvailable();departButton.hidden=!(port&&port.stage==='lower'&&port.elapsed===0&&!port.riding&&Math.abs(port.x)<=2.9);if(port)$('label').textContent=port.stage==='west'?'Jinling Road terminal · modeled boarding':port.stage==='east'?'Dongchang Road terminal · modeled arrival':'Huangpu Ferry · winter 18:10–18:20 · compressed crossing'
 if(!metric?.position()){env.deck.position.z=legacyDeckZ(p.boat/82);env.lift.position.y=height(645,p.lift)}
 const sway=.045*Math.sin(t*1.7)*Math.sin(Math.PI*p.boat/82)
 env.deck.position.y=sway
 cam.position.set(p.x,height(p.s,p.lift)+1.65+sway,-p.s+env.deck.position.z)
 if(metric?.position())cam.position.set(...metric.position())
 cam.rotation.set(pitch,yaw,0,'YXZ')
 let light=$('dial').selectedIndex?$('dial').selectedIndex-1+($('dial').selectedIndex===4?1:0):clamp(p.s/140,0,2)+clamp((p.s-340)/150)+clamp(p.boat/82*.7+(p.s-505)/90,0,1)
 if(ferryWalker&&!$('dial').selectedIndex)light=2.65+.35*ferryWalker.elapsed/metricFerrySource.previewDurationS
 if(port&&!$('dial').selectedIndex)light=2.65+.35*port.elapsed/82
 let j=Math.floor(light)
 scene.background.copy(palette[j]).lerp(palette[Math.min(4,j+1)],light-j)
 dome.position.copy(cam.position);dome.material.uniforms.zenith.value.set(0x589ad0).lerp(new T.Color(0x02071b),clamp(light/3))
 env.update(p.s,t,p.boat,$("dial").selectedIndex)
 metric?.update(t,light)
 scene.fog.color.copy(scene.background);scene.fog.density=.012-.01135*ease((p.s-285)/80)
 sky.intensity=1.68-.98*clamp(light/2);sun.intensity=3.1-2.95*clamp(light/2)
 sun.position.copy(cam.position).add(new T.Vector3(40,42-7*light,28));sun.target.position.copy(cam.position)
 env.eaves.emissive.set(0xff9a32);env.eaves.emissiveIntensity=2*ease((p.s-138)/5)
 thread();if(metric?.position()&&!walker)ribbon.visible=false;if(started)sound(dt,d,i)
 if(meter){renderer.info.reset();meter().begin()}
 if(pipeline)pipeline.render(light,dt,!!metric?.position())
 else renderer.render(scene,cam)
 if(meter)stats=meter().end(renderer.info)
 if(!window.review?.manual)requestAnimationFrame(draw)
}
if(location.search.includes('review'))window.review={manual:true,
 pose:(i,s,offset,a,b,dial)=>{
  metric?.setReview(null);goto(i);Object.assign(p,{s,x:center(s)+offset,boat:i===3?41:p.boat})
  yaw=a;pitch=b;$('dial').selectedIndex=dial
 },
 startMetricWalk,startMetricFerry,startMetricPort,startMetricLower,portState:()=>port?{...port,position:metric.position()}:null,ferryState:()=>ferryWalker?{...ferryWalker,position:metric.position(),previewLengthM:metricFerrySource.previewLengthM}:null,walkState:()=>walker?{...walker,position:metric.position(),distanceM:metricWestRoute.lengthM}:null,
 metricFerryPose:(progress,x,z,a,b,dial)=>{if(!metric)throw Error("Not metric development build");goto(3);metric.setFerryReview(progress,x,z);yaw=a;pitch=b;$("dial").selectedIndex=dial},
 metricPose:(i,e,s,y,a,b,dial)=>{if(!metric)throw Error("Not metric development build");goto(i);metric.setReview({e,s,y});yaw=a;pitch=b;$("dial").selectedIndex=dial},
 metrics:()=>({...stats,metricCity:metric?.stats(),lighting:pipeline?.metrics(),arcade:env.arcade?.info,streaming:streaming?.snapshot(),position:cam.position.toArray(),eye:support(scene,cam),
  resolution:[canvas.width,canvas.height],mood:$('dial').selectedOptions[0].text,
  landmarks:metric?.position()?metric.landmarks(cam,canvas):act(p.s)===2?sights(cam,canvas,env.tops):[],
  transfer:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
   .filter(r=>r.name.startsWith(location.origin+'/')).map(r=>({path:new URL(r.name).pathname,bytes:r.transferSize,body:r.encodedBodySize}))}),
 streamingReady:()=>streaming?.wait(),prepareStreaming:()=>streaming?.update(act(p.s)),
 draw:(step=.05)=>draw(last+1000*clamp(step,0,.1)),p,goto,cam,renderer,look:(a,b)=>{yaw=a;pitch=b},start:()=>{started=true;$('intro').hidden=true;audio=false}}
if(!window.review?.manual)requestAnimationFrame(draw)

}
