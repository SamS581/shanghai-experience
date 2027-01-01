import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import hull from './reference/hero-canopy-v15.json' with {type:'json'};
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
export function generateHeroCanopyV15(c,profile,terrain=null){
 const roots=c.trees.slice(4,7).map(t=>[...t.center]);let r=rng(151515),range=(a,b)=>a+(b-a)*r();const wood=[],records=[];let minClear=Infinity,lowRejected=0,leafCount=0;const batches=Array.from({length:3},()=>Array.from({length:4},()=>[]));
 // Source world y is old absolute, translated by the lower-ground profile at each exact original root. No guessed sky-height transform.
 const sourceWorld=(j,e,y,s)=>worldEN(e,s,y-roots[j][1]+profile.grade(roots[j][2])-.04);
 const sourceCells=Array.from({length:3},(_,j)=>hull.cells.filter(x=>x[0]===j));
 for(let j=0;j<3;j++){
  const [e,y,s]=roots[j],root=sourceWorld(j,e,y,s),cells=sourceCells[j],h=Math.max(...cells.map(q=>q[2]-y));if(terrain)minClear=Math.min(minClear,terrain.bounds(s).lo-e);
  const amber=j===2,trunk=[root,root.clone().add(V(.06,h*.16,-.08)),root.clone().add(V(.16,h*.31,.04)),root.clone().add(V(.08,h*.49,.16)),root.clone().add(V(-.08,h*.65,.24)),root.clone().add(V(-.20,h*.79,.12))],rad=(amber?[.20,.16,.12,.08,.04,.013]:[.36,.29,.23,.16,.09,.028]);for(let k=1;k<trunk.length;k++)tube(wood,trunk[k-1],trunk[k],rad[k-1],rad[k],10);
  // Fit-only source descriptors nominate irregular lobe positions; weighted farthest-point sampling distributes real boughs across the measured union rather than symmetric radiating spokes.
  const lobes=[],L=amber?11:21;let first=cells.reduce((best,q)=>q[2]>best[2]?q:best,cells[0]);lobes.push(first);
  function dist(a,b){return (a[1]-b[1])**2+(a[2]-b[2])**2+(a[3]-b[3])**2;}
  for(let k=1;k<L;k++){let best=null;for(const q of cells){let nearest=Math.min(...lobes.map(v=>dist(q,v))),score=nearest*(.55+.45*q[5])*(.87+.13*clamp(q[6]/32,.5,1.8));if(!best||score>best[0])best=[score,q];}lobes.push(best[1]);}
  const targets=lobes.map((goal,i)=>{const end=sourceWorld(j,...goal.slice(1,4)),level=clamp((goal[2]-y)/h,0,1),st=trunk[clamp(Math.round(level*4)-1,1,4)],mid=st.clone().lerp(end,range(.43,.64)).add(V(range(-.22,.22),range(.18,.48),range(-.23,.23))),size=amber?.62:1.;tube(wood,st,mid,.13*size,.050*size,8);tube(wood,mid,end,.050*size,.016*size,7);return {mid,end,goal,phase:range(0,6.283),tint:range(.77,1.21)};});
  // Each occupied coarse cell contains distinct local branchlets; their leaf pairs are physically attached to twig paths. Lobe spacing and dark-fraction proxy vary the visible density, with enough inner foliage to retain the observed dense evergreen core.
  const eligible=cells.map((q,i)=>({q,i,center:sourceWorld(j,...q.slice(1,4)),lobe:targets.reduce((best,b)=>dist(q,b.goal)<dist(q,best.goal)?b:best,targets[0])}));
  let twigs=[];for(const {q,i,center,lobe} of eligible){const D=clamp(q[5],.1,1),Y=clamp(q[6],12,80),rel=center.clone().sub(lobe.end),distance=rel.length(),branchDensity=(.79+.21*Math.cos(rel.x*2.7+rel.y*1.35+rel.z*2.2+lobe.phase)),edge=clamp(D,amber?.28:.49,1),count=amber?Math.round(1.0+2.2*edge*branchDensity):Math.round(1.7+2.7*edge*branchDensity),near=amber?.24:.34;
   let parent=lobe.mid.clone().lerp(lobe.end,range(.50,.95));if(i%3===0)tube(wood,parent,center,.010,.003,4);
   for(let k=0;k<count;k++){let mid=center.clone().add(V(range(-near,near),range(-near,near),range(-near,near))),dir=mid.clone().sub(parent).normalize().add(V(range(-.64,.64),range(-.35,.72),range(-.64,.64))).normalize(),st=mid.clone().addScaledVector(dir,-range(.10,.24)),end=mid.clone().addScaledVector(dir,range(.04,.18));if(k===0||amber)tube(wood,st,end,amber?.005:.006,.0018,4);let side=dir.clone().cross(Math.abs(dir.y)>.92?V(1,0,0):UP).normalize();twigs.push({j,i,q,lobe,st,end,dir,side,n:amber?5:6,base:(Math.pow(Y/(amber?36:25),1.25)*lobe.tint),edge});}
  }
  // Emit stratified leaf pairs by round, not by entire twig; reduced LOD preserves the full crown and color lobes.
  for(let round=0;round<6;round++)for(const t of twigs){if(round>=t.n)continue;let {q,i,dir,side,st,end,base,edge}=t;let at=st.clone().lerp(end,.13+.81*round/(t.n-1)).addScaledVector(side,(round%2?1:-1)*range(.008,.025));let en=12.550708083330177-at.x,ss=-452.5943499999389-at.z;if(terrain&&ss>=terrain.a&&ss<=terrain.b&&en>=terrain.bounds(ss).lo-.25&&at.y<2.1){lowRejected++;continue;}
   const f=dir.clone().multiplyScalar(range(.28,.65)).addScaledVector(side,(round%2?1:-1)*range(.60,.95)).add(V(range(-.22,.22),range(-.40,.42),range(-.22,.22))).normalize();if(f.lengthSq()<.5)continue;let b=f.clone().cross(Math.abs(f.y)>.92?V(1,0,0):UP).normalize().applyAxisAngle(f,range(-1.1,1.1)),n=f.clone().cross(b).normalize(),len=amber?range(.115,.21):range(.155,.265),wid=len*range(.55,.78);let tint=clamp(base*range(.74,1.26),.45,2.4),rg=clamp(q[7]/(amber?2.08:1.43),.78,1.27),br=clamp(q[8]/(amber?.43:.32),.68,1.45),c0=new T.Color(tint*rg,tint,tint*br);batches[j][(i+round)%4].push({f,side:b,n,at,len,wid,color:c0});leafCount++;
  }
  records.push({treeIndex:j+4,rootOld:roots[j],rootWorld:root.toArray(),hullCells:cells.length,highestSourceM:h,leafCount:batches[j].reduce((a,b)=>a+b.length,0)});
 }
 const g=mergeGeometries(wood);wood.forEach(x=>x.dispose());return {wood:g,batches,audit:{records,leafCount,lowRejected,rootClearanceM:minClear,woodTriangles:g.attributes.position.count/3,rawFitCells:hull.T6Voxels,coarseCells:hull.cells.length,fitOnly:hull.fitSourceIds,interpretation:'T4/T5 evergreen union and separate smaller T6 rust crown, source-fit envelope and aggregate optical descriptors. Old root positions unchanged; local bough, lobe and leaf morphology inferred, not surveyed.'}};
}
export function addHeroCanopyV15(planting,c,profile,terrain,{enabled=false,path='./canopy-v13b-assets',barkPath='./private-assets/heritage-v7/texture',duskPalette='source-full'}={}){
 const group=planting.group,original=group.children.filter(x=>x.userData.heroOriginalV15);if(!original.length)throw Error('Use V15 heroSplit + amberSplit street module');const out=generateHeroCanopyV15(c,profile,terrain),l=new T.TextureLoader();const leaf=new T.MeshPhysicalMaterial({color:new T.Color(1,1,1),side:T.DoubleSide,roughness:1,metalness:0,specularIntensity:.21,ior:1.45,alphaTest:0,alphaToCoverage:false});for(const [k,f] of [['map','diff'],['normalMap','nor_gl'],['roughnessMap','rough']]){let t=l.load(path+'/leaf-v13b-'+f+'.webp');t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;leaf[k]=t;}leaf.normalScale.set(.14,.14);
 const sky={value:.37};leaf.onBeforeCompile=shader=>{shader.uniforms.leafV15Sky=sky;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf15N;').replace('#include <project_vertex>',`#include <project_vertex>
 vec3 nh=normal;
 #ifdef USE_INSTANCING
 mat3 mi=mat3(instanceMatrix);nh/=vec3(dot(mi[0],mi[0]),dot(mi[1],mi[1]),dot(mi[2],mi[2]));nh=mi*nh;
 #endif
 vLeaf15N=normalize(mat3(modelMatrix)*nh);`);shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf15N;uniform float leafV15Sky;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.85,.94,1.)*leafV15Sky*(.32+.68*abs(normalize(vLeaf15N).y))*RECIPROCAL_PI;`);};leaf.customProgramCacheKey=()=> 'heritage-canopy-v15-instanced-opaque';
 const amberLeaf=leaf.clone();amberLeaf.onBeforeCompile=leaf.onBeforeCompile;amberLeaf.customProgramCacheKey=leaf.customProgramCacheKey;
 const bark=new T.MeshStandardMaterial({color:0xbab4a5,roughness:.89});for(const [k,f] of [['map','Diffuse'],['normalMap','nor_gl'],['roughnessMap','Rough']]){let t=l.load(barkPath+'/street-bark-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(k==='map')t.colorSpace=T.SRGBColorSpace;bark[k]=t;}bark.normalScale.set(.66,.66);const wood=new T.Mesh(out.wood,bark);wood.name='V15 source-shape rooted articulated woody structure';wood.castShadow=wood.receiveShadow=true;group.add(wood);
 const lods=[[],[],[]],m4=new T.Matrix4();for(let j=0;j<3;j++)for(let v=0;v<4;v++){let arr=out.batches[j][v];for(let i=0;i<3;i++){const n=Math.max(1,Math.floor(arr.length*[1,.56,.27][i])),mesh=new T.InstancedMesh(blade(v,i),j===2?amberLeaf:leaf,n);mesh.name=`V15 opaque canopy T${j+4} LOD${i} blade${v}`;for(let k=0;k<n;k++){let a=arr[k],sc=[1,1.15,1.36][i];m4.makeBasis(a.f.clone().multiplyScalar(a.len*sc),a.side.clone().multiplyScalar(a.wid*sc),a.n.clone().multiplyScalar(a.wid*sc));m4.setPosition(a.at);mesh.setMatrixAt(k,m4);mesh.setColorAt(k,a.color);}mesh.computeBoundingSphere();mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);lods[i].push(mesh);}}
 let on=false,level=0;function vis(){for(const q of original)q.visible=!on;wood.visible=on;lods.forEach((g,i)=>g.forEach(q=>q.visible=on&&i===level));}function setEnabled(v){on=!!v;vis();}function update(camera){if(!camera)return;let d=Math.min(...out.audit.records.map(t=>camera.position.distanceTo(V(...t.rootWorld))));let next=d<35?0:d<75?1:2;if(next!==level){level=next;vis();}}let palette=duskPalette,modeActive='dusk';function setPalette(which){if(!['source-full','moderate'].includes(which))throw Error('unknown V15 foliage palette');palette=which;setMode(modeActive);}function setMode(mode){modeActive=mode;sky.value=mode==='day'?.58:mode==='night'?.13:.39;
 // Source color is appearance under warm dusk light, not calibrated albedo. Mode-specific aggregate color gain restores warm old-photo hue; daytime uses green evergreen and rust deciduous separately.
 if(mode==='day'){leaf.color.setRGB(.86,1.12,.84);amberLeaf.color.setRGB(1.82,.64,.85);}else if(mode==='night'){leaf.color.setRGB(2.1,.85,1.10);amberLeaf.color.setRGB(3.2,.60,1.4);}else if(palette==='moderate'){leaf.color.setRGB(2.07,.82,.97);amberLeaf.color.setRGB(3.96,.72,1.42);}else{leaf.color.setRGB(3.18,.79,1.21);amberLeaf.color.setRGB(4.25,.65,1.50);}}setMode('dusk');setEnabled(enabled);
 return {setEnabled,setMode,setPalette,update,audit:()=>({...out.audit,enabled:on,palette,level,originalBatches:original.length,lodMeshes:lods.map(g=>g.length),lodLeaves:lods.map(g=>g.reduce((n,x)=>n+x.count,0)),lodTriangles:lods.map(g=>g.reduce((n,x)=>n+x.count*x.geometry.index.count/3,0)),remainingTreesAndPlantingUnchanged:true})};
}
