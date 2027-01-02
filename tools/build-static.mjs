import {build} from 'esbuild';
import {mkdir,readFile,writeFile,copyFile,cp} from 'node:fs/promises';
import {join} from 'node:path';
const root='dist/app';
await mkdir(root,{recursive:true});
await build({entryPoints:['main.js'],bundle:true,minify:true,outfile:'dist/tour.js'});
await build({entryPoints:['main.js'],bundle:true,format:'esm',minify:true,outfile:join(root,'tour.js')});
const src=await readFile('index.html','utf8');
if (!src.includes('<script src="dist/tour.js"></script>')) throw Error('entry script changed');
await writeFile(join(root,'index.html'),src.replace('<script src="dist/tour.js"></script>','<script type="module" src="./tour.js"></script>'));
for(const name of ['models','hdri','audio']) await mkdir(join(root,'assets',name),{recursive:true});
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
