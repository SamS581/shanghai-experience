import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import assert from 'node:assert/strict'
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
const doc=await io.read('private/insert-source.glb'),root=doc.getRoot()
assert.ok(!root.listNodes().some(n=>n.getName()==='Ashlar'))
for(const m of root.listMeshes())for(const p of m.listPrimitives()){
 const a=p.getAttribute('POSITION'),v=[]
 for(let i=0;i<a.getCount();i++){
  a.getElement(i,v)
  assert.ok(Math.abs(v[0])<=1.676&&v[1]>=.299&&v[1]<=4.851&&v[2]<-.1&&v[2]>-.84,JSON.stringify([m.getName(),v]))
 }
}
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:'quantize'})
await io.write('private/insert.glb',doc)
