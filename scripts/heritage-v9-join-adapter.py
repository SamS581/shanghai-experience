"""Private disposable diagnosis from exact selected root V8. Never edit root in place."""
from pathlib import Path
import argparse,hashlib,shutil,re
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args();d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
# Intentionally writes new filenames, not root V8 entrypoint. Exact V8 code and
# pinned inputs must have been hydrated by the prior checkpoint instructions.
f=d/'act34-roam-v8.js';s=f.read_text();assert hashlib.sha256(f.read_bytes()).hexdigest()=='382d49ae475c936eea98016035e32b28fc1137ab74376801f98b3e1f36ecd89f','not exact V8 source'
c=d/'.slice-components-v9';(c/'reference').mkdir(parents=True,exist_ok=True)
for n in ['heritage-geometry.js','heritage-street.js','heritage-traffic-v9.js']:shutil.copyfile(src/n,c/n)
for n in ['bund-heritage-source.json','bund-heritage-road-v3.json']:shutil.copyfile(src/'reference'/n,c/'reference'/n)
def replace(a,b):
 global s
 assert a in s,a;s=s.replace(a,b,1)
replace("import {createHeritage as createV7Heritage} from './.slice-components-v7/heritage-geometry.js'", "import {createHeritage as createV7Heritage} from './.slice-components-v7/heritage-geometry.js'\nimport {createHeritage as createV9Heritage} from './.slice-components-v9/heritage-geometry.js'\nimport {addHeritageStreet as addV9HeritageStreet} from './.slice-components-v9/heritage-street.js'\nimport {addHeritageTrafficV9} from './.slice-components-v9/heritage-traffic-v9.js'")
replace('const wgroup=frontage7?', "const frontage9=frontage7&&query.get('frontage')==='v9';\nconst wgroup=frontage9?createV9Heritage(scene,{texturePath:textures,detail:true,block3:true,frontage9:true,groundElevation:s=>profile.grade(s)}):frontage7?")
replace('const planting=useV6?', "const planting=frontage9?addV9HeritageStreet(scene,textures,controls,profile,{canopy9:query.get('canopy')!=='0'}):useV6?")
replace('const plantLights=[];', "const traffic=addHeritageTrafficV9(scene,terrainPlan.rows,profile,{enabled:frontage9&&query.get('traffic')!=='0'});\nconst plantLights=[];")
replace("for(const l of wash)l.intensity=mode==='day'?0:mode==='dusk'?1800:2400;","for(const l of wash)l.intensity=mode==='day'?0:frontage9?(mode==='dusk'?720:1300):(mode==='dusk'?1800:2400);")
replace('context.setMode(mode);','context.setMode(mode);wgroup.userData.setV9Mode?.(mode);traffic.update(0,mode);')
replace('const st=controller.state;ribbon.visible=', 'const st=controller.state;traffic.update(st.elapsed,roamMode);ribbon.visible=')
replace('window.act34Review={','window.act34Review={auditTraffic:()=>traffic.audit(),trafficProbe:seconds=>{traffic.update(seconds,lastSelection.mode);const coords=landStations[lastSelection.name];return coords?R.drawPose(...coords.slice(0,3),...coords.slice(3),lastSelection.mode,51,seconds):null;},')
(d/'act34-heritage-v9.js').write_text(s)
html=(d/'act34-roam-v8.html').read_text().replace('dist/act34-roam-v8.js','dist/act34-heritage-v9.js');(d/'act34-heritage-v9.html').write_text(html)
print('wrote opt-in candidate entrypoint, original V8 unchanged')
