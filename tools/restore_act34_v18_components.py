"""Restore source-pinned V18 independently rendered material options."""
from pathlib import Path
import hashlib,json,subprocess
pins=json.loads(Path('reference/act34-v18-pins.json').read_text())
for key,p in pins.items():
 if key=='assets':continue
 assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
 for name,sha in p['blobs'].items():
  f=Path(p['directory'])/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
for name,meta in pins['assets'].items():
 f=Path(name);assert f.stat().st_size==meta['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==meta['sha256'],name
print('V18 exact source and runtime texture hashes verified.')
