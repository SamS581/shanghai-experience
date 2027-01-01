"""Generate V13 experimental comparison only from an exact isolated V12 stone join.
Root/Codex source and all original asset files unchanged."""
from pathlib import Path
import argparse,hashlib,shutil
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args();d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
f=d/'act34-heritage-wetstone-v12.js';s=f.read_text()
assert 'const wetStone=useV6?' in s
print('V12 source SHA',hashlib.sha256(f.read_bytes()).hexdigest())
c=d/'.slice-components-v13canopy';c.mkdir(exist_ok=True);shutil.copyfile(src/'heritage-canopy-v13.js',c/'heritage-canopy-v13.js')
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b,1)
sub("import {addHeritageWetStoneV12}", "import {addHeritageCanopyV13} from './.slice-components-v13canopy/heritage-canopy-v13.js'\nimport {addHeritageWetStoneV12}")
sub("const traffic=addHeritageTrafficV9", "const canopy13=frontage9&&planting?addHeritageCanopyV13(planting,controls,profile,terrainPlan,{enabled:query.get('canopy13')==='1'}):null;\nconst traffic=addHeritageTrafficV9")
sub('wetStone?.setMode(mode);let out=R.drawPose','wetStone?.setMode(mode);canopy13?.setMode(mode);let out=R.drawPose')
sub('window.act34Review={wetStone,','window.act34Review={wetStone,canopy13,')
(d/'act34-heritage-canopy-v13.js').write_text(s)
(d/'act34-heritage-canopy-v13.html').write_text((d/'act34-heritage-wetstone-v12.html').read_text().replace('dist/act34-heritage-wetstone-v12.js','dist/act34-heritage-canopy-v13.js'))
