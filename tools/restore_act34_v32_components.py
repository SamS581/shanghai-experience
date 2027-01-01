"""Restore exact V16 canopy and optional context BatchedMesh sources.
No new runtime textures; retain V31 exact assets and source pins."""
from pathlib import Path
import json,subprocess
for k,p in json.loads(Path('reference/act34-v32-pins.json').read_text()).items():
 assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
 for n,sha in p['blobs'].items():
  f=Path(p['directory'])/n;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+n]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha
print('Exact V32 candidate pins verified.')
