import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {readFileSync} from 'node:fs'
const buf=readFileSync('private-assets/pudong-architectural-heroes-meshopt.glb')
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
loader.register(parser=>({name:'metrics',beforeRoot(){parser.json.materials=parser.json.materials.map(({name})=>({name}))}}))
const {scene}=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
scene.updateMatrixWorld()
scene.traverse(o=>{
 if(!o.isMesh||!o.material.name.includes('Pearl'))return
 const p=o.geometry.attributes.position,levels=new Map()
 for(let i=0;i<p.count;i++){
  const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
  const h=+v.y.toFixed(1),r=Math.hypot(v.x-869.1864,v.z+243.77055)
  levels.set(h,Math.max(levels.get(h)||0,+r.toFixed(1)))
 }
 console.log(o.material.name,[...levels].sort((a,b)=>a[0]-b[0]).map(x=>x.join('/')).join(' '))
})
