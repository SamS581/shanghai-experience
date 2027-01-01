"""Stage a dedicated diagnostic inside a *copy* of restored V19. No in-place replacement."""
import sys,shutil,subprocess
from pathlib import Path
from hashlib import sha256
root=Path(sys.argv[1])
old=root/'.slice-components-v10/heritage-geometry.js'
assert sha256(old.read_bytes()).hexdigest()=='e856dc71bc435c029b0bc05caca7178f8c4c86c8262b54eaa58166ed905acded'
folder=root/'.slice-bank12'
folder.mkdir(exist_ok=False)
for f in ['bank12.js','heritage-geometry.js','bank12-wash.js']:shutil.copy(f,folder/f)
shutil.copytree(old.parent/'reference',folder/'reference')
src=(root/'act34-roam-v19.js').read_text()
oldcall='createV10Heritage(scene,{texturePath:textures,'
assert src.count(oldcall)==1
src=src.replace('.slice-components-v10/heritage-geometry.js','.slice-bank12/heritage-geometry.js').replace(oldcall,oldcall+"bankRelief:query.get('bank12')==='1',bankStonePath:'./bank12-stone',")
src="import {bankWash} from './.slice-bank12/bank12-wash.js'\n"+src
src=src.replace('function drawWithProbe(...args){',"""const setBankWash=frontage10&&query.get('bank12')==='1'&&query.get('wash12')==='1'?bankWash(wgroup):()=>{}
function drawWithProbe(...args){setBankWash(args[5]);""")
(root/'bank12-v19.js').write_text(src)
(root/'bank12-v19.html').write_text((root/'act34-roam-v19.html').read_text().replace('dist/act34-roam-v19.js','dist/bank12-v19.js'))
subprocess.run(['node_modules/.bin/esbuild','bank12-v19.js','--bundle','--format=esm','--minify','--outfile=dist/bank12-v19.js'],cwd=root,check=True)
