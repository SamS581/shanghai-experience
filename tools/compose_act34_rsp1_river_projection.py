"""Optional RSP1 actual native V97 river review; direct source-pinned derivative."""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v97-river-tower-review';OUT='act34-roam-v97-rsp1-river-review'
PINS={BASE+'.js':'ebbbacd12a3dc188b91fcf1d9e80a76db0159b16139715c366c157c40f787b2a',BASE+'.html':'d1e1ef366478c5b92ad1e45221aa3d3db0ae85a665a10d230aa5374143de5f7a','pudong-preview-v49-smaa.js':'a4bd6501ccdc0d22114dfe735ba76fa0e6cac33eeacae77f498e5e70262a78e7','pudong-atmospheric-study.js':'86f997b8b2c503e7d01a10bf4ac84e89557bbb302e882232a218d4217b3c62fd','pudong-river-refl-v4.js':'bf74dd41c7811cb90fa5ab833489b140ce2bb5b5b5c8a48f640b1fe490c2c5fe','pudong-river-chop.js':'b08e9aae7a7e8c7a0ea03358e520af9e102c245668a3f0576a20ff623595a768','.slice-f10/ferry-water-f10-v2.js':'738dabe8ffdc996d8b399d5e334c218a3fa0311532c548a95209769f53473b17','.slice-components-f09/ferry-wake-f09-v2.js':'dec00cdc2c0c62edc17a73a34ed1abbcddc04804a8fc96d455108a1e99584d92'}
def once(s,a,b):
 if s.count(a)!=1:raise ValueError('Exact V97 source hook changed '+a[:60])
 return s.replace(a,b,1)
def compose(root,out=None):
 for n,h in PINS.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('Exact V97 source changed '+n)
 s="import {installRSP1} from './river-projective-reflection-rsp1.js';\n"+(root/(BASE+'.js')).read_text()
 s=once(s,'let reflectionV89=null;','''let reflectionV89=null,rsp1=null;
async function prepareRSP1Review(){if(query.get('riverRSP1')!=='review')throw Error('Explicit riverRSP1=review required');if(reflectionV89)throw Error('Dispose R2 before changing water support');if(!f09||!f10||query.get('waterv4')!=='1')throw Error('RSP1 exact F09/F10/V4 source not selected');if(rsp1)return rsp1.audit();rsp1=await installRSP1(R.water);return rsp1.audit();}
function disposeRSP1Review(){if(!rsp1)return false;rsp1.dispose();rsp1=null;return true;}
''')
 s=once(s,'async function prepareReflectionV89(){','async function prepareReflectionV89(){if(rsp1)throw Error("Dispose RSP1 before exact R2 sampled-footprint receiver validation");')
 hook="window.act34BootTrace.push('review exposed');window.act34Review={"
 s=once(s,hook,hook+"prepareRSP1Review,disposeRSP1Review,setRSP1:params=>{if(!rsp1)throw Error('RSP1 source not prepared');return rsp1.set(params);},rsp1Audit:()=>rsp1?.audit()??null,")
 h=once((root/(BASE+'.html')).read_text(),BASE+'.js',OUT+'.js');out=out or root
 (out/(OUT+'.js')).write_text(s);(out/(OUT+'.html')).write_text(h)
 print('RSP1 source',hashlib.sha256(s.encode()).hexdigest(),'HTML',hashlib.sha256(h.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',required=True,type=Path);p.add_argument('--out',type=Path);a=p.parse_args();compose(a.root,a.out)
