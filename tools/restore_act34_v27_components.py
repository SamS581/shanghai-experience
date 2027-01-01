"""Rehydrate the exact Codex Customs House and No.14 geometry, retaining No.12."""
from pathlib import Path
import subprocess,json,hashlib,shutil
p=json.loads(Path('reference/act34-v27-pins.json').read_text())['customs']
assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
source=Path('.slice-bank12');assert hashlib.sha256((source/'heritage-geometry.js').read_bytes()).hexdigest()==p['upstreamBankGeometrySHA256']
folder=Path(p['directory']);folder.mkdir(exist_ok=True)
for name,sha in p['blobs'].items():
 f=folder/name;f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
for f in (source/'reference').glob('*'):
 dst=folder/'reference'/f.name;dst.parent.mkdir(exist_ok=True);shutil.copyfile(f,dst);assert dst.read_bytes()==f.read_bytes()
assert (source/'bank12.js').read_bytes()==(folder/'bank12.js').read_bytes()
print('V27 exact Customs/No.14 source and unchanged No.12 verified.')
