"""Generate isolated exact canonical V89 lower-retail derivative, never mutate root."""
from pathlib import Path
import argparse,hashlib,shutil
ap=argparse.ArgumentParser();ap.add_argument('--root',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);a=ap.parse_args();src=a.root.resolve();dst=a.out.resolve();assert src!=dst and src not in dst.parents
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest();js=src/'act34-roam-v89-ferry-cabin.js';html=src/'act34-roam-v89-ferry-cabin.html';assert sha(js)=='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd';assert sha(html)=='80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59'
dst.mkdir(parents=True,exist_ok=True)
for p in src.iterdir():
 if p.name in ['reference','tools','staged-dist','palace-lower-v94.js']:continue
 q=dst/p.name
 if not q.exists() and not q.is_symlink():q.symlink_to(p)
for folder in ['reference','tools','staged-dist']:
 d=dst/folder
 if d.is_symlink():d.unlink()
 d.mkdir(exist_ok=True)
 for f in (src/folder).iterdir():
  q=d/f.name
  if not q.exists() and not q.is_symlink():q.symlink_to(f)
work=Path(__file__).resolve().parents[1]
for name in ['palace-lower-v94.js','reference/palace-lower-v94-pins.json','tools/verify-palace-lower-v94-root.py']:
 f=dst/name
 if f.is_symlink():f.unlink()
 shutil.copy2(work/name,f)
code=js.read_text()
def repl(x,y):
 global code
 assert code.count(x)==1,x
 code=code.replace(x,y,1)
line="import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';"
repl(line,line+"\nimport {preparePalaceLowerV94} from './palace-lower-v94.js';\nlet palaceLowerV94=null,palaceLowerV94Error=null;")
repl('function drawWithProbe(...args){','function drawWithProbe(...args){palaceLowerV94?.setMode(args[5]);')
line="const palaceDisplayAudit=()=>({requested:palaceDisplayRequested,error:palaceDisplayError,review:palaceDisplay?.audit()??null});"
repl(line,line+"\nconst palaceLowerV94Requested=query.get('palaceLowerV94')==='review';if(palaceLowerV94Requested){try{if(query.get('palaceSurvey')!=='v76'||palaceDisplay||palaceTransom)throw Error('V94 requires independent exact V76 geometry');palaceLowerV94=preparePalaceLowerV94({heritageGroup:wgroup,parent:scene,enabled:false,mode:'dusk'});}catch(e){palaceLowerV94Error=String(e);console.warn('Optional V94 lower retail unavailable; exact source retained',e);}}")
repl('window.act34Review={','window.act34Review={palaceLowerV94Audit:()=>({requested:palaceLowerV94Requested,error:palaceLowerV94Error,review:palaceLowerV94?.audit()??null}),setPalaceLowerV94:on=>{if(!palaceLowerV94)throw Error("V94 unavailable");const a=palaceLowerV94.setEnabled(on);exactRangeCull?.reset();return a;},setPalaceLowerV94Gain:g=>palaceLowerV94?.setGain(g),')
name='act34-roam-v94-palace-lower';(dst/(name+'.js')).write_text(code);(dst/(name+'.html')).write_text(html.read_text().replace('act34-roam-v89-ferry-cabin.js',name+'.js'));print(name,sha(dst/(name+'.js')))
