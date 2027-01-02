import {createHash} from 'node:crypto'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS,EXTMeshoptCompression,KHRTextureBasisu} from '@gltf-transform/extensions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
let control
for(const ext of ['png','ktx2']){
 const doc=await io.read('private/geometry.glb'),r=doc.getRoot()
 const find=name=>r.listMaterials().find(m=>m.getName()===name)
 const texture=key=>doc.createTexture(key).setImage(readFileSync('private/'+key+'.'+ext)).setMimeType('image/'+ext)
 const wall=find('Ashlar')
 wall.setBaseColorTexture(texture('neutral')).setNormalTexture(texture('normal')).setNormalScale(.32).setMetallicRoughnessTexture(texture('roughness')).setOcclusionTexture(texture('ao'))
 wall.getOcclusionTextureInfo().setTexCoord(1)
 wall.setExtras({indirect:'bounce.'+ext,uv:1})
 find('Glass').setAlphaMode('BLEND').setBaseColorFactor([.16,.21,.24,.24])
 if(ext==='ktx2'){
  doc.createExtension(KHRTextureBasisu).setRequired(true)
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:'quantize'})
 }
 const file='private/'+(ext==='png'?'master':'palace')+'.glb'
 await io.write(file,doc)
 const check=(await io.read(file)).getRoot()
 const prims=check.listMeshes().flatMap(m=>m.listPrimitives())
 const receiver=prims.find(p=>p.getMaterial().getName()==='Ashlar')
 assert.equal(receiver.getMaterial().getOcclusionTextureInfo().getTexCoord(),1)
 assert.ok(receiver.getAttribute('TEXCOORD_1').getArray().every(v=>v>=0&&v<=1))
 const geom=prims.map(p=>{
  const indices=p.getIndices().getArray(),hash=createHash('sha256')
  for(let i=0;i<indices.length;i+=3){
   const ids=Array.from(indices.slice(i,i+3)),j=ids.indexOf(Math.min(...ids))
   hash.update(ids.concat(ids).slice(j,j+3).join(',')+';')
  }
  for(const name of p.listSemantics().sort())hash.update(p.getAttribute(name).getArray())
  return hash.digest('hex')
 })
 if(control)assert.deepEqual(geom,control)
 control=geom
 console.log(file,prims.reduce((n,p)=>n+p.getIndices().getCount()/3,0),check.listExtensionsRequired().map(e=>e.extensionName))
}
