"""Generate isolated derivative of exact canonical V89 root. Never mutate the verified root."""
import argparse,hashlib,shutil
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--atlas',type=Path,required=True);a=p.parse_args()
root=a.root.resolve();out=a.out.resolve();assert root!=out and root not in out.parents,'Use independent overlay'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
js=root/'act34-roam-v89-ferry-cabin.js';html=root/'act34-roam-v89-ferry-cabin.html'
assert sha(js)=='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd';assert sha(html)=='80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59'
assert sha(a.atlas)=='6be071e327251ec87e0385fd8ff3a87b6f9c2f7665fb838b97d5d2f3b986969f'
out.mkdir(parents=True,exist_ok=True)
for f in root.iterdir():
 if f.name in ['staged-dist','bank-foliage-v91-assets','bank-foliage-v91.js']:continue
 q=out/f.name
 if not q.exists() and not q.is_symlink():q.symlink_to(f)
dist=out/'staged-dist'
if dist.is_symlink():dist.unlink()
dist.mkdir(exist_ok=True)
for f in (root/'staged-dist').iterdir():
 q=dist/f.name
 if not q.exists() and not q.is_symlink():q.symlink_to(f)
shutil.copy2(Path(__file__).resolve().parents[1]/'bank-foliage-v91.js',out/'bank-foliage-v91.js')
assets=out/'bank-foliage-v91-assets';assets.mkdir(exist_ok=True);shutil.copy2(a.atlas,assets/a.atlas.name)
code=js.read_text()
def repl(before,after):
 global code
 assert code.count(before)==1, before
 code=code.replace(before,after,1)
repl("import {createExactBankPlantingChunks} from './tools/act34-bank-planting-chunks.js';","import {createExactBankPlantingChunks} from './tools/act34-bank-planting-chunks.js';\nimport {attachBankFoliageV91,loadBankFoliageV91} from './bank-foliage-v91.js';\nlet bankFoliageV91=null,bankFoliageV91Error=null;")
repl("function drawWithProbe(...args){","function drawWithProbe(...args){bankFoliageV91?.update(new T.Vector3(...toWorld(args[0],args[1],args[2])));")
line="const bankChunks=query.get('bankChunks')==='v1'?createExactBankPlantingChunks(scene.getObjectByName('Prior-bank planting appearance trial'),{treesPerChunk:12,enabled:true}):null;"
repl(line,line+"\nconst bankFoliageV91Requested=query.get('bankFoliage')==='review';if(bankFoliageV91Requested){try{const {components,atlas}=await loadBankFoliageV91();bankFoliageV91=attachBankFoliageV91({scene,group:scene.getObjectByName('Prior-bank planting appearance trial'),components,atlas,bankChunks});}catch(e){bankFoliageV91Error=String(e);console.warn('Optional V91 foliage unavailable; original source unchanged',e);}}")
repl("window.act34Review={","window.act34Review={bankFoliageV91Audit:()=>({requested:bankFoliageV91Requested,error:bankFoliageV91Error,review:bankFoliageV91?.audit()??null}),setBankFoliageV91:on=>{if(!bankFoliageV91)throw Error('Verified V91 foliage unavailable');return bankFoliageV91.setEnabled(on,R.camera.position);},")
repl("setBankChunks:on=>bankChunks?.setEnabled(on)","setBankChunks:on=>{if(bankFoliageV91?.audit().enabled)throw Error('Disable V91 foliage before altering source chunks');return bankChunks?.setEnabled(on)}")
name='act34-roam-v91-bank-foliage'
(out/(name+'.js')).write_text(code)
h=html.read_text().replace('act34-roam-v89-ferry-cabin.js',name+'.js')
(out/(name+'.html')).write_text(h)
print('V89 exact source overlay',out,name,sha(out/(name+'.js')))
