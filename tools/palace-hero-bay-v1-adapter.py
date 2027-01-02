"""Generate exact PCF1 optional Palace upper bay derivative. No default change."""
import argparse,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,default=Path('.'));a=p.parse_args();r=a.root
src=r/'act34-roam-v89-ceramic-fascia.js';b=src.read_bytes();assert hashlib.sha256(b).hexdigest()=='1c2f0bb0e3d03db5093ca4d0f1266b5da9824fd49c5dfc4e0301de2db2fa9d94','PHB1 exact PCF1 derivative source pin'
s=b.decode();needle="import {preparePalaceCeramicFasciaV1} from './palace-ceramic-fascia-v1.js';";assert s.count(needle)==1;s=s.replace(needle,needle+"\nimport {preparePalaceHeroBayV1} from './palace-hero-bay-v1.js';")
needle="window.act34BootTrace.push('review exposed');window.act34Review={"
assert s.count(needle)==1
prefix="""const phb1Requested=query.get('palaceHeroBay')==='review';let phb1=null,phb1Error=null;
const preparePHB1=async()=>{if(!phb1Requested||!pcf1||!pcf1.audit().enabled)throw Error('PHB1 requires explicit review and active PCF1');if(phb1)return phb1.audit();try{phb1=await preparePalaceHeroBayV1(wgroup,{enabled:false});return phb1.audit();}catch(e){phb1Error=String(e);throw e;}};
window.addEventListener('beforeunload',()=>phb1?.dispose(),{once:true});
"""
hooks="""phb1Audit:()=>({requested:phb1Requested,error:phb1Error,review:phb1?.audit()??null}),preparePHB1,setPHB1:on=>{if(!phb1)throw Error('PHB1 unprepared');return phb1.setEnabled(on)},"""
s=s.replace(needle,prefix+needle+hooks)
target=r/'act34-roam-v89-palace-hero-bay.js';target.write_text(s);print('PHB1 source hash',hashlib.sha256(target.read_bytes()).hexdigest())
html=r/'act34-roam-v89-ceramic-fascia.html';t=html.read_text();assert t.count('act34-roam-v89-ceramic-fascia.js')==1;(r/'act34-roam-v89-palace-hero-bay.html').write_text(t.replace('act34-roam-v89-ceramic-fascia.js','act34-roam-v89-palace-hero-bay.js'))
