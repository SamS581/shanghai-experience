import * as T from 'three'
import {createHeritage,worldEN} from './heritage-geometry.js'
import {createStreetProfile,addHeritageStreet} from './heritage-street.js'
import {createHeritageGround} from './heritage-ground.js'
import {bankWash} from './bank12-wash.js'
import {customs13} from './customs13.js'
import {customsLight} from './customs13-light.js'
const url=new URLSearchParams(location.search),active=url.get('customs13')!=='0'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(innerWidth,innerHeight);r.toneMapping=T.ACESFilmicToneMapping
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
document.body.appendChild(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,.1,1450)
const sky=new T.Mesh(new T.SphereGeometry(900,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 d;void main(){
 float h=clamp(normalize(d).y,0.,1.);
 gl_FragColor=vec4(mix(vec3(.43,.35,.39),vec3(.035,.088,.20),pow(h,.53)),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}))
scene.add(sky);scene.fog=new T.FogExp2(0x8292ab,.00118)
const sun=new T.DirectionalLight(0xffe7d4,.78),hemi=new T.HemisphereLight(0xd0e4ff,0x927d76,1.14)
scene.add(sun,sun.target,hemi)
sun.target.position.copy(worldEN(-54,110,28));sun.position.copy(worldEN(15,15,80))
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-75,right:75,top:70,bottom:-70,near:1,far:230})
sun.shadow.normalBias=.022;sun.shadow.bias=-.00008;sun.shadow.camera.updateProjectionMatrix()
const input=await (await fetch('./private/v4-sources/street-controls.json')).json()
const profile=createStreetProfile(input,true,true),mapRoot='./private/texture'
const errors=[]
const ready=new Promise(resolve=>{T.DefaultLoadingManager.onLoad=resolve;T.DefaultLoadingManager.onError=url=>errors.push(url)})
const ground=createHeritageGround(scene,mapRoot,{block3:true,street:profile,wet:false})
addHeritageStreet(scene,mapRoot,input,profile)
const group=createHeritage(scene,{detail:true,block3:true,frontage10:true,texturePath:mapRoot,groundElevation:s=>profile.grade(s),
 bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:active?customs13:null})
bankWash(group)('dusk');customsLight(group)('dusk');group.userData.setV9Mode('dusk')
await ready
if(errors.length)throw Error(errors.join(','))
scene.updateMatrixWorld(true)
const views=[
 [20,114,-55,117,29,58],
 [12,90,-55,100,17,39],
 [23,138,-55,116,18,35],
 [18,84,-55,69,12,30],
 [25,138,-58.86,114.74,52.5,26],
 [8,120,-54,119,9,22]
]
function draw(i){
 const [e,s,te,ts,y,fov]=views[i]
 const ray=new T.Raycaster(worldEN(e,s,9),new T.Vector3(0,-1,0))
 const floor=ray.intersectObject(ground,true)[0]
 if(!floor||Math.abs(floor.point.y)>.01)throw Error('missing deck at '+[e,s,floor?.point.y])
 cam.position.copy(worldEN(e,s,floor.point.y+1.65));sky.position.copy(cam.position)
 cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(worldEN(te,ts,y))
 r.render(scene,cam)
 return {index:i,active,pose:views[i],eye:cam.position.toArray(),floor:floor.point.y,calls:r.info.render.calls,triangles:r.info.render.triangles}
}
let pos=0
onkeydown=e=>{if(/^[1-6]$/.test(e.key)){pos=+e.key-1;draw(pos)}}
onresize=()=>{r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;draw(pos)}
window.customsReview={draw,views}
if(!url.has('manual'))draw(0)
