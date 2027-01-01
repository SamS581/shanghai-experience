"""Restore exact V9 west and F02 terminal code from Git, no private photo bytes."""
import subprocess,json
from pathlib import Path
pins=json.loads(Path('reference/act34-v10-pins.json').read_text())
for key,dir,files in [('heritageV9','.slice-components-v9',pins['heritageV9']['files']),('ferryF02','.slice-components-f02',pins['ferryF02']['blobs'].keys())]:
 p=pins[key];assert subprocess.check_output(['git','rev-parse',p['commit']+'^{tree}'],text=True).strip()==p['tree']
 for name in files:
  f=Path(dir)/name;f.parent.mkdir(parents=True,exist_ok=True)
  blob=subprocess.check_output(['git','show',p['commit']+':'+name]);f.write_bytes(blob)
  if key=='ferryF02':assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==p['blobs'][name]
Path('.slice-components-f02/bund-frame.js').write_text("export * from '../bund-frame.js';\n")
print('Exact pinned V9 heritage and F02 terminal components restored.')
if pins['ferryF02'].get('correctionCommit'):
 f=Path('.slice-components-f02/ferry-city-conflict.js')
 f.write_bytes(subprocess.check_output(['git','show',pins['ferryF02']['correctionCommit']+':ferry-city-conflict.js']))
 assert subprocess.check_output(['git','hash-object',str(f)],text=True).strip()==pins['ferryF02']['correctionBlob']
