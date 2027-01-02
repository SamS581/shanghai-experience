// Map-backed context only, separate from the detailed heritage block. Never
// label unobserved facades as exact. Keeps walk/reveal/ferry horizons coherent.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {bundFrame,toWorld} from './bund-frame.js'
import {makeWestContextTerrain} from './joined-terrain.js'
import heritage from './.slice-components/reference/bund-heritage-source.json' with {type:'json'}
const source=bundFrame,ids=new Set(heritage.buildings.map(b=>b.id));
const P=(e,s,h=0)=>new T.Vector3(...toWorld(e,s,h))
export function addWestContextV3(scene,{terrainPlan=null,excludeIds=[],reviewIds=[]}={}){
 const group=new T.Group();group.name='OSM provisional west-bank context';scene.add(group)
 const batches=new Map();const colors=[0x86817b,0x9b9082,0xa69b8a,0x6a7074,0x777e7f]
 const mats=colors.map((c,i)=>new T.MeshStandardMaterial({color:c,roughness:.80,metalness:i>2?.08:0}))
 const light={value:0}
 for(let i=0;i<mats.length;i++){
  const m=mats[i];m.onBeforeCompile=shader=>{
   shader.uniforms.contextNight=light;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWC,vWN;').replace('#include <project_vertex>','#include <project_vertex>\nvWC=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);')
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWC,vWN;uniform float contextNight;float h2(vec2 a){return fract(sin(dot(a,vec2(23.41,77.13)))*43758.53);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 n=abs(normalize(vWN));float h=n.x>n.z?vWC.z:vWC.x;
    vec2 grid=vec2(h/3.15,vWC.y/3.7);vec2 f=fract(grid);
    float w=smoothstep(.22,.25,f.x)*(1.-smoothstep(.76,.80,f.x))*smoothstep(.19,.22,f.y)*(1.-smoothstep(.76,.80,f.y))*(1.-smoothstep(.74,.97,n.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.10,.12),w*.75);
   `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.58,.41,.19)*w*contextNight*step(.87,h2(floor(grid)+floor(vWC.xz/27.)))*.32;`)
  };m.customProgramCacheKey=()=> 'west-inferred-context-grammar-v1';
 }
 function add(m,g){let x=batches.get(m)||[];x.push(g);batches.set(m,x)}
 const reviewed=new Map(),reviewSet=new Set(reviewIds.map(String)); let count=0;for(const b of source.context){if(b.bank!=='west'||ids.has(b.id)||excludeIds.includes(b.id)||b.ring.length<3||!Number.isFinite(b.height))continue
  const p=b.ring.map(x=>P(x[0],x[1]));const shape=new T.Shape(p.map(x=>new T.Vector2(x.x,-x.z)));
  const g=new T.ExtrudeGeometry(shape,{depth:b.height,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);
  if(terrainPlan){const n=b.ring.length,e=b.ring.reduce((s,p)=>s+p[0],0)/n,s=b.ring.reduce((z,p)=>z+p[1],0)/n;g.translate(0,terrainPlan.landGrade(e,s),0);}
  // Public OSM map footprints with provisional heights. Context surfaces are
  // simple, not representative of actual heritage detail.
  let ix=Math.abs(Array.from(b.id).reduce((a,c)=>a*17+c.charCodeAt(0),0))%mats.length;if(reviewSet.has(String(b.id))){const mesh=new T.Mesh(g,mats[ix]);mesh.name="original mapped review "+b.id;group.add(mesh);reviewed.set(String(b.id),mesh);}else add(mats[ix],g);count++;
 }
 const landMat=new T.MeshStandardMaterial({color:0x736d65,roughness:.92}),seaMat=new T.MeshStandardMaterial({color:0x83817b,roughness:.82});let land=[],wall=[],ix=[];
 for(const [s,e] of source.shoreline){land.push(...P(-640,s,-.18).toArray(),...P(e,s,-.18).toArray());wall.push(...P(e,s,-.18).toArray(),...P(e,s,-3.65).toArray());}for(let i=0;i<source.shoreline.length-1;i++){let j=2*i;ix.push(j,j+2,j+1,j+1,j+2,j+3)}
 if(terrainPlan)group.add(...makeWestContextTerrain(terrainPlan,landMat,seaMat));else for(const [data,m] of [[land,landMat],[wall,seaMat]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));g.setIndex(ix);g.computeVertexNormals();m.side=T.DoubleSide;group.add(new T.Mesh(g,m))}
 for(const [m,g] of batches){group.add(new T.Mesh(mergeGeometries(g),m));g.forEach(x=>x.dispose())}
 if(reviewSet.size!==reviewed.size)throw Error('Missing exact original reviewed footprints');return {group,count,reviewedIds:[...reviewed.keys()],setReviewReplacement(on,targets=[...reviewed.keys()]){const keys=[...new Set(targets.map(String))];if(!keys.length||keys.some(k=>!reviewed.has(k)))throw Error("Unknown exact replacement footprint");for(const k of keys)reviewed.get(k).visible=!on;return keys.every(k=>reviewed.get(k).visible!==!!on);},reviewVisibility(){return Object.fromEntries([...reviewed].map(([id,m])=>[id,m.visible]));},setMode(mode){light.value=mode==='night'?1:mode==='dusk'?.48:0}}
}
