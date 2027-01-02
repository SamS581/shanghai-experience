"""Generate PCF1 opt-in derivative from exactly pinned V89 JS, preserve original."""
import argparse,hashlib
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);a=ap.parse_args();r=a.root
src=r/'act34-roam-v89-ferry-cabin.js';raw=src.read_bytes();assert hashlib.sha256(raw).hexdigest()=='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd','PCF1 exact V89 root changed';s=raw.decode()
def once(k,v):
 global s
 assert s.count(k)==1,k[:80];s=s.replace(k,v)
once("import {preparePalaceSurveyLightV80} from './palace-survey-light-v80.js';", "import {preparePalaceSurveyLightV80} from './palace-survey-light-v80.js';\nimport {preparePalaceCeramicFasciaV1} from './palace-ceramic-fascia-v1.js';")
once('if(R.physicalLighting30){',"const pcf1Requested=query.get('palaceCeramicFascia')==='review';let pcf1=null,pcf1Error=null;if(pcf1Requested){try{if(!surveyLightRequested||query.get('palaceSurveyDenoise')!=='review'||!surveyWarm)throw Error('PCF1 exact V85 V79/PCW source required');pcf1=await preparePalaceCeramicFasciaV1(wgroup,{enabled:false});window.addEventListener('beforeunload',()=>pcf1?.dispose(),{once:true});}catch(e){pcf1Error=String(e);}}\nif(R.physicalLighting30){")
once('window.act34Review={','window.act34Review={pcf1Audit:()=>({requested:pcf1Requested,error:pcf1Error,review:pcf1?.audit()??null}),setPCF1:on=>{if(!pcf1)throw Error("PCF1 unavailable");return pcf1.setEnabled(on)},setPCF1Options:options=>{if(!pcf1)throw Error("PCF1 unavailable");return pcf1.setOptions(options)},')
(r/'act34-roam-v89-ceramic-fascia.js').write_text(s);h=(r/'act34-roam-v89-ferry-cabin.html').read_text();assert h.count('act34-roam-v89-ferry-cabin.js')==1;(r/'act34-roam-v89-ceramic-fascia.html').write_text(h.replace('act34-roam-v89-ferry-cabin.js','act34-roam-v89-ceramic-fascia.js'))
print('PCF1 derived exact V89 root',hashlib.sha256(s.encode()).hexdigest())
