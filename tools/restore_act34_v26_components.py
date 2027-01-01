"""Rehydrate exact independently verified F09 V2 physical wake shader."""
from pathlib import Path
import json,subprocess
p=json.loads(Path('reference/act34-v26-pins.json').read_text())['wake']
assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
folder=Path(p['directory']);folder.mkdir(exist_ok=True)
for name,sha in p['blobs'].items():
 f=folder/name;f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
(folder/'ferry-side-berth-f05-domain.js').write_text("export * from '../.slice-components-f05/ferry-side-berth-f05-domain.js';\n")
(folder/'ferry-traffic-f08-domain.js').write_text("export * from '../.slice-components-f08/ferry-traffic-f08-domain.js';\n")
print('F09 exact pinned source and imported F05/F08 source verified.')
