"""Generate exact optional PHB2 clay-only source-relative review derivative."""
import argparse,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);a=p.parse_args();r=a.root
src=r/'act34-roam-v89-palace-hero-extension.js';b=src.read_bytes();assert hashlib.sha256(b).hexdigest()=='d5466da71c7806fd1b67a18afca8c7e97a0af8d658eed7b8502dedb0351fa31a','Exact PHB2 source pin'
s=b.decode()
def rep(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
old="import {preparePalaceHeroExtensionV2} from './palace-hero-extension-v2.js';";rep(old,old+"\nimport {preparePHB2ClayRelativeV1} from './palace-phb2-clay-relative-v1.js';")
old="window.addEventListener('beforeunload',()=>phb2?.dispose(),{once:true});"
rep(old,"""const phb2ClayRequested=query.get('palaceHeroClay')==='review';let phb2Clay=null,phb2ClayError=null;
const preparePHB2Clay=async()=>{if(!phb2ClayRequested||!phb2||!phb2.audit().enabled)throw Error('PCR1 needs explicit review and active PHB2');if(phb2Clay)return phb2Clay.audit();try{phb2Clay=await preparePHB2ClayRelativeV1(phb2);return phb2Clay.audit();}catch(e){phb2ClayError=String(e);throw e;}};
window.addEventListener('beforeunload',()=>{phb2Clay?.dispose();phb2?.dispose();},{once:true});""")
old="setPHB2:on=>{if(!phb2)throw Error('PHB2 unprepared');return phb2.setEnabled(on)},"
rep(old,"""setPHB2:on=>{if(!phb2)throw Error('PHB2 unprepared');if(!on&&phb2Clay?.audit().enabled)throw Error('Disable PCR1 before PHB2');return phb2.setEnabled(on)},phb2ClayAudit:()=>({requested:phb2ClayRequested,error:phb2ClayError,review:phb2Clay?.audit()??null}),preparePHB2Clay,setPHB2Clay:on=>{if(!phb2Clay)throw Error('PCR1 unprepared');return phb2Clay.setEnabled(on)},disposePHB2Clay:()=>{phb2Clay?.dispose();phb2Clay=null;},""")
old='setPCF1Options:options=>{if(!pcf1)throw Error("PCF1 unavailable");return pcf1.setOptions(options)}'
rep(old,'setPCF1Options:options=>{if(!pcf1)throw Error("PCF1 unavailable");if(phb2Clay)throw Error("Dispose PCR1 before source PCF1 options");return pcf1.setOptions(options)}')
target=r/'act34-roam-v89-palace-phb2-clay-relative.js';target.write_text(s);print('PCR1 source hash',hashlib.sha256(target.read_bytes()).hexdigest())
html=r/'act34-roam-v89-palace-hero-extension.html';t=html.read_text();assert t.count('act34-roam-v89-palace-hero-extension.js')==1;(r/'act34-roam-v89-palace-phb2-clay-relative.html').write_text(t.replace('act34-roam-v89-palace-hero-extension.js','act34-roam-v89-palace-phb2-clay-relative.js'))
