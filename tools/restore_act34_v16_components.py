"""Rehydrate independently tested V3 waterfront source; private atlas restored separately."""
import hashlib,json,subprocess
from pathlib import Path
p=json.loads(Path('reference/act34-v16-pins.json').read_text())['waterfront']
for name,sha in p['blobs'].items():
 target=Path('.slice-components-waterfront-v3')/name;target.parent.mkdir(parents=True,exist_ok=True)
 target.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]))
 assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()==sha
Path('.slice-components-waterfront-v3/bund-frame.js').write_text("export * from '../bund-frame.js';\n")
a=p['asset'];path=Path(a['path']);assert path.stat().st_size==a['bytes'] and hashlib.sha256(path.read_bytes()).hexdigest()==a['sha256']
print('Verified exact V3 waterfront source and fixed object-space atlas.')
