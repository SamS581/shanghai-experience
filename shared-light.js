import * as T from 'three'
import {CSM} from 'three/addons/csm/CSM.js'
import {EffectComposer,RenderPass,EffectPass,SelectiveBloomEffect,SMAAEffect,ToneMappingEffect,ToneMappingMode} from 'postprocessing'
import {N8AOPostPass} from 'n8ao'
import {atmosphere} from './sky.js'
import {getStaticLoaders} from './tools/static-loaders.js'

export function practical(n,near,far,out){
 for(let i=1;i<n;i++)out.push(T.MathUtils.lerp(near+(far-near)*i/n,near*(far/near)**(i/n),.72)/far)
 out.push(1)
}
const colors=a=>a.map(c=>new T.Color(c))
const haze=colors([0xc7dae7,0xffc999,0x9687a7,0x495581,0x253859])
const direct=colors([0xffefda,0xffb471,0xff8152,0x9ab5ff,0x94bcff])
// Analytic optical depth through exponential density along a finite eye ray.
function bindMaterial(m,csm,sky){
 const original=m.onBeforeCompile,key=m.customProgramCacheKey(),ownKey=Object.hasOwn(m,"customProgramCacheKey")?m.customProgramCacheKey:null,defines={...m.defines}
 if(m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial)csm.setupMaterial(m)
 const cascade=m.onBeforeCompile
 m.customProgramCacheKey=()=>key+'-metric-height-v1'
 m.onBeforeCompile=function(s,r){
  original.call(m,s,r)
  if(m.isMeshStandardMaterial)sky.patch(s)
  if(cascade!==original)cascade.call(m,s,r)
  if(!s.vertexShader.includes('#include <fog_vertex>')||!s.fragmentShader.includes('#include <fog_fragment>'))return
  s.vertexShader='varying vec3 airPath;\n'+s.vertexShader.replace('#include <fog_vertex>',
   '#include <fog_vertex>\n airPath=mvPosition.xyz*mat3(viewMatrix);')
  s.fragmentShader='varying vec3 airPath;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
  #ifdef USE_FOG
   float h=airPath.y/155.;
   float meanDensity=exp(-cameraPosition.y/155.)*(abs(h)<.001?1.-.5*h:(1.-exp(-h))/h);
   float transmission=exp(-fogDensity*length(airPath)*meanDensity);
   gl_FragColor.rgb=mix(fogColor,gl_FragColor.rgb,transmission);
  #endif`)
 }
 return ()=>{m.onBeforeCompile=original;if(ownKey)m.customProgramCacheKey=ownKey;else delete m.customProgramCacheKey;for(const k of ["USE_CSM","CSM_CASCADES","CSM_FADE"]){if(Object.hasOwn(defines,k))m.defines[k]=defines[k];else if(m.defines)delete m.defines[k]}}
}

