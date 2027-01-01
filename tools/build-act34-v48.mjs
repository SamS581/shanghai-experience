// Run from a restored calibration root. No private inputs are fetched.
import sharp from 'sharp';
import {build} from 'esbuild';
import {readFileSync as read, writeFileSync as write, mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {buildStaticDeliveryManifest} from './act34-static-http-v1.mjs';
const pins=JSON.parse(read('reference/act34-v44-http-manifest-v1.json')).assets;
const sha=b=>createHash('sha256').update(b).digest('hex');
const identity=path=>{const b=read(path);return {path,bytes:b.length,sha256:sha(b)}};
const dir='v48-private';
mkdirSync(dir,{recursive:true});
const entries=[],levels=[];
for(const {path,decodedBytes:bytes,decodedSHA256:sha256} of pins){
 if(path.includes('act34-roam-v44-'))continue;
 entries.push({path,bytes,sha256});
 if(!/^(bank12-stone\/|heritage-v12-assets\/|private-assets\/pudong-(night-panels|waterfront-globes|projected-local-charts.*webp))/.test(path))continue;
 assert.deepEqual(identity(path),{path,bytes,sha256});
 const src=sharp(path);
 const {width,height}=await src.metadata();
 const preview=dir+'/'+sha256+'.webp';
 const dataMap=/nor_gl|normal|rough/.test(path);
 // Preserve RGB channels in linear data maps. Leave the authored depth maps alone.
 const info=await src.resize({width:256,height:256,fit:'inside',withoutEnlargement:true})
  .webp(dataMap?{lossless:true,effort:5}:{quality:84,alphaQuality:100}).toFile(preview);
 const low={...identity(preview),width:info.width,height:info.height};
 entries.push(low);
 levels.push({exact:{path,bytes,sha256,width,height},low});
}
assert.equal(levels.length,10);
write(dir+'/levels.json',JSON.stringify(levels,null,2));
const stem='act34-roam-v48';
await build({entryPoints:[stem+'.js'],format:'esm',bundle:true,minify:true,outfile:'staged-dist/'+stem+'.js'});
entries.push(identity(stem+'.html'),identity('staged-dist/'+stem+'.js'));
const compact=process.argv.includes('--compact');
if(process.argv.includes('--walkers')||compact){
 const {actorLevel}=await import('./actor-texture-level.mjs');
 const audit=[];
 const index='heritage-v11-assets/avatar-manifest.json',actors=JSON.parse(read(index));
 assert.equal(identity(index).sha256,'9b103914246c711965739221bdb90bf0570d86901034f5fd289e8b51fbfb5212');
 assert.equal(actors.originCommit,'0943055db6ec570bcef9f2c8b41c9e5467c808f9');
 for(const {name,bytes,sha256} of actors.models){
  const path='heritage-v11-assets/'+name;
  assert.deepEqual(identity(path),{path,bytes,sha256});
  if(compact){
   const {buf,...info}=await actorLevel(read(path));
   const file=dir+'/'+name;
   write(file,buf);entries.push(identity(file));audit.push({source:path,sha256,...info,output:identity(file)});
  }else entries.push(identity(path));
 }
 entries.push(identity(index),identity('heritage-v11-assets/ROCKETBOX-LICENSE.md'),identity('heritage-v11-assets/THIRD_PARTY_NOTICES.md'));
 if(compact){
  const report=dir+'/actor-levels.json';write(report,JSON.stringify(audit,null,2));entries.push(identity(report));
 }
 const page='act34-roam-v50.html',out='staged-dist/act34-roam-v50.js';
 await build({entryPoints:['act34-roam-v50.js'],define:{ACTOR_PATH:JSON.stringify(compact?'./v48-private/':'./heritage-v11-assets/')},format:'esm',bundle:true,minify:true,outfile:out});
 entries.push(identity(page),identity(out));
}
const manifest=buildStaticDeliveryManifest({root:'.',encodedRoot:dir+'/encoded',entries});
write(dir+'/manifest.json',JSON.stringify(manifest,null,2));
console.log('Full and preview bytes',...['exact','low'].map(k=>levels.reduce((n,x)=>n+x[k].bytes,0)));
