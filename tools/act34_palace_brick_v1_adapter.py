"""Generate optional pale Palace review entry from exact V57 source, preserving all defaults."""
import hashlib
from pathlib import Path
src=Path('act34-roam-v57-palace-physical.js')
data=src.read_bytes()
assert hashlib.sha256(data).hexdigest()=='40c5801f50f01956e532efe1ad69289c6c0b8f5078fe014b7d5a3ef0052f8cac'
s="import {preparePalaceBrick} from './palace-brick-v1.js';\nimport brickPins from './reference/palace-brick-v1-pins.json' with {type:'json'};\n"+data.decode()
needle="const palaceBake=query.get('palaceBake')==='review'?await preparePalaceUpperLight(wgroup,palacePins,{enabled:false}):null;"
assert s.count(needle)==1
s=s.replace(needle,needle+"""
const palaceBrick=query.get('palaceBrick')==='review'?await preparePalaceBrick(wgroup,brickPins,palacePins.target[0],{enabled:false}):null;
""")
needle="window.act34Review={"
assert s.count(needle)==1
s=s.replace(needle,needle+"setPalaceBrick:on=>{if(!palaceBrick)throw Error('Palace brick review not enabled');return palaceBrick.setEnabled(on);},palaceBrickAudit:()=>palaceBrick?.audit()??null,")
Path('act34-roam-v57-palace-brick-review.js').write_text(s)
html=Path('act34-roam-v57-palace-physical.html').read_text();assert html.count('act34-roam-v57-palace-physical.js')==1
Path('act34-roam-v57-palace-brick-review.html').write_text(html.replace('act34-roam-v57-palace-physical.js','act34-roam-v57-palace-brick-review.js'))
