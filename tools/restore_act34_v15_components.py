"""Rehydrate exact F04/F05 source. Use previously pinned F02 source exports."""
from pathlib import Path
import subprocess,json,hashlib
p=json.loads(Path('reference/act34-v15-pins.json').read_text())
c=p['modernFerry']
for name,sha in c['blobs'].items():
 target=Path('.slice-components-f05')/name;target.parent.mkdir(parents=True,exist_ok=True)
 target.write_bytes(subprocess.check_output(['git','show',c['commit']+':'+name]))
 assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()==sha
Path('.slice-components-f05/bund-frame.js').write_text("export * from '../bund-frame.js';\n")
Path('.slice-components-f05/terminal-route.js').write_text("export * from '../.slice-components-f02/terminal-route.js';\n")
Path('.slice-components-f05/ferry-terminal.js').write_text("export * from '../.slice-components-f02/ferry-terminal.js';\n")
for name,sha in p['sky'].items():
 assert hashlib.sha256(Path(name).read_bytes()).hexdigest()==sha,name
print('Exact F05 components and optional sky derivatives verified.')
