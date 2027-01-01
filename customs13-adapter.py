"""Emit a separate opt-in V19 overlay in a fresh scratch copy of the restored Bank12 source."""
from pathlib import Path
import shutil,sys,subprocess,hashlib
root=Path(sys.argv[1])
assert hashlib.sha256((root/'.slice-bank12/heritage-geometry.js').read_bytes()).hexdigest()=='f0d888ea9f4ef4b3a1c70c186da7ba7b76d3b5999d4832d13eb8a5e150747cd2'
folder=root/'.slice-c13'
folder.mkdir(exist_ok=False)
for f in ['customs13.js','customs13-light.js','bank12.js','heritage-geometry.js']:shutil.copy(f,folder/f)
shutil.copytree(root/'.slice-bank12/reference',folder/'reference')
source=(root/'bank12-v19.js').read_text()
def edit(key,value):
 global source
 assert source.count(key)==1,key
 source=source.replace(key,value)
edit('.slice-bank12/heritage-geometry.js','.slice-c13/heritage-geometry.js')
edit("bankStonePath:'./bank12-stone',","bankStonePath:'./bank12-stone',customsStudy:query.get('customs13')==='1'?customs13:null,")
edit('function drawWithProbe(...args){',"""const setC13=customsLight(wgroup)
function drawWithProbe(...args){setC13(args[5]);""")
# Two mapped outboard corner parts otherwise protrude across the rebuilt elevation.
edit('excludeIds:useF03?', "excludeIds:[...(frontage7&&query.get('frontage')==='v10'&&query.get('customs13')==='1'?['178407330','178407333']:[]),...(useF03?")
edit('SOUTHERN_CONTEXT_EXCLUDE_IDS:[])]:[]});','SOUTHERN_CONTEXT_EXCLUDE_IDS:[])]:[])]});')
edit('const landStations={',"""const landStations={
 customsFront:[20,114,1.65,267.7,19],
 customsNorth:[12,90,1.65,261.5,13],
 customsSouth:[23,138,1.65,285.8,13],""")
edit("select('streetApproach','dusk');","select(query.get('view13')==='1'?'customsFront':'streetApproach','dusk');")
source="import {customs13} from './.slice-c13/customs13.js'\nimport {customsLight} from './.slice-c13/customs13-light.js'\n"+source
(root/'c13-v19.js').write_text(source)
(root/'c13-v19.html').write_text((root/'bank12-v19.html').read_text().replace('dist/bank12-v19.js','dist/c13-v19.js'))
subprocess.run(['node_modules/.bin/esbuild','c13-v19.js','--bundle','--minify','--format=esm','--outfile=dist/c13-v19.js'],cwd=root,check=True)