export async function sharedLight(renderer,scene,camera,env){
 renderer.toneMapping=T.NoToneMapping;renderer.outputColorSpace=T.SRGBColorSpace
 const sky=await atmosphere(renderer,scene)
 const csm=new CSM({camera,parent:scene,cascades:3,maxFar:180,mode:'custom',customSplitsCallback:practical,
  shadowMapSize:1536,shadowBias:-.0001,lightDirection:new T.Vector3(-.8,-1,-.55).normalize()})
 csm.fade=true
 for(const sun of csm.lights){sun.shadow.normalBias=.02;sun.shadow.bias=-.0001}
 const composer=new EffectComposer(renderer,{frameBufferType:T.HalfFloatType,multisampling:0})
 const ao=new N8AOPostPass(scene,camera,1,1)
 Object.assign(ao.configuration,{halfRes:true,aoRadius:.72,distanceFalloff:1.25,intensity:4.8,
   aoSamples:12,denoiseSamples:6,gammaCorrection:false})
 const bloom=new SelectiveBloomEffect(scene,camera,{mipmapBlur:true,luminanceThreshold:1.1,luminanceSmoothing:.13,intensity:.32})
 bloom.ignoreBackground=true
 // Inferred photometry. Fixed locations from the actual pole head meshes.
 const poles=env.streetLights.map(position=>{
  const light=new T.PointLight(0xffdfae,0,17,2)
  light.position.copy(position);scene.add(light)
  return light
 })
 const fixtures=new Set()
 const restorers=new Map(),rooms=new Set(),materialUsers=new Map(),registered=new Set()
 env.leaf.emissiveIntensity=0
 const isEmitter=m=>m===env.lamp||m.userData.fixture===true||(m.userData.room??0)>0
 function register(obj){
  if(!obj.isMesh||registered.has(obj))return
  registered.add(obj)
  const m=obj.material
  if(!m||Array.isArray(m))throw Error('Explicit material slots required')
  materialUsers.set(m,(materialUsers.get(m)||0)+1)
  if(isEmitter(m))bloom.selection.add(obj)
  if(m.userData.fixture)fixtures.add(m)
  if(m.userData.room!==undefined)rooms.add(m)
  if(m.fog&&!m.isShaderMaterial&&!restorers.has(m))restorers.set(m,bindMaterial(m,csm,sky))
 }
 function unregister(obj){
  if(!registered.delete(obj))return
  bloom.selection.delete(obj)
  const m=obj.material,users=materialUsers.get(m)-1
  if(users){materialUsers.set(m,users);return}
  materialUsers.delete(m);fixtures.delete(m);rooms.delete(m)
  if(restorers.has(m)){restorers.get(m)();restorers.delete(m);csm.shaders.delete(m)}
 }
 scene.traverse(register)
 composer.addPass(new RenderPass(scene,camera))
 composer.addPass(ao)
 composer.addPass(new EffectPass(camera,bloom,new SMAAEffect(),new ToneMappingEffect({mode:ToneMappingMode.AGX})))
 const loader=getStaticLoaders(renderer)
 const intensity=[4.3,2.15,.28,.12,.09],altitude=[48,12.3,5,14,24]
 const lerp=T.MathUtils.lerp
 return {
  register,unregister,
  metrics(){
   return {cascades:csm.lights.map(l=>l.shadow.map?.width),splits:csm.breaks,
    halfFloat:composer.inputBuffer.texture.type===T.HalfFloatType,
    halfRes:ao.configuration.halfRes,emitters:bloom.selection.size,
    pmrem:scene.environment.isPMREMTexture,streetLights:poles.length,
    foliageEmission:env.leaf.emissiveIntensity,registeredMeshes:registered.size,boundMaterials:restorers.size,csmMaterialCount:csm.shaders.size,shadowMatrices:csm.lights.map(l=>l.shadow.matrix.toArray()),
    shadowTexel:csm.lights.map(l=>[l.shadow.camera.right-l.shadow.camera.left,l.shadow.camera.top-l.shadow.camera.bottom].map(v=>v/1536)),
    emitterViolations:[...bloom.selection].filter(o=>!isEmitter(o.material)).length,
    glowingMatte:[...materialUsers.keys()].filter(m=>!isEmitter(m)&&m.emissiveIntensity>1.1&&m.emissive?.getHex()).length,
    glowingMatteDetails:[...materialUsers.keys()].filter(m=>!isEmitter(m)&&m.emissiveIntensity>1.1&&m.emissive?.getHex()).map(m=>({name:m.name,room:m.userData.room,fixture:m.userData.fixture,emissive:m.emissive.getHex(),intensity:m.emissiveIntensity})),
    emitterViolationDetails:[...bloom.selection].filter(o=>!isEmitter(o.material)).map(o=>({name:o.name,material:o.material.name,type:o.material.type}))}
  },
  resize(){composer.setSize(...renderer.getSize(new T.Vector2()).toArray());csm.updateFrustums()},
  render(light,dt,metricUrban=false){
   camera.updateMatrixWorld()
   const i=Math.floor(light),j=Math.min(i+1,4),f=light-i
   const angle=lerp(altitude[i],altitude[j],f)*Math.PI/180
   csm.lightDirection.set(-.83,-Math.tan(angle),-.56).normalize()
   for(const sun of csm.lights){
    sun.color.copy(direct[i]).lerp(direct[j],f)
    sun.intensity=lerp(intensity[i],intensity[j],f)
   }
   scene.fog.color.copy(haze[i]).lerp(haze[j],f)
   scene.fog.color.multiplyScalar(lerp([.82,.38,.49,.54,.65][i],[.82,.38,.49,.54,.65][j],f))
   if(metricUrban){const urban=T.MathUtils.smoothstep(light,2.4,4);scene.fog.color.lerp(new T.Color(0x443b34),urban);}
   scene.fog.density=metricUrban?T.MathUtils.lerp(.00036,.00026,T.MathUtils.smoothstep(light,2.4,4)):.00036
   if(env.arcade)env.arcade.material.lightMapIntensity=lerp([1.1,.42,.45,.22,.08][i],[1.1,.42,.45,.22,.08][j],f)
   scene.environmentIntensity=.83+Math.max(0,light-2)*.45
   if(metricUrban)scene.environmentIntensity*=T.MathUtils.lerp(1.22,1,T.MathUtils.smoothstep(light,0,1.6))*T.MathUtils.lerp(1,.67,T.MathUtils.smoothstep(light,2.5,4))
   for(const pole of poles)pole.intensity=98*Math.min(1,light*.80)
   for(const lens of fixtures)if(lens.isMeshBasicMaterial)lens.color.set(0xffdcaa).multiplyScalar(.7+Math.min(1,light)*2.6)
   const indoor=Math.min(1,light*.85)
   for(const room of rooms){
    room.emissive.set(0xffb476)
    room.emissiveIntensity=room.userData.room*indoor*3.2
    room.metalness=.08
   }
   env.lamp.color.set(0xffd697).multiplyScalar(1.8+1.9*Math.min(1,light/2))
   env.eaves.emissiveIntensity=0
   for(const water of env.water){
    const u=water.material.uniforms
    u.sunDirection.value.copy(csm.lightDirection).negate()
    u.sunColor.value.copy(csm.lights[0].color).multiplyScalar(csm.lights[0].intensity*.42)
   }
   csm.update();sky.update(light,metricUrban);composer.render(dt)
  },
  dispose(){
   composer.dispose();loader.dispose();sky.dispose();scene.remove(...poles)
   for(const l of csm.lights)l.shadow.dispose()
   csm.remove();csm.dispose()
   for(const restore of restorers.values())restore()
  }
 }
}
