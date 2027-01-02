/** Strict separate adapter generation. Do not edit the exact V50 root or V3 native modules. */
import fs from 'node:fs';import crypto from 'node:crypto';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const source='act34-roam-v50-peace-linear.js',html='act34-roam-v50-peace-linear.html',target='act34-roam-v50-terminal-entry-review.js',targetHTML='act34-roam-v50-terminal-entry-review.html';
const original=fs.readFileSync(source,'utf8'),originalHTML=fs.readFileSync(html,'utf8');
if(sha(original)!=='e4e620bab6c1c8ffd3cf1bdf7f53bfd94cf5bbbed1a5a73bcb859dbe69b42229'||sha(originalHTML)!=='b9f0328923a104094f9c7351663898ad8c32c3c6b3c93421417f842ec21302b2')throw Error('Wrong exact V50 source/HTML');
const originals={
 'hotel-lod-replace.js':'9cbaeb637f941f26faecdb6aacefeb2639ddbd44208b82203d6069531d208f47',
 'wire-source-manifest-v43.json':'ff4bfa7934f2d9642523308b4248b272a3abc9974ba473af3cf57d86b856e106',
 'terminal-canopy-irradiance-v1.js':'d3b8e149d17dac0d7d04059778aa2bfff5492d886b90d6d1ae4f35a57eda630e',
 'terminal-canopy-appearance-v46.js':'5f1d6ad4d386aa7224c1ddd069775e4ca0174963adbbb0707648bc74b6bc6da4',
 'terminal-entry-native-v2.js':'446b8756232bdeebae84a4f942219744f3ba773c66f8d5f057633c76bfcbd3f5',
 'terminal-canopy-irradiance-pins-v1.json':'2bcec9c3e6db33b534c59eb8a8215b46884542e099737b30e3e417bf04b97cf2'
};
for(let [f,h] of Object.entries(originals))if(sha(fs.readFileSync(f))!==h)throw Error('F05 original V3 source drift '+f);
function unique(s,a,b){if(s.split(a).length!==2)throw Error('F05 review anchor mismatch '+a);return s.replace(a,b);}
const irr=unique(fs.readFileSync('terminal-canopy-irradiance-v1.js','utf8'),'if(term.deckY!==-.13||term.tide!==0)','if(![-.13,-3.63+3.5].includes(term.deckY)||term.tide!==0)');
fs.writeFileSync('terminal-canopy-irradiance-v50-adapter.js',irr);
const canopy=unique(fs.readFileSync('terminal-canopy-appearance-v46.js','utf8'),"'./terminal-canopy-irradiance-v1.js'","'./terminal-canopy-irradiance-v50-adapter.js'");
fs.writeFileSync('terminal-canopy-appearance-v50-adapter.js',canopy);
let code=original;function patch(a,b){code=unique(code,a,b);}
patch("import {preparePeaceUpperLight}","import {prepareTerminalEntryV50} from './terminal-entry-v50-control.js';\nimport {fetchTerminalCanopyAtlas} from './terminal-canopy-irradiance-v50-adapter.js';\nimport {preparePeaceUpperLight}");
patch("const query=new URLSearchParams(location.search),useV6=query.get('west')!=='baseline',eastNew=query.get('east')!=='baseline';","const query=new URLSearchParams(location.search),useV6=query.get('west')!=='baseline',eastNew=query.get('east')!=='baseline';\nlet terminalEntryReview=null,terminalEntryError=null;");
patch('function drawWithProbe(...args){','function drawWithProbe(...args){terminalEntryReview?.setMode(args[5]);');
const anchor="window.act34BootTrace.push('review exposed');";
patch(anchor,`if(query.get('terminalEntry')==='v3-review'){
 const entryAbort=new AbortController();
 addEventListener('pagehide',e=>{if(!e.persisted){entryAbort.abort();terminalEntryReview?.dispose();terminalEntryReview=null;}});
 try{
  const w=wireTexturePool?.audit();
  if(!modern||!terminals||!connector||!w||w.failed||w.loadErrors||w.inFlight||w.release)throw Error('F05 entry review needs modern F05 + F03 connector + exact settled wire texture pool');
  const bakedAtlas=await fetchTerminalCanopyAtlas({signal:entryAbort.signal});
  if(entryAbort.signal.aborted)throw Error('F05 entry page closed during source load');
  terminalEntryReview=await prepareTerminalEntryV50(terminals,{bakedAtlas,sourcePin:'7d947be316fffeb4e9d88257c05543cd63be4319',graniteMaterial:connector.mat.stone,graniteManifest:wireSourceManifest});
  if(entryAbort.signal.aborted){terminalEntryReview.dispose();terminalEntryReview=null;throw Error('F05 entry page closed during review initialization');}
 }catch(e){terminalEntryError=String(e);console.warn('Optional F05 terminal entry not installed; original retained',e);}
}
window.act34TerminalEntry={status:()=>({requested:query.get('terminalEntry'),error:terminalEntryError,controller:terminalEntryReview?.audit()??null}),setVariant:v=>{if(!terminalEntryReview)throw Error('F05 terminal entry unavailable');return terminalEntryReview.setVariant(v);},dispose:()=>{terminalEntryReview?.dispose();terminalEntryReview=null;}};
`+anchor);
fs.writeFileSync(target,code);
fs.writeFileSync(targetHTML,unique(originalHTML,'staged-dist/act34-roam-v50-peace-linear.js','staged-dist/act34-roam-v50-terminal-entry-review.js'));
console.log(JSON.stringify({source,sourceSHA256:sha(original),htmlSHA256:sha(originalHTML),target,targetSHA256:sha(code),targetHTML,targetHTMLSHA256:sha(fs.readFileSync(targetHTML))},null,2));
