"""Generate opt-in DVB1 review from exact V89 root; never edit original."""
import argparse,hashlib
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);a=ap.parse_args();r=a.root
src=r/'act34-roam-v89-ferry-cabin.js';raw=src.read_bytes();assert hashlib.sha256(raw).hexdigest()=='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd','DVB1 exact V89 source changed'
s=raw.decode()
def once(k,v):
 global s
 assert s.count(k)==1,k[:80];s=s.replace(k,v)
once("import {preparePalaceSurveyLightV80} from './palace-survey-light-v80.js';", "import {preparePalaceSurveyLightV80} from './palace-survey-light-v80.js';\nimport {attachPalaceDuskShaftV1} from './palace-dusk-shaft-v1.js';")
once('function drawWithProbe(...args){','function drawWithProbe(...args){duskShaft?.setMode(args[5]);')
once('if(R.physicalLighting30){',"const duskShaftRequested=query.get('duskShaft')==='review';let duskShaft=null,duskShaftError=null;if(duskShaftRequested){try{if(!surveyLightRequested||query.get('palaceSurveyDenoise')!=='review')throw Error('DVB1 exact V85 denoised field required');duskShaft=await attachPalaceDuskShaftV1(wgroup,{enabled:false});window.addEventListener('beforeunload',()=>duskShaft?.dispose(),{once:true});}catch(e){duskShaftError=String(e);}}\nif(R.physicalLighting30){")
once('window.act34Review={','window.act34Review={duskShaftAudit:()=>({requested:duskShaftRequested,error:duskShaftError,review:duskShaft?.audit()??null}),setDuskShaft:on=>{if(!duskShaft)throw Error("DVB1 unavailable");return duskShaft.setEnabled(on)},setDuskShaftAmount:value=>{if(!duskShaft)throw Error("DVB1 unavailable");return duskShaft.setAmount(value)},')
(r/'act34-roam-v89-dusk-shaft.js').write_text(s)
h=(r/'act34-roam-v89-ferry-cabin.html').read_text();assert h.count('act34-roam-v89-ferry-cabin.js')==1;(r/'act34-roam-v89-dusk-shaft.html').write_text(h.replace('act34-roam-v89-ferry-cabin.js','act34-roam-v89-dusk-shaft.js'))
print('DVB1 derived exact V89 root',hashlib.sha256(s.encode()).hexdigest())
