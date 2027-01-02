import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { DEFAULT_PARAMS, type HumanParams } from '../src/core/params';
import { buildHuman } from '../src/core/human';
import { MOCAP_INFO } from '../src/core/anim/clips/mocap-info';
import { planExport, runExport } from '../src/export';
import { nodeLibrary } from './node-assets';
const clips=['walk_relaxed','walk_brisk','stand_easy','stand_tall'];
for(const id of clips) if(MOCAP_INFO[id]?.source!=='100style') throw Error(`Unapproved motion ${id}`);
const variants: Partial<HumanParams>[]=[
 {name:'civilian_a',skin:'young_asian_male',seed:8101,gender:1,age:.55,muscle:.49,weight:.48,height:.53,african:.16,asian:.62,caucasian:.22,hair:'short02',outfit:'male_casualsuit02',shoes:'shoes01'},
 {name:'civilian_b',skin:'young_caucasian_female',seed:8102,gender:0,age:.59,muscle:.43,weight:.55,height:.48,african:.23,asian:.34,caucasian:.43,hair:'bob02',outfit:'female_casualsuit01',shoes:'shoes02'}
];
const out=resolve(process.argv[2]??'civilian-pilot'); await mkdir(out,{recursive:true});
const lib=await nodeLibrary();
const params=variants.map(v=>({...structuredClone(DEFAULT_PARAMS),...v,faceShapes:false,speechShapes:false,expression:'neutral' as const}));
await writeFile(resolve(out,'params.json'),JSON.stringify({params,clips},null,2));
for(const p of params){
 const ch=await buildHuman(lib,p,{onStage:s=>console.log(p.name,'BUILD',s)});
 console.log('BUILD_RESULT',p.name,ch.height,ch.mesh?.positions?.length,ch.mesh?.groups?.length);
 const settings={mode:'animated' as const,format:'glb' as const,clips,packaging:'embedded' as const,clipMesh:false,rootMotion:true,loopSuffix:false,weaponFile:'held' as const,vehicleFile:false,stageProps:false};
 const plan=planExport(ch,settings);
 const actual=plan.files.flatMap(f=>f.clips);
 if(actual.length!==clips.length||actual.some(id=>!clips.includes(id)))throw Error('Unexpected motion export');
 const f=await runExport(lib,ch,plan,{onProgress:(what,f)=>console.log(p.name,what,f)});
 await writeFile(resolve(out,f.name),f.data);
 console.log('EXPORTED',f.name,f.data.length,ch.height);
}
await writeFile(resolve(out,'ATTRIBUTION.txt'),'Human meshes, clothing, skins, morphs and skeleton derive from MakeHuman Community core CC0 assets (https://static.makehumancommunity.org/about/license.html). Retargeted relaxed/brisk walk and stand at ease/tall motions: Ian Mason, Sebastian Starke and Taku Komura, 100STYLE Dataset, https://zenodo.org/records/8127870, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Retargeted and baked using the Ara 3D Gen tool (MIT code). Synthetic characters; no depiction of specific visitors.\n');
