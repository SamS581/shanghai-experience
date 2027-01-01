"""Restore source-pinned V19 independently rendered material options."""
from pathlib import Path
import hashlib,json,subprocess
pins=json.loads(Path('reference/act34-v19-pins.json').read_text())
for key,p in pins.items():
 if key=='assets':continue
 assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
 for name,sha in p['blobs'].items():
  f=Path(p['directory'])/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
 if key in ('mall','podium'):(Path(p['directory'])/'bund-frame.js').write_text("export * from '../bund-frame.js';\n")
 if key=='passengers':(Path(p['directory'])/'ferry-f04-domain.js').write_text("export * from '../.slice-components-f05/ferry-f04-domain.js';\n")
for name,meta in pins['assets'].items():
 f=Path(name);assert f.stat().st_size==meta['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==meta['sha256'],name
print('V19 exact source and runtime texture hashes verified.')
