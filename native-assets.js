import * as T from 'three'
import {getStaticLoaders} from './tools/static-loaders.js'

// Shared ownership across instanced batches. The geometry keeps its original
// normalized integer storage and the node dequantization transform.
export async function loadArcade(renderer){
 const {gltf,ktx2}=getStaticLoaders(renderer)
 const [model,bounce]=await Promise.all([
  gltf.loadAsync('./assets/models/arcade.glb'),ktx2.loadAsync('./assets/models/indirect.ktx2')
 ])
 model.scene.updateMatrixWorld()
 const mesh=model.scene.getObjectByName('Spandrel')
 const {geometry,material}=mesh
 const maps=[material.map,material.normalMap,material.roughnessMap,material.aoMap,bounce]
 if(!geometry.attributes.uv1||!geometry.attributes.uv||material.aoMap.channel!==1||
    maps.some((m,i)=>!m?.isCompressedTexture||m.colorSpace!==(i===0?T.SRGBColorSpace:i===4?T.LinearSRGBColorSpace:T.NoColorSpace)))
  throw Error('Expected compressed sRGB base, linear PBR, AO and UV2 lightmap')
 geometry.computeBoundingBox()
 const bounds=geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
 if(bounds.getSize(new T.Vector3()).distanceTo(new T.Vector3(4.10,2.10,.939))>.002)throw Error('Bay bounds mismatch')
 bounce.channel=1;bounce.flipY=false
 material.lightMap=bounce
 material.lightMapIntensity=.45
 const info={spaces:maps.map(m=>m.colorSpace),formats:maps.map(m=>m.format),triangles:geometry.index.count/3,bays:0}
 return {geometry,material,matrix:mesh.matrixWorld.clone(),info,dispose(){
  for(const texture of new Set([...maps,material.metalnessMap]))texture?.dispose()
  geometry.dispose();material.dispose()
 }}
}

