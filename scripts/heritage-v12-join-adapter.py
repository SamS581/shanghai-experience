"""Inject an opt-in comparison into a disposable exact V15 root source.
Does not alter existing entrypoints, root Git or original model geometry."""
import hashlib,shutil,argparse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args()
d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
f=d/'act34-roam-v15.js';s=f.read_text()
assert 'const modern=query.get(\'vessel\')===\'f04\';' in s
print('V15 input SHA',hashlib.sha256(f.read_bytes()).hexdigest())
c=d/'.slice-components-v12stone';(c/'reference').mkdir(parents=True,exist_ok=True)
shutil.copyfile(src/'heritage-wetstone-v12.js',c/'heritage-wetstone-v12.js')
shutil.copyfile(src/'reference/heritage-v12-stripes.json',c/'reference/heritage-v12-stripes.json')
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
sub("import {createHeritageGround as createBaselineGround}", "import {addHeritageWetStoneV12} from './.slice-components-v12stone/heritage-wetstone-v12.js'\nimport {createHeritageGround as createBaselineGround}")
sub("function drawWithProbe(...args){let out=R.drawPose(...args);const mode=args[5];","const wetStone=useV6?addHeritageWetStoneV12(ground,mirror,{enabled:query.get('wetstone')==='1'}):null;\nfunction drawWithProbe(...args){const mode=args[5];wetStone?.setMode(mode);let out=R.drawPose(...args);")
# The test is a material A/B on the same renderer, exact camera and scene. It
# selects baseline first (same PMREM probe for both), then explicitly switches.
sub('window.act34Review={','window.act34Review={wetStone,')
(d/'act34-heritage-wetstone-v12.js').write_text(s)
(d/'act34-heritage-wetstone-v12.html').write_text((d/'act34-roam-v15.html').read_text().replace('dist/act34-roam-v15.js','dist/act34-heritage-wetstone-v12.js'))
