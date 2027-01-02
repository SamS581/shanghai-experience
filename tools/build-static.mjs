import {skies} from './skies.mjs';
import {build} from 'esbuild';
import {mkdir,readFile,writeFile,copyFile,cp} from 'node:fs/promises';
import {join} from 'node:path';
const root='dist/app';
const arcade=process.argv.includes('--arcade'),streamArcade=process.argv.includes('--stream-arcade'),metricCity=process.argv.includes('--metric-city');
if(arcade&&streamArcade)throw Error('Select one arcade loading mode');
await mkdir(root,{recursive:true});
await build({entryPoints:['main.js'],define:{__PHYSICAL__:'false',__ARCADE__:'false',__STREAM_ARCADE__:'false',__METRIC_CITY__:'false'},bundle:true,minify:true,outfile:'dist/tour.js'});
await build({entryPoints:['main.js'],define:{__PHYSICAL__:'true',__ARCADE__:String(arcade),__STREAM_ARCADE__:String(streamArcade),__METRIC_CITY__:String(metricCity)},bundle:true,format:'esm',minify:true,outfile:join(root,'tour.js')});
const src=await readFile('index.html','utf8');
if (!src.includes('<script src="dist/tour.js"></script>')) throw Error('entry script changed');
await writeFile(join(root,'index.html'),src.replace('<script src="dist/tour.js"></script>','<script type="module" src="./tour.js"></script>'));
for(const name of ['models','hdri','audio']) await mkdir(join(root,'assets',name),{recursive:true});
await skies(root);
const pockets=[{id:'horizon',assets:[],depends:[]},...['wukang','yuyuan','bund','ferry','lujiazui'].map(id=>({id,assets:[],depends:[]}))];
const assets=[];
if(arcade||streamArcade){
 const base='dist/districts/wukang/';
 const files=JSON.parse(await readFile(base+'manifest.json','utf8'));
 for(const file of ['arcade.glb','indirect.ktx2']){
  const {createHash}=await import('node:crypto');
  const bytes=await readFile(base+file);
  if(createHash('sha256').update(bytes).digest('hex')!==files.find(r=>r.file===file).sha256)throw Error(file);
  await writeFile(join(root,'assets/models',file),bytes);
  if(streamArcade){const row=files.find(r=>r.file===file);assets.push({path:'assets/models/'+file,sha256:row.sha256,bytes:row.bytes,type:file.endsWith('.glb')?'glb':'ktx2'});pockets[1].assets.push(row.sha256)}
 }
}
if(metricCity){
 await mkdir(join(root,'f10-assets'),{recursive:true});
 const pins=JSON.parse(await readFile('reference/f10-spectral-map-pins.json','utf8'));
 const {createHash}=await import('node:crypto');
 for(const band of pins.bands){const bytes=await readFile('f10-assets/'+band.filename);if(bytes.length!==band.bytes||createHash('sha256').update(bytes).digest('hex')!==band.sha256)throw Error('F10 exact source '+band.id);await writeFile(join(root,'f10-assets',band.filename),bytes)}
 const manifest=JSON.parse(await readFile('dist/metric/manifest.json','utf8'));
 const names=manifest.map(row=>row.file.replace(/\.glb$/,''));
 if(names.some(n=>!['context','heroes','east-context','west-promenade','west-heritage','ferry','piers','terminals'].includes(n))||new Set(names).size!==names.length||!['context','heroes','east-context','west-promenade'].every(n=>names.includes(n)))throw Error('Invalid shared metric asset list');
 for(const name of names){
  const bytes=await readFile('dist/metric/'+name+'.glb'),sha256=createHash('sha256').update(bytes).digest('hex');
  const expected=manifest.find(row=>row.file===name+'.glb');if(expected?.sha256!==sha256||expected.bytes!==bytes.length)throw Error('Metric source checksum '+name);
  const path='assets/models/metric-'+name+'.glb';await writeFile(join(root,path),bytes);
  assets.push({path,sha256,bytes:bytes.length,type:'glb'});
  for(const pocket of pockets.filter(b=>['bund','ferry','lujiazui'].includes(b.id)))pocket.assets.push(sha256);
 }
}
await writeFile(join(root,'assets/pockets.json'),JSON.stringify({assets,bundles:pockets},null,2));
for(const name of ['basis','draco/gltf']) {
 const target=join(root,'decoders',name);
 await mkdir(target,{recursive:true});
 await cp(join('node_modules/three/examples/jsm/libs',name),target,{recursive:true});
}
await copyFile('node_modules/three/LICENSE',join(root,'THREE-LICENSE.txt'));
await copyFile('reference/LICENSE.md',join(root,'MAP-LICENSE.md'));
await copyFile('node_modules/postprocessing/LICENSE.md',join(root,'POSTPROCESSING-LICENSE.md'));
await copyFile('node_modules/n8ao/LICENSE',join(root,'N8AO-LICENSE.txt'));
console.log('HTTP application: dist/app/index.html; optional lite source: dist/tour.js');
if(process.argv.includes('--codec-proof')){
 await build({entryPoints:['tools/codec-proof.js'],bundle:true,format:'esm',minify:true,outfile:join(root,'codec-proof.js')});
 await writeFile(join(root,'codec-proof.html'),'<!doctype html><meta charset="utf-8"><title>Codec proof</title><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas><script type="module" src="./codec-proof.js"></script>');
}
