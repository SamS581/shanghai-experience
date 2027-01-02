import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import * as T from 'three';import {Water} from 'three/addons/objects/Water.js';import {Reflector} from 'three/addons/objects/Reflector.js';
import {applyDirectionalWater} from './pudong-atmospheric-study.js';import {applyRiverChop} from './pudong-river-chop.js';import {applyRiverReflV4} from './pudong-river-refl-v4.js';import {installF09WakeV2} from './.slice-components-f09/ferry-wake-f09-v2.js';import {installF10WaterV2} from './.slice-f10/ferry-water-f10-v2.js';import {addNanjingReflectionV35} from './nanjing-reflection-v35.js';
const sha=s=>createHash('sha256').update(s).digest('hex');
export async function makeExactReflectionReceivers(){
const src=await readFile('pudong-preview-v31-skyline.js','utf8'),start=src.indexOf('const water=new Water('),end=src.indexOf('const architectureTrial=',start);if(start<0||end<0)throw Error('Missing exact Water constructor');
const scene=new T.Scene(),n=new T.DataTexture(),params=new URLSearchParams('waterv4=1'),win={PUDONG_RIVER_CHOP:true};
const section=src.slice(start,end);const water=new Function('T','Water','n','scene','params','window','contextVariant','atmosphereTrial','waterStudy','applyDirectionalWater','applyRiverChop','applyRiverReflV4',section+'return water;')(T,Water,n,scene,params,win,true,true,true,applyDirectionalWater,applyRiverChop,applyRiverReflV4);
installF09WakeV2(water,{enabled:false,traffic:true});installF10WaterV2(water,{textures:{gravity:new T.Texture(),chop:new T.Texture(),capillary:new T.Texture()},enabled:false});
const ms=await readFile('.slice-components-v6/heritage-ground.js','utf8'),a=ms.indexOf('const shader={'),b=ms.indexOf('const mirror=new Reflector',a);if(a<0||b<0)throw Error('Missing exact wet stone shader');
const mirrorSection=ms.slice(a,b);const shader=new Function(mirrorSection+'return shader;')();const geom=new T.PlaneGeometry(10,10).rotateX(-Math.PI/2);const mirror=new Reflector(geom.clone(),{shader,textureWidth:512,textureHeight:384,multisample:0,clipBias:.0016,color:0xbbc5d3});mirror.rotation.x=-Math.PI/2;
addNanjingReflectionV35({floor:{geometry:geom},rows:[{center:[0,0]}],allowed:()=>true},mirror,{enabled:true});
const pin=(m,source)=>({fragmentSHA256:sha(m.fragmentShader),vertexSHA256:sha(m.vertexShader),fragmentChars:m.fragmentShader.length,vertexChars:m.vertexShader.length,sourceSnippetSHA256:sha(source)});
const out={waterV44:pin(water.material,section),wetV35:pin(mirror.material,mirrorSection),limits:'Exact source-derived shader text only. Dummy native textures, no WebGL or visual claim. Runtime shader byte hash must match, target uniform/settings gated separately.'};return {water,mirror,scene,pins:out};
}
if(process.argv.includes('--pins'))console.log(JSON.stringify((await makeExactReflectionReceivers()).pins,null,2));
