"""Restore exact source-pinned V7 media material option; existing V5 sign reused."""
from pathlib import Path
import hashlib,json,subprocess
pins=json.loads(Path('reference/act34-v20-pins.json').read_text());p=pins['darkMedia']
assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
for name,sha in p['blobs'].items():
 f=Path(p['directory'])/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]));assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==sha,name
(Path(p['directory'])/'bund-frame.js').write_text("export * from '../bund-frame.js';\n")
print('V20 exact V7 source verified, V19 sign remains unchanged.')
