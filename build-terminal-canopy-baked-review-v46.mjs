/** Generate a separate optional F05 baked floor irradiance review from exact unchanged V46. */
import fs from 'node:fs';import crypto from 'node:crypto';
const source='act34-roam-v46-reversible-seam.js',target='act34-roam-v46-terminal-canopy-baked-review.js',original=fs.readFileSync(source,'utf8');
if(crypto.createHash('sha256').update(original).digest('hex')!=='834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7')throw Error('wrong V46 source');
let code=original;function patch(a,b){if(code.split(a).length!==2)throw Error('F05 review anchor mismatch '+a);code=code.replace(a,b);}
patch("import {reverseSeamCrossing,", "import {installF05WestCanopyReview} from './terminal-canopy-appearance-v46.js';\nimport {fetchTerminalCanopyAtlas} from './terminal-canopy-irradiance-v1.js';\nimport {reverseSeamCrossing,");
patch('function drawWithProbe(...args){','function drawWithProbe(...args){terminalCanopyReview?.setMode(args[5]);');
const anchor="window.act34BootTrace.push('review exposed');";
patch(anchor,`let terminalCanopyReview=null,terminalCanopyError=null;
if(query.get('terminalCanopy')==='baked-review'){
 try{
  if(!wireTexturePool||wireTexturePool.audit().failed||wireTexturePool.audit().loadErrors)throw Error('F05 appearance requires verified V46 wire texture pool');
  const bakedAtlas=await fetchTerminalCanopyAtlas();terminalCanopyReview=await installF05WestCanopyReview(terminals,{bakedAtlas,sourcePin:'7d947be316fffeb4e9d88257c05543cd63be4319',graniteMaterial:connector?.mat?.stone,graniteManifest:wireSourceManifest});
 }catch(e){terminalCanopyError=String(e);console.warn('Optional F05 terminal canopy not installed; original retained',e);}
}
window.act34TerminalCanopy={status:()=>({requested:query.get('terminalCanopy'),error:terminalCanopyError,controller:terminalCanopyReview?.audit()??null}),setVariant:v=>{if(!terminalCanopyReview)throw Error('F05 canopy unavailable');return terminalCanopyReview.setVariant(v);},setMode:m=>terminalCanopyReview?.setMode(m),dispose:()=>terminalCanopyReview?.dispose()};
`+anchor);
fs.writeFileSync(target,code);const h=fs.readFileSync('act34-roam-v46-reversible-seam.html','utf8'),n=h.replace('staged-dist/act34-roam-v46-reversible-seam.js','staged-dist/act34-roam-v46-terminal-canopy-baked-review.js');if(h===n)throw Error('HTML anchor missing');fs.writeFileSync('act34-roam-v46-terminal-canopy-baked-review.html',n);
