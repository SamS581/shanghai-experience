// Reproduce installed V89 reflection shader strings from actual source constructors; no browser/GPU.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import * as T from 'three';import {Water} from 'three/addons/objects/Water.js';import {Reflector} from 'three/addons/objects/Reflector.js';
import {applyDirectionalWater} from './pudong-atmospheric-study.js';import {applyRiverChop} from './pudong-river-chop.js';import {applyRiverReflV4} from './pudong-river-refl-v4.js';import {installF09WakeV2} from './.slice-components-f09/ferry-wake-f09-v2.js';import {installF10WaterV2} from './.slice-f10/ferry-water-f10-v2.js';import {addNanjingReflectionV70} from './nanjing-reflection-v70.js';import {addNanjingPavingV35} from './nanjing-paving-v35.js';import {patchNanjingFinish56} from './nanjing-paving-v56.js';
const sha=s=>createHash('sha256').update(s).digest('hex');
export async function makeReflectionV89(){
 const src=await readFile('pudong-preview-v49-smaa.js','utf8'),start=src.indexOf('const water=new Water('),end=src.indexOf('const architectureTrial=',start);if(start<0||end<0)throw Error('Missing actual Water source');
 const scene=new T.Scene(),n=new T.DataTexture(),params=new URLSearchParams('waterv4=1'),win={PUDONG_RIVER_CHOP:true},section=src.slice(start,end);
 const water=new Function('T','Water','n','scene','params','window','contextVariant','atmosphereTrial','waterStudy','applyDirectionalWater','applyRiverChop','applyRiverReflV4',section+'return water;')(T,Water,n,scene,params,win,true,true,true,applyDirectionalWater,applyRiverChop,applyRiverReflV4);
 installF09WakeV2(water,{enabled:false,traffic:true});installF10WaterV2(water,{textures:{gravity:new T.Texture(),chop:new T.Texture(),capillary:new T.Texture()},enabled:false});
 const ms=await readFile('.slice-components-v6/heritage-ground.js','utf8'),a=ms.indexOf('const shader={'),b=ms.indexOf('const mirror=new Reflector',a);if(a<0||b<0)throw Error('Missing actual wet stone source');
 const mirrorSection=ms.slice(a,b),shader=new Function(mirrorSection+'return shader;')(),geom=new T.PlaneGeometry(10,10).rotateX(-Math.PI/2),floor=new T.Mesh(geom,new T.MeshStandardMaterial()),mirror=new Reflector(geom.clone(),{shader,textureWidth:512,textureHeight:384,multisample:0,clipBias:.0016,color:0xbbc5d3});mirror.rotation.x=-Math.PI/2;mirror.material.transparent=true;mirror.material.depthWrite=false;
 const nj={floor,rows:[{center:[0,0]}],allowed:()=>true};addNanjingReflectionV70(nj,mirror,{enabled:true});
 const prev=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=()=>new T.Texture();try{addNanjingPavingV35(nj,{enabled:true});}finally{T.TextureLoader.prototype.load=prev;}
 const pin=(m,source)=>({fragmentSHA256:sha(m.fragmentShader),vertexSHA256:sha(m.vertexShader),fragmentChars:m.fragmentShader.length,vertexChars:m.vertexShader.length,sourceSnippetSHA256:sha(source)});
 const wetV35=pin(mirror.material,mirrorSection),finish=patchNanjingFinish56(floor,mirror,{enabled:true}),wetV56=pin(mirror.material,mirrorSection);
 const pins={waterV44:pin(water.material,section),wetV35,wetV56,limits:'V89 actual V49 source Water + F09/F10, V6 wet mirror + V70 receiver and exact V56 on/off. Native dummy textures only. Shader and sampler pins checked at runtime.'};
 return {water,mirror,scene,finish,pins};
}
if(process.argv.includes('--pins'))console.log(JSON.stringify((await makeReflectionV89()).pins,null,2));
