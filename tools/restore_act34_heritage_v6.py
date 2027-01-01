"""Reproduce the exact original/candidate joined inputs from pinned Git and
owner-private Drive artifacts. No writes outside checkout, no raw capture pixels."""
import subprocess,hashlib,zipfile,argparse,json,shutil
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--packs',type=Path,required=True);p.add_argument('--east-inputs',type=Path,required=True);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v6-pins.json').read_text())
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
for f,h in pins['eastInputs'].items():
 src=a.east_inputs/f;assert sha(src)==h,(f,'east input changed')
 dst=Path('private-assets')/f;dst.parent.mkdir(parents=True,exist_ok=True)
 if src.resolve()!=dst.resolve():shutil.copyfile(src,dst)
 assert sha(dst)==h
for f,h in pins['ownerPrivatePacks'].items():assert sha(a.packs/f)==h,(f,'private asset changed')
for key,tree in [('baseCommit','baseTree'),('candidateHeritage','candidateTree')]:
 actual=subprocess.check_output(['git','rev-parse',pins[key]+'^{tree}'],text=True).strip();assert actual==pins[tree]
subprocess.run(['python','tools/restore_act34_components.py','--heritage-materials',str(a.packs/'act3-heritage-v2-materials.zip')],check=True)
out=Path('.slice-components-v6')
for n in ['heritage-geometry.js','heritage-ground.js','heritage-street.js','heritage-plaza.js','reference/bund-heritage-road-v3.json','reference/bund-heritage-road.json','reference/bund-heritage-source.json']:
 f=out/n;f.parent.mkdir(parents=True,exist_ok=True);data=subprocess.check_output(['git','show',pins['candidateHeritage']+':'+n]);f.write_bytes(data);print(pins['candidateHeritage'][:8],n,sha(f))
# Restore only required converted textures and private geometry-controls JSON,
# not the recovery source photo archive or raw native texture maps.
for n in pins['ownerPrivatePacks']:
 if 'v2-materials' in n:continue
 with zipfile.ZipFile(a.packs/n) as z:
  for name in z.namelist():
   if name.startswith('texture/') or name in ['v4-sources/street-controls.json','v6-sources/plaza-controls.json']:
    safe=Path(name);assert not safe.is_absolute() and '..' not in safe.parts
    f=Path('private-assets/heritage-v6')/safe;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(z.read(name))
print('All pinned component bytes and private input packs verified.')
