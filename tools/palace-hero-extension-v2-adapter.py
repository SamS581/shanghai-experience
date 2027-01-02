"""Generate exact PCF1 optional Palace regular-run extension derivative."""
import argparse,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path('.'));a=p.parse_args();r=a.root
src=r/'act34-roam-v89-ceramic-fascia.js';b=src.read_bytes();assert hashlib.sha256(b).hexdigest()=='1c2f0bb0e3d03db5093ca4d0f1266b5da9824fd49c5dfc4e0301de2db2fa9d94','PHB2 exact PCF1 source pin'
s=b.decode();needle="import {preparePalaceCeramicFasciaV1} from './palace-ceramic-fascia-v1.js';";assert s.count(needle)==1;s=s.replace(needle,needle+"\nimport {preparePalaceHeroExtensionV2} from './palace-hero-extension-v2.js';")
needle="window.act34BootTrace.push('review exposed');window.act34Review={"
assert s.count(needle)==1
prefix="""const phb2Requested=query.get('palaceHeroExtension')==='review';let phb2=null,phb2Error=null;
const preparePHB2=async()=>{if(!phb2Requested||!pcf1||!pcf1.audit().enabled)throw Error('PHB2 needs explicit review and active PCF1');if(phb2)return phb2.audit();try{phb2=await preparePalaceHeroExtensionV2(wgroup,{enabled:false});return phb2.audit();}catch(e){phb2Error=String(e);throw e;}};
window.addEventListener('beforeunload',()=>phb2?.dispose(),{once:true});
"""
hooks="""phb2Audit:()=>({requested:phb2Requested,error:phb2Error,review:phb2?.audit()??null}),preparePHB2,setPHB2:on=>{if(!phb2)throw Error('PHB2 unprepared');return phb2.setEnabled(on)},"""
s=s.replace(needle,prefix+needle+hooks)
old='setPCF1:on=>{if(!pcf1)throw Error("PCF1 unavailable");return pcf1.setEnabled(on)}'
assert s.count(old)==1;s=s.replace(old,'setPCF1:on=>{if(!pcf1)throw Error("PCF1 unavailable");if(!on&&phb2?.audit().enabled)throw Error("Disable PHB2 before PCF1");return pcf1.setEnabled(on)}')
target=r/'act34-roam-v89-palace-hero-extension.js';target.write_text(s);print('PHB2 source hash',hashlib.sha256(target.read_bytes()).hexdigest())
html=r/'act34-roam-v89-ceramic-fascia.html';t=html.read_text();assert t.count('act34-roam-v89-ceramic-fascia.js')==1;(r/'act34-roam-v89-palace-hero-extension.html').write_text(t.replace('act34-roam-v89-ceramic-fascia.js','act34-roam-v89-palace-hero-extension.js'))
