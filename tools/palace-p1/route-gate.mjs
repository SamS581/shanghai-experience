import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makeNanjingDomainV40} from './nanjing-approach-v40.js'
import {toWorld} from './bund-frame.js'
import {Matrix4,Vector3} from 'three'
const native=JSON.parse(readFileSync(process.argv[2]))
const basis=new Matrix4().fromArray(native.native.bay.anchor).invert()
const d=makeNanjingDomainV40()
const at=(e,s)=>new Vector3(...toWorld(e,s,0)).applyMatrix4(basis)
for(const {name,view} of native.views){
 const [e,s]=view.worldEN
 assert.ok(d.allowed(e,s))
 assert.ok(Math.abs(view.eyeHeight-1.65)<.002)
 console.log(name,at(e,s).toArray())
}
let min=Infinity,probes=0
for(const {e,s} of d.path){
 const v=at(e,s)
 if(Math.abs(v.x)<2.1){min=Math.min(min,v.z);probes++}
}
assert.ok(min>4&&probes>4)
console.log({minPathClearanceM:min,probes})
