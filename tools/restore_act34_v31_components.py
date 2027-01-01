"""Restore exact independent source blobs after V30 + V29 asset recovery.
Six private runtime texture assets must already be present (see manifest).
No remote or large binaries in repository."""
from pathlib import Path
import hashlib,json,subprocess
pins=json.loads(Path('reference/act34-v31-pins.json').read_text())
for k,p in pins.items():
 if k=='assets':continue
 assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
 for n,sha in p['blobs'].items():
  f=Path(p['directory'])/n;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+n]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,n
for n,m in pins['assets'].items():
 p=Path(n);assert p.stat().st_size==m['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==m['sha256'],n
print('V31 exact component sources and assets verified.')
