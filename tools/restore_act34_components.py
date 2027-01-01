"""Reproduce the exact code inputs of the independent joint-scene diagnostic.
Pinned branch commits, no remote writes, no shared directory mutation.
"""
import subprocess,hashlib,zipfile,argparse
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--heritage-materials',type=Path,required=True);a=ap.parse_args()
assert hashlib.sha256(a.heritage_materials.read_bytes()).hexdigest()=="0b5cd36eebb71d79d1731fe1fd5b84a25b692a888434d2df9420b0f5c7f617d1"
out=Path('.slice-components');out.mkdir(exist_ok=True)
pins={
 "816bd93b6c6ed43305e19b347f44d0aee7134d85": ["heritage-geometry.js","heritage-ground.js","reference/bund-heritage-road.json","reference/bund-heritage-source.json"],
 "fca3e9b339d5412ee35a31cfca286d52fb1267d3": ["ferry.js","bund-frame.js","reference/bund-frame.json"]}
for sha,files in pins.items():
 subprocess.run(['git','cat-file','-e',sha+'^{commit}'],check=True)
 for name in files:
  data=subprocess.check_output(['git','show',sha+':'+name]);p=out/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data);print(sha[:8],name,hashlib.sha256(data).hexdigest())
with zipfile.ZipFile(a.heritage_materials) as z:
 for name in z.namelist():
  p=Path(name);assert not p.is_absolute() and '..' not in p.parts and name.startswith('texture/')
  target=Path('private-assets/heritage')/p;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(z.read(name))