// Native pocket loading uses byte-exact manifest identities; no external URLs
// and no unverified direct GLTF/KTX fetch. The legacy shell is deliberately
// retained as a visible fallback until each authored district is accepted.
import {createPocketStream} from './pocket-stream.js'
async function modelResources(model){
 const gs=new Set(),ms=new Set(),ts=new Set()
 model.scene.traverse(obj=>{if(obj.geometry)gs.add(obj.geometry);for(const m of [obj.material].flat()){if(!m)continue;ms.add(m);for(const value of Object.values(m))if(value?.isTexture)ts.add(value)}})
 for(const t of await model.parser.getDependencies('texture'))if(t?.isTexture)ts.add(t)
 return {gs,ms,ts}
}
function disposeModel({gs,ms,ts}){for(const t of ts)t.dispose();for(const m of ms)m.dispose();for(const g of gs)g.dispose()}
function verifyArcade(model,bounce){
 model.scene.updateMatrixWorld();const mesh=model.scene.getObjectByName('Spandrel')
 if(!mesh?.isMesh)throw Error('Missing native arcade mesh')
 const {geometry,material}=mesh,maps=[material.map,material.normalMap,material.roughnessMap,material.aoMap,bounce]
 if(!geometry.attributes.uv1||!geometry.attributes.uv||material.aoMap.channel!==1||
 maps.some((m,i)=>!m?.isCompressedTexture||m.colorSpace!==(i===0?T.SRGBColorSpace:i===4?T.LinearSRGBColorSpace:T.NoColorSpace)))throw Error('Invalid compressed material slots')
 geometry.computeBoundingBox();const bounds=geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
 if(bounds.getSize(new T.Vector3()).distanceTo(new T.Vector3(4.10,2.10,.939))>.002)throw Error('Bay bounds mismatch')
 bounce.channel=1;bounce.flipY=false;material.lightMap=bounce;material.lightMapIntensity=.45
 return {geometry,material,matrix:mesh.matrixWorld.clone(),maps,info:{spaces:maps.map(m=>m.colorSpace),formats:maps.map(m=>m.format),triangles:geometry.index.count/3,bays:0}}
}
export async function nativePocketStream(renderer,env,pipeline,metric=null){
 const path=new URL('./assets/pockets.json',location.href);const response=await fetch(path,{cache:'no-store',redirect:'error'});if(!response.ok)throw Error('Pocket manifest request failed')
 const manifest=await response.json(),loaders=getStaticLoaders(renderer),byPath=new Map(manifest.assets.map(a=>[a.path,a.sha256]));let mounted=null,metricMounted=null,serial=0
 const life={decoded:{glb:0,ktx2:0},disposed:{glb:0,ktx2:0},disposalEvents:{geometry:0,material:0,texture:0},ownedEvents:{geometry:0,material:0,texture:0}}
 const track=(obj,type)=>{life.ownedEvents[type]++;obj.addEventListener('dispose',()=>life.disposalEvents[type]++)}
 const stream=createPocketStream(manifest,{
  async fetchBytes(a,signal){const url=new URL(a.path,location.href);if(url.origin!==location.origin)throw Error('External district asset');const r=await fetch(url,{signal,redirect:'error'});if(!r.ok)throw Error('District request failed '+r.status);return new Uint8Array(await r.arrayBuffer())},
  async sha256(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('')},
  async decode(a,bytes){const buffer=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
   if(a.type==='glb'){const value=await loaders.gltf.parseAsync(buffer,new URL('./assets/models/',location.href).href);const owned=await modelResources(value);for(const g of owned.gs)track(g,'geometry');for(const m of owned.ms)track(m,'material');for(const t of owned.ts)track(t,'texture');life.decoded.glb++;return {type:a.type,value,owned}}
   if(a.type==='ktx2'){const value=await new Promise((resolve,reject)=>loaders.ktx2.parse(buffer,resolve,reject));track(value,'texture');life.decoded.ktx2++;return {type:a.type,value}};
   throw Error('Unsupported pocket payload type')
  },
  async disposeAsset(handle){if(handle.type==='glb')disposeModel(handle.owned);else handle.value.dispose();life.disposed[handle.type]++},
  async prepareScene({bundles,handles}){
   let arcade=null
   if(bundles.includes('wukang')&&byPath.has('assets/models/arcade.glb')){
    const model=handles.get(byPath.get('assets/models/arcade.glb'))?.value,bounce=handles.get(byPath.get('assets/models/indirect.ktx2'))?.value
    if(!model||!bounce)throw Error('Incomplete native Wukang pocket')
    // Same handles survive retained/preloaded transitions; bind once.
    arcade=mounted?.model===model&&mounted.bounce===bounce?mounted:{...verifyArcade(model,bounce),model,bounce,serial:++serial}
    for(const tex of arcade.maps)renderer.initTexture(tex)
   }
   // This pilot replaces only non-colliding decorative spandrels; the
   // existing floor, controller and full shared legacy silhouette remain.
   let city=null
   if(metric&&['bund','ferry','lujiazui'].some(id=>bundles.includes(id))&&byPath.has('assets/models/metric-heroes.glb')){
    const entries=[...byPath].filter(([path])=>/^assets\/models\/metric-[a-z-]+\.glb$/.test(path)).map(([path,sha])=>({key:path.slice('assets/models/metric-'.length,-4),model:handles.get(sha)?.value})).sort((a,b)=>a.key.localeCompare(b.key));
    if(entries.some(entry=>!entry.model)||!['context','heroes','east-context','west-promenade'].every(key=>entries.some(entry=>entry.key===key)))throw Error('Incomplete metric shared horizon')
    city=metricMounted?.length===entries.length&&metricMounted.every((entry,i)=>entry.model===entries[i].model&&entry.key===entries[i].key)?metricMounted:entries
   }
   return {arcade,city,ready:{decodeUpload:true,collision:true,route:true,visibleContinuity:true}}
  },
  commitVisible(staged){if(metric&&staged.city!==metricMounted){metric.mount(staged.city,pipeline);metricMounted=staged.city}if(staged.arcade===mounted)return;const old=mounted;if(old)env.unmountArcade(pipeline);try{if(staged.arcade)env.mountArcade(staged.arcade,pipeline);mounted=staged.arcade}catch(e){env.unmountArcade(pipeline);if(old)env.mountArcade(old,pipeline);throw e}},
  async disposeScene(){} // asset leases own the actual GLTF/KTX resources
 })
 return {update:stream.update,wait:stream.wait,snapshot:()=>({...stream.snapshot(),slot:env.arcadeStatus(),generation:mounted?.serial??null,lifecycle:JSON.parse(JSON.stringify(life)),rendererMemory:{...renderer.info.memory}}),async close(){if(mounted)env.unmountArcade(pipeline);mounted=null;if(metricMounted){metric.mount(null,pipeline);metricMounted=null}await stream.close()}}
}
