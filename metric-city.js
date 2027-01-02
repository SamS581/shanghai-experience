import * as T from 'three'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {loadF10Textures,installF10WaterV2} from './ferry-water-f10-v2.js'
import {bundFrame,toWorld} from './bund-frame.js'
import {metricSource,buildMappedPlane,positionMappedPlane,METRIC_WATER_Y} from './metric-geography.js'

// Development city root: one absolute metric E/up/S world, no second renderer,
// no overlapping folded skyline. Heavy authored GLBs share a single lease in
// the existing pocket coordinator. The old controller route is intentionally
// not claimed calibrated until the complete physical path is commissioned.
export async function createMetricCity(scene,env){
 const legacy=[...scene.children],root=new T.Group();root.name='Shared metric city';root.visible=false;scene.add(root)
 const ground=positionMappedPlane(new T.Mesh(buildMappedPlane(metricSource.river.land),new T.MeshStandardMaterial({color:0x777470,roughness:.88,metalness:0})),0)
 ground.name='OSM / Overture mapped land (inferred datum)';ground.receiveShadow=true;root.add(ground)
 const normal=env.water[1].material.uniforms.normalSampler.value
 const water=positionMappedPlane(new Water(buildMappedPlane(metricSource.river.water),{textureWidth:1024,textureHeight:512,waterNormals:normal,waterColor:0x284754,sunDirection:new T.Vector3(.5,.8,.3),distortionScale:.27,fog:true}),METRIC_WATER_Y)
 water.name='Overture Huangpu actual polygon';root.add(water);env.water.push(water)
 const spectrum=installF10WaterV2(water,{textures:await loadF10Textures(),mode:'dusk'})
 let handles=null,active=false,snapshot=null,review=null
 const [ae,as]=bundFrame.frame.anchorEN
 const modelRoot=new T.Group();modelRoot.rotation.y=Math.PI;modelRoot.position.set(ae,0,as-320);root.add(modelRoot)
 function mount(next,pipeline){
  if(handles===next||handles?.context===next?.context&&handles?.heroes===next?.heroes&&handles?.east===next?.east)return
  if(handles){for(const model of [handles.context,handles.heroes,handles.east]){model.scene.traverse(obj=>pipeline.unregister(obj));modelRoot.remove(model.scene)}}
  handles=next
  if(next)for(const model of [next.context,next.heroes,next.east]){
   modelRoot.add(model.scene);model.scene.traverse(obj=>{
    if(!obj.isMesh)return
    obj.castShadow=false;obj.receiveShadow=true
    const m=obj.material
    // Bloom only true mapped emissive sources, not opaque glass/stone.
    if(m.emissiveMap&&m.emissiveIntensity>1.1)m.userData.fixture=true
    pipeline.register(obj)
   })
  }
 }
 function update(t,light=2){
  spectrum.setMode(light<1.6?'day':light<3.6?'dusk':'night')
  root.visible=active&&!!handles;water.visible=root.visible;water.material.uniforms.time.value=t*.32
  if(root.visible){if(!snapshot)snapshot=legacy.map(o=>o.visible);for(const node of legacy)node.visible=false}
  else if(snapshot){legacy.forEach((o,i)=>o.visible=snapshot[i]);snapshot=null}
 }
 function setReview(pose){
  if(!pose){active=false;review=null;return}
  const {e,s,y=1.65}=pose
  if(![e,s,y].every(Number.isFinite)||y<1.6)throw Error('Invalid metric eye pose')
  active=true;review={...pose,world:toWorld(e,s,y)}
 }
 function stats(){return {active,visible:root.visible,loaded:!!handles,eye:review?.world??null,models:handles?[handles.context.scene.uuid,handles.heroes.scene.uuid,handles.east.scene.uuid]:[],legacyVisible:root.visible?legacy.filter(n=>n.visible).length:undefined,source:metricSource.river.sourceRelease,water:spectrum.audit()}}
 return {mount,update,setReview,position:()=>review?.world??null,stats}
}
