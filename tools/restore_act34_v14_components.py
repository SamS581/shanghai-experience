"""Rehydrate exact F03B code and verify V12 west material component. No private asset retrieval here."""
from pathlib import Path
import subprocess,json
p=json.loads(Path('reference/act34-v14-pins.json').read_text())['connector']
for name,sha in p['blobs'].items():
 target=Path('.slice-components-f03b')/name;target.parent.mkdir(parents=True,exist_ok=True)
 target.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]))
 assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()==sha
Path('.slice-components-f03b/bund-frame.js').write_text("export * from '../bund-frame.js';\n")
Path('.slice-components-f03b/terminal-route.js').write_text("export * from '../.slice-components-f02/terminal-route.js';\n")
print('Exact F03B component verified; follow V12/F03 manifests for private texture inputs.')
