"""Compose exact V95 environment and T1 native tower on one full route scene.
No change to the original source or default; all three options explicit.
"""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v95-east-asset-review'
OUT='act34-roam-v97-river-tower-review'
PINS={BASE+'.js':'870f650760ae53f70e0d42f1dd8f1864f14554f106928b4447a4741f4ea284b5',BASE+'.html':'171d5fd5ff0880e0e4f8da4fec5d4f2235e3481afeae0635ebd8954901810cac','shanghai-tower-worldheight-v89.js':'1771fac0db34953c010b61646a01976236f590aa38dabf71788777862f5cb0b3'}
def once(s,old,new):
 if s.count(old)!=1:raise ValueError('Exact V95 hook changed: '+old[:60])
 return s.replace(old,new,1)
def compose(root):
 for n,h in PINS.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('Exact source changed: '+n)
 s="import {prepareTowerT1} from './shanghai-tower-worldheight-v89.js';\n"+(root/(BASE+'.js')).read_text()
 s=once(s,'function drawWithProbe(...args){','let towerT1=null,towerT1Mode=null;\nfunction drawWithProbe(...args){if(towerT1&&towerT1Mode!==args[5]){towerT1Mode=args[5];towerT1.setMode(towerT1Mode);}')
 hook="window.act34BootTrace.push('review exposed');window.act34Review={"
 s=once(s,hook,"""async function prepareTowerT1Review(){if(query.get('towerT1')!=='review')throw Error('Explicit T1 review required');if(towerT1)return towerT1.audit();towerT1=await prepareTowerT1(scene,pudongReview.stagedSkylineBoot?.sha256);return towerT1.audit();}\n"""+hook+"prepareTowerT1Review,setTowerT1:on=>{if(!towerT1)throw Error('T1 not prepared');return towerT1.setEnabled(on);},towerT1Audit:()=>towerT1?.audit()??null,")
 h=once((root/(BASE+'.html')).read_text(),BASE+'.js',OUT+'.js')
 (root/(OUT+'.js')).write_text(s);(root/(OUT+'.html')).write_text(h)
 print('V97',hashlib.sha256(s.encode()).hexdigest(),hashlib.sha256(h.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',required=True,type=Path);compose(p.parse_args().root)
