#!/usr/bin/env python3
"""Combine independently actual-verified source geometry reviews, optional only.
PHB1 is unbaked, so default integrated geometry comparison is daylight.
No production changes, no implicit quality selection."""
import argparse,hashlib
from pathlib import Path
from compose_act34_v90_environment_lab import once,between,API
PINS={
 'act34-roam-v94b-peace-relief.js':'0619b20a1f5e05aa3e1292f7dc3d84786785bf8abe8ff8c2061fadaf101b7be8',
 'act34-roam-v89-palace-hero-bay.js':'30707d41c277598973bca9c938b75b9bf06251875f64096b52e34119c08530ca',
 'act34-roam-v94-palace-lower.js':'d81912614828e0ba18b2c7f8320fb36e4231b6df783bff60231fee23281ac7b8',
}
HTML_PIN='ba82b4bbc6a703b2f49e605066bfe6a5a647d155f84d43f2652e56bfde1ae401'
OUT='act34-roam-v96-architecture-lab'
def pin(root,name):
 b=(root/name).read_bytes()
 if hashlib.sha256(b).hexdigest()!=PINS[name]:raise ValueError('Exact adapter pin changed: '+name)
 return b.decode()
def compose(root):
 a,h,l=[pin(root,k) for k in PINS]
 ih="import {preparePalaceHeroBayV1} from './palace-hero-bay-v1.js';"
 il="import {preparePalaceLowerV94} from './palace-lower-v94.js';\nlet palaceLowerV94=null,palaceLowerV94Error=null;"
 assert h.count(ih)==1 and l.count(il)==1
 a=ih+'\n'+il+'\n'+a
 draw='function drawWithProbe(...args){'
 addition=between(l,draw,'streetCanyon?.setMode(args[5]);')
 assert addition=='palaceLowerV94?.setMode(args[5]);'
 a=once(a,draw,draw+addition)
 left='const palaceLowerV94Requested=';right='const palaceGrazingRequested='
 a=once(a,right,left+between(l,left,right)+right)
 left='const phb1Requested='
 a=once(a,API,left+between(h,left,API)+API)
 # Exact original exports from independent source entries
 fields=between(l,API,'ferryUpholsteryAudit:')+between(h,API,'pcf1Audit:')
 a=once(a,API,API+fields+"disposePHB1:()=>{phb1?.dispose();phb1=null;exactRangeCull?.reset();},")
 # Preserve source texture/bake ownership while PHB1 clone is alive;
 # explicit disposal before upstream changes. The underlying PCF
 # and V85/Brick native guards remain in control.
 for hook in ("setPCF1:on=>{","setPCF1Options:options=>{","setPalaceBrick:on=>{","setPalaceBake:on=>{"):
  a=once(a,hook,hook+"if(phb1)throw Error('Dispose PHB1 before changing its exact upstream material/bake owner');")
 # Source draw-range bookkeeping can retain old geometry selection.
 old='return phb1.setEnabled(on)'
 a=once(a,old,'const v=phb1.setEnabled(on);exactRangeCull?.reset();return v')
 htmlb=(root/'act34-roam-v94b-peace-relief.html').read_bytes()
 if hashlib.sha256(htmlb).hexdigest()!=HTML_PIN:raise ValueError('Exact V94b HTML source changed')
 html=htmlb.decode()
 html=once(html,'act34-roam-v94b-peace-relief.js',OUT+'.js')
 # The optional HTML wrapper contains no code except selected local entry;
 # exact source generation hash covers all adapter inputs.
 (root/(OUT+'.js')).write_text(a);(root/(OUT+'.html')).write_text(html)
 print('architecture lab',hashlib.sha256(a.encode()).hexdigest(),len(a.encode()))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);compose(p.parse_args().root)
