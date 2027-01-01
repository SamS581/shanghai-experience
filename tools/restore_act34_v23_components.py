"""Rehydrate the exact optional Codex No.12 facade after V22 restoration."""
from pathlib import Path
import hashlib,json,subprocess,shutil
pins=json.loads(Path('reference/act34-v23-pins.json').read_text())
p=pins['bank'];folder=Path(p['directory']);folder.mkdir(exist_ok=True)
assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
old=Path('.slice-components-v10/heritage-geometry.js')
assert hashlib.sha256(old.read_bytes()).hexdigest()==p['upstreamGeometrySHA256']
for name,sha in p['blobs'].items():
 f=folder/name;data=subprocess.check_output(['git','show',p['commit']+':'+name]);f.write_bytes(data)
 assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
for f in (old.parent/'reference').glob('*'):
 dst=folder/'reference'/f.name;dst.parent.mkdir(exist_ok=True);shutil.copyfile(f,dst);assert dst.read_bytes()==f.read_bytes()
for name,meta in pins['assets'].items():
 f=Path(name);assert f.stat().st_size==meta['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==meta['sha256'],name
print('V23 exact No.12 source, inherited reference and three 2K textures verified.')
