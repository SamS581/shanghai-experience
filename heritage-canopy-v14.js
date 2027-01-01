import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import hull from './reference/hero-canopy-v14.json' with {type:'json'};
import {worldEN} from './heritage-geometry.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
// CC0 scan RGB is opaque; physical blade geometry carries its edge, so no alpha-MSAA or false white/cyan fringes.
function blade(variant,lod){
 const near=[[0,-.055,0],[.28,-.43,.04],[.58,-.52,-.04],[.84,-.32,.035],[1,0,0],[.84,.32,.035],[.58,.52,-.04],[.28,.43,.04],[.43,0,.11]];
 const mid=[[0,0,0],[.48,-.51,0],[1,0,0],[.48,.51,0],[.46,0,.10]],far=[[0,0,0],[.49,-.50,0],[1,0,0],[.49,.50,0]];
 const p=lod===0?near:lod===1?mid:far,idx=lod===0?[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]:lod===1?[0,1,4,1,2,4,2,3,4,3,0,4]:[0,1,2,0,2,3],g=new T.BufferGeometry();let uv=[];
 for(const [x,y] of p)uv.push((variant%2*256+8+x*240)/512,1-(Math.floor(variant/2)*256+8+(.5-y*.83)*240)/512);
 g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
function tube(pieces,a,b,r0,r1,sides=6){let d=b.clone().sub(a);if(d.length()<.015)return;let g=new T.CylinderGeometry(r1,r0,d.length(),sides,1,false);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP,d.normalize()));g.translate(...a.clone().lerp(b,.5).toArray());const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*Math.max(.4,a.distanceTo(b)/1.2));pieces.push(g.toNonIndexed());g.dispose();}
export function generateHeroCanopyV14(c,profile,terrain=null){
 const roots=c.trees.slice(4,6).map(t=>[...t.center]);let r=rng(141414),range=(a,b)=>a+(b-a)*r();const wood=[],records=[];let minClear=Infinity,lowRejected=0,leafCount=0;const batches=Array.from({length:2},()=>Array.from({length:4},()=>[]));
 // Source world y is old absolute, translated by the lower-ground profile at each exact original root. No guessed sky-height transform.
 const sourceWorld=(j,e,y,s)=>worldEN(e,s,y-roots[j][1]+profile.grade(roots[j][2])-.04);
 const sourceCells=Array.from({length:2},(_,j)=>hull.cells.filter(x=>x[0]===j));
 for(let j=0;j<2;j++){
  const [e,y,s]=roots[j],root=sourceWorld(j,e,y,s),cells=sourceCells[j],h=Math.max(...cells.map(q=>q[2]-y));if(terrain)minClear=Math.min(minClear,terrain.bounds(s).lo-e);
  const trunk=[root,root.clone().add(V(.06,h*.16,-.08)),root.clone().add(V(.16,h*.31,.04)),root.clone().add(V(.08,h*.49,.16)),root.clone().add(V(-.08,h*.65,.24)),root.clone().add(V(-.20,h*.79,.12))],rad=[.36,.29,.23,.16,.09,.028];for(let k=1;k<trunk.length;k++)tube(wood,trunk[k-1],trunk[k],rad[k-1],rad[k],10);
  // 14 woody boughs distributed into occupied crown lobes; secondary forks and cell twig clusters attached to nearest bough.
  const targets=[];for(let k=0;k<14;k++){const a=k*2.39996323,level=.37+.54*((k*7)%14)/14,tx=Math.cos(a)*3.2,tz=Math.sin(a)*3.2,goal=cells.reduce((best,q)=>{let err=(q[1]-e-tx)**2+(q[3]-s-tz)**2+(.70*(q[2]-y-h*level))**2;return !best||err<best[0]?[err,q]:best},null)[1];const end=sourceWorld(j,...goal.slice(1,4)),st=trunk[clamp(Math.round(level*4),1,4)],mid=st.clone().lerp(end,.53).add(V(0,.35,0));tube(wood,st,mid,.13,.057,8);tube(wood,mid,end,.057,.020,7);targets.push([mid,end]);}
  // Stratified rounds across all cells avoid hollow canopy when LOD reduces count. Every cell receives first samples before additional density.
  let eligible=cells.map((q,i)=>({q,i,center:sourceWorld(j,...q.slice(1,4))}));
  for(const z of eligible){let nearest=targets.reduce((best,b)=>{let d=z.center.distanceToSquared(b[1]);return !best||d<best[0]?[d,b]:best},null)[1];let st=nearest[0].clone().lerp(nearest[1],range(.48,1)),tip=z.center.clone();if(z.i%3===0)tube(wood,st,tip,.012,.003,4);z.dir=tip.clone().sub(st).normalize();if(z.dir.lengthSq()<.5)z.dir=V(.25,.7,.25).normalize();}
  for(let round=0;round<22;round++)for(const {q,i,center,dir} of eligible){if(round>9&&q[4]<3)continue;let at=center.clone().add(V(range(-.34,.34),range(-.34,.34),range(-.34,.34)));let en=12.550708083330177-at.x,ss=-452.5943499999389-at.z;if(terrain&&ss>=terrain.a&&ss<=terrain.b&&en>=terrain.bounds(ss).lo-.25&&at.y<2.1){lowRejected++;continue;}
   const f=dir.clone().multiplyScalar(range(.25,.65)).add(V(range(-1,1),range(-.68,.7),range(-1,1))).normalize();if(f.lengthSq()<.5)continue;let side=f.clone().cross(Math.abs(f.y)>.92?V(1,0,0):UP).normalize().applyAxisAngle(f,range(-1.3,1.3)),n=f.clone().cross(side).normalize(),len=range(.18,.29),wid=len*range(.56,.82);let tint=range(.59,1.03)*(q[2]<4?.86:1.04),c0=new T.Color(tint*range(.79,1.01),tint*range(.90,1.13),tint*range(.68,.91));batches[j][(i+round)%4].push({f,side,n,at,len,wid,color:c0});leafCount++;
  }
  records.push({treeIndex:j+4,rootOld:roots[j],rootWorld:root.toArray(),hullCells:cells.length,highestSourceM:h,leafCount:batches[j].reduce((a,b)=>a+b.length,0)});
 }
 const g=mergeGeometries(wood);wood.forEach(x=>x.dispose());return {wood:g,batches,audit:{records,leafCount,lowRejected,rootClearanceM:minClear,woodTriangles:g.attributes.position.count/3,rawFitCells:hull.rawOccupied,coarseCells:hull.cells.length,fitOnly:hull.fitIds,interpretation:'T4/T5 evergreen union from fit-only source projections with bounded inferred depth; original root locations retained. No inferred individual true crown identity. T6 retained unchanged: its separate autumn silhouette remains unqualified.'}};
}
export function addHeroCanopyV14(planting,c,profile,terrain,{enabled=false,path='./canopy-v13b-assets',barkPath='./private-assets/heritage-v7/texture'}={}){
 const group=planting.group,original=group.children.filter(x=>x.userData.heroOriginalV14);if(!original.length)throw Error('Use V14 heroSplit street module');const out=generateHeroCanopyV14(c,profile,terrain),l=new T.TextureLoader();const leaf=new T.MeshPhysicalMaterial({color:new T.Color(.99,1.07,.91),side:T.DoubleSide,roughness:1,metalness:0,specularIntensity:.21,ior:1.45,alphaTest:0,alphaToCoverage:false});for(const [k,f] of [['map','diff'],['normalMap','nor_gl'],['roughnessMap','rough']]){let t=l.load(path+'/leaf-v13b-'+f+'.webp');t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;leaf[k]=t;}leaf.normalScale.set(.14,.14);
 const sky={value:.31};leaf.onBeforeCompile=shader=>{shader.uniforms.leafV14Sky=sky;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf14N;').replace('#include <project_vertex>',`#include <project_vertex>
 vec3 nh=normal;
 #ifdef USE_INSTANCING
 mat3 mi=mat3(instanceMatrix);nh/=vec3(dot(mi[0],mi[0]),dot(mi[1],mi[1]),dot(mi[2],mi[2]));nh=mi*nh;
 #endif
 vLeaf14N=normalize(mat3(modelMatrix)*nh);`);shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf14N;uniform float leafV14Sky;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.85,.94,1.)*leafV14Sky*(.32+.68*abs(normalize(vLeaf14N).y))*RECIPROCAL_PI;`);};leaf.customProgramCacheKey=()=> 'heritage-canopy-v14-instanced-opaque';
 const bark=new T.MeshStandardMaterial({color:0xbab4a5,roughness:.89});for(const [k,f] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){let t=l.load(barkPath+'/street-bark-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;bark[k]=t;}bark.normalScale.set(.66,.66);const wood=new T.Mesh(out.wood,bark);wood.name='V14 Hero evergreen rooted articulated woody structure';wood.castShadow=wood.receiveShadow=true;group.add(wood);
 const lods=[[],[],[]],m4=new T.Matrix4();for(let j=0;j<2;j++)for(let v=0;v<4;v++){let arr=out.batches[j][v];for(let i=0;i<3;i++){const n=Math.max(1,Math.floor(arr.length*[1,.56,.27][i])),mesh=new T.InstancedMesh(blade(v,i),leaf,n);mesh.name=`V14 opaque canopy T${j+4} LOD${i} blade${v}`;for(let k=0;k<n;k++){let a=arr[k],sc=[1,1.15,1.36][i];m4.makeBasis(a.f.clone().multiplyScalar(a.len*sc),a.side.clone().multiplyScalar(a.wid*sc),a.n.clone().multiplyScalar(a.wid*sc));m4.setPosition(a.at);mesh.setMatrixAt(k,m4);mesh.setColorAt(k,a.color);}mesh.computeBoundingSphere();mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);lods[i].push(mesh);}}
 let on=false,level=0;function vis(){for(const q of original)q.visible=!on;wood.visible=on;lods.forEach((g,i)=>g.forEach(q=>q.visible=on&&i===level));}function setEnabled(v){on=!!v;vis();}function update(camera){if(!camera)return;let d=Math.min(...out.audit.records.map(t=>camera.position.distanceTo(V(...t.rootWorld))));let next=d<35?0:d<75?1:2;if(next!==level){level=next;vis();}}function setMode(mode){sky.value=mode==='day'?.58:mode==='night'?.10:.31;}setEnabled(enabled);
 return {setEnabled,setMode,update,audit:()=>({...out.audit,enabled:on,level,originalBatches:original.length,lodMeshes:lods.map(g=>g.length),lodLeaves:lods.map(g=>g.reduce((n,x)=>n+x.count,0)),lodTriangles:lods.map(g=>g.reduce((n,x)=>n+x.count*x.geometry.index.count/3,0)),remainingTreesAndPlantingUnchanged:true})};
}
