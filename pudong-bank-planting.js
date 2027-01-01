// Preserve the prior model's 92 inferred trunk locations and all 644 original
// crown component extents. New visual foliage is reconstructed appearance, not
// survey/photogrammetric leaf geometry or exact species.
import * as T from 'three'
import {toWorld} from './bund-frame.js'
const centre=a=>a.min.map((x,i)=>(a.max[i]+x)/2)
const extent=a=>a.min.map((x,i)=>(a.max[i]-x)/2)
const pos=(x,y,z)=>new T.Vector3(...toWorld(x,-y,z+1.97))
export function addBankPlanting(scene,components){
 if(components.length!==736)throw new Error('expected 92 prior tree groups')
 const result=new T.Group();scene.add(result);result.name='Prior-bank planting appearance trial'
 let seed=210332;function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const bark=new T.MeshStandardMaterial({color:0x584f3c,roughness:.89})
 const foliage=new T.MeshStandardMaterial({color:0x9ca96d,roughness:.86,metalness:0})
 const leafMat=new T.MeshStandardMaterial({color:0xa7b777,roughness:.9,side:T.DoubleSide})
 // Warm ground-facing illumination varies by height and along the tree row.
 // This is a lighting approximation conditioned on photos, not a reconstruction
 // of real luminaires. Geometry stays animated-independent and nonbillboarded.
 const strength={value:0}
 for(const m of [foliage,leafMat]){
 m.onBeforeCompile=shader=>{
  shader.uniforms.treeNight=strength;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeafWorld;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 treeP=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ntreeP=instanceMatrix*treeP;\n#endif\nvLeafWorld=(modelMatrix*treeP).xyz;')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLeafWorld;uniform float treeNight;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float uplight=pow(.5+.5*cos(vLeafWorld.z*.145),4.)*(.25+.75*exp(-max(0.,vLeafWorld.y-1.)*.095));
    float speck=.7+.3*sin(vLeafWorld.x*5.3)*sin(vLeafWorld.z*6.7);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.40,.64,.20)*uplight*treeNight*speck;`)
 };m.customProgramCacheKey=()=> 'bank-planting-uplight-v1'
 }
 const trunkMesh=new T.InstancedMesh(new T.CylinderGeometry(.63,1,2,8),bark,92)
 const lobes=new T.IcosahedronGeometry(1,2);const vv=lobes.attributes.position;for(let i=0;i<vv.count;i++){const p=new T.Vector3().fromBufferAttribute(vv,i),h=1+.09*Math.sin(p.x*11.+p.z*6.)*Math.cos(p.y*8.-p.z*4.);p.multiplyScalar(h);vv.setXYZ(i,p.x,p.y,p.z)}lobes.computeVertexNormals()
 const crownMesh=new T.InstancedMesh(lobes,foliage,644)
 const leafGeo=new T.IcosahedronGeometry(1,0); // clusters of leaves, not individual surveyed leaves
 const N=48;const leafMesh=new T.InstancedMesh(leafGeo,leafMat,644*N)
 const dummy=new T.Object3D();let j=0,k=0
 const shades=[0x35502d,0x537043,0x718743,0x56672f,0x6a8253]
 function instance(mesh,i,p,scale,rot,color){dummy.position.copy(p);dummy.scale.copy(scale);dummy.rotation.set(...rot);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);if(color!==undefined)mesh.setColorAt(i,new T.Color(color))}
 for(let i=0;i<92;i++){
   const trunk=components[i*8],tr=centre(trunk),te=extent(trunk)
   instance(trunkMesh,i,pos(...tr),new T.Vector3(te[0],te[2],te[1]),[0,rng()*Math.PI,0])
   for(let l=0;l<7;l++){
     const a=components[i*8+l+1],c=centre(a),e=extent(a);const P=pos(...c)
     const S=new T.Vector3(e[0],e[2],e[1])
     const color=shades[Math.floor(rng()*shades.length)]
     instance(crownMesh,j++,P,S.clone().multiplyScalar(.79),[0,rng()*6.28,0],color)
     for(let q=0;q<N;q++){
       const z=2*rng()-1,theta=rng()*6.283,rr=Math.sqrt(1-z*z),v=new T.Vector3(rr*Math.cos(theta),z,rr*Math.sin(theta))
       v.multiply(S).multiplyScalar(.70+.26*rng()).add(P)
       const f=.17+.26*rng()
       instance(leafMesh,k++,v,new T.Vector3(f*(.7+rng()),f*.65,f*(.7+rng())),[rng()*3.14,rng()*6.28,rng()*3.14],shades[Math.floor(rng()*shades.length)])
     }
   }
 }
 for(const m of [trunkMesh,crownMesh,leafMesh]){m.computeBoundingSphere();result.add(m)}
 return {group:result,setMode(mode){strength.value=mode==='night'?2.4:mode==='dusk'?.8:0},trunks:92,crowns:644,leafClusters:644*N}
}
