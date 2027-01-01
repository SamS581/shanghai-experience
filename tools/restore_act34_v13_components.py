"""Rehydrate exact F03 base source. F03B is separate, not silently substituted."""
from pathlib import Path
import subprocess,json
p=json.loads(Path('reference/act34-v13-pins.json').read_text())['connector']
for name,sha in p['blobs'].items():
 target=Path('.slice-components-f03')/name;target.parent.mkdir(parents=True,exist_ok=True)
 target.write_bytes(subprocess.check_output(['git','show',p['commit']+':'+name]))
 assert subprocess.check_output(['git','hash-object',str(target)],text=True).strip()==sha
Path('.slice-components-f03/bund-frame.js').write_text("export * from '../bund-frame.js';\n")
Path('.slice-components-f03/terminal-route.js').write_text("export * from '../.slice-components-f02/terminal-route.js';\n")
print('Exact F03 base source verified; separately restore private pinned textures.')
