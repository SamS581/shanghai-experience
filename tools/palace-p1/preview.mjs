import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1000,800);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.17
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
document.body.append(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1.25,.065,40)
scene.background=new T.Color(0x425066)
const codec=new KTX2Loader().setTranscoderPath('./basis/').detectSupport(r)
const loader=new GLTFLoader().setKTX2Loader(codec).setMeshoptDecoder(MeshoptDecoder)
const env=await new RGBELoader().loadAsync('dusk.hdr')
env.mapping=T.EquirectangularReflectionMapping
scene.environment=env;scene.environmentIntensity=.78
function lamp(x,y,z,power,color){
 const light=new T.SpotLight(color,power,12,1.12,.82)
 light.position.set(x,y,z);light.target.position.set(x*.43,1.83,-.55)
 light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.009;light.shadow.bias=-.0001
 scene.add(light,light.target)
}
lamp(-2.7,4,2.3,36,0xffcf94);lamp(2.7,4.6,1.7,18,0xffbd83)
for(let x of [-1.04,0,1.04]){
 const bulb=new T.PointLight(0xffdfb0,1.9,2)
 bulb.position.set(x,2.34,-.69);scene.add(bulb)
}
const modes=['control','master','packed'],models={}
for(const mode of new URLSearchParams(location.search).has('audit')?modes:['packed']){
 const packed=mode==='packed'
 const model=(await loader.loadAsync(packed?'palace.glb':'master.glb')).scene
 const wall=model.getObjectByName('Ashlar')
 if(!wall.geometry.getAttribute('uv1')||wall.material.aoMap.channel!==1)throw Error('Bad UV2')
 if(mode==='control')wall.material.aoMap=null
 else {
  const b=await (packed?codec:new T.TextureLoader()).loadAsync(wall.material.userData.indirect)
  b.channel=1;b.flipY=false;b.colorSpace=T.NoColorSpace
  wall.material.lightMap=b;wall.material.lightMapIntensity=1.3;wall.material.aoMapIntensity=.77
 }
 model.traverse(o=>{if(o.isMesh){o.castShadow=o.material.name!=='Glass';o.receiveShadow=true
 if(o.material.name==='Glass')o.material.depthWrite=false
 }})
 scene.add(model);models[mode]=model
}
const eyes=[[0,4.15,0,2.27],[-1.96,3.16,-.33,2.08],[1.7,2.24,.36,1.73],[.54,1.12,.91,1.685]]
function draw(mode,i){
 for(let id in models)models[id].visible=id===mode
 const [x,z,tx,ty]=eyes[i];cam.position.set(x,1.65,z);cam.lookAt(tx,ty,-.26)
 r.render(scene,cam)
 const hits=new T.Raycaster(cam.position,new T.Vector3(0,-1,0)).intersectObject(models[mode])
 if(!hits.length||Math.abs(hits[0].distance-1.65)>.001)throw Error('floor miss '+i)
 return {mode,i,eye:cam.position.toArray(),height:hits[0].distance,target:[tx,ty,-.26],triangles:r.info.render.triangles,calls:r.info.render.calls}
}
onkeydown=e=>{if(/^[1-4]$/.test(e.key))draw('packed',Number(e.key)-1)}
window.draw=draw
draw('packed',0)
