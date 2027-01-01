"""Restores exact public source components. Restore private generated signs from manifest separately."""
from pathlib import Path
import subprocess,json,hashlib
p=json.loads(Path('reference/act34-v12-pins.json').read_text())['west']
assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
for name,sha in p['blobs'].items():
 target=Path('.slice-components-v10')/name;target.parent.mkdir(parents=True,exist_ok=True)
 target.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]))
 assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()==sha
for name,sha in p['generatedSigns'].items():
 target=Path('heritage-v10-assets')/name;assert hashlib.sha256(target.read_bytes()).hexdigest()==sha,name
print('Pinned V10 heritage and generated signs verified.')
