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
