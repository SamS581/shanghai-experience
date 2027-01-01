"""Opt-in V11 living-street entry from exact isolated V10, no root edits."""
from pathlib import Path
import argparse,hashlib,shutil
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args();d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
f=d/'act34-heritage-v10.js';s=f.read_text();assert hashlib.sha256(f.read_bytes()).hexdigest()=='dfa6cb15e857a67c457b41d59cd6db418602295cdae085917b540e50ef7c242e','not exact V10 entry'
c=d/'.slice-components-v11';(c/'reference').mkdir(parents=True,exist_ok=True)
for n in ['heritage-geometry.js','heritage-light-v10.js','heritage-people-v11.js']:shutil.copyfile(src/n,c/n)
shutil.copyfile(src/'reference/bund-heritage-source.json',c/'reference/bund-heritage-source.json')
def replace(a,b):
 global s
 assert a in s,a;s=s.replace(a,b,1)
replace("import {addHeritageLightV10} from './.slice-components-v10/heritage-light-v10.js'", "import {addHeritageLightV10} from './.slice-components-v11/heritage-light-v10.js'\nimport {addHeritagePeopleV11} from './.slice-components-v11/heritage-people-v11.js'")
replace("const frontage10=frontage7&&query.get('frontage')==='v10';", "const frontage11=frontage7&&query.get('frontage')==='v11';const frontage10=frontage7&&(query.get('frontage')==='v10'||frontage11);")
replace("const heritageLight=addHeritageLightV10(","const people=await addHeritagePeopleV11(scene,terrainPlan,{enabled:frontage11&&query.get('people')!=='0'});\nconst heritageLight=addHeritageLightV10(")
replace('hidden:[R.water,mirror,traffic.group],ground,planting:planting?.group','hidden:[R.water,mirror,traffic.group,people.group],ground,planting:planting?.group,people:people.group')
replace('traffic.update(0,mode);','traffic.update(0,mode);people.update(0);')
replace('traffic.update(st.elapsed,roamMode);','traffic.update(st.elapsed,roamMode);people.update(st.elapsed);')
replace('window.act34Review={','window.act34Review={auditPeople:()=>people.audit((e,s)=>groundHit(e,s)?.point.y),peopleSnapshot:()=>people.snapshot(),peopleProbe:t=>{people.update(t);const c=landStations[lastSelection.name];return c?R.drawPose(...c.slice(0,3),...c.slice(3),lastSelection.mode,51,t):null;},')
(d/'act34-heritage-v11.js').write_text(s);(d/'act34-heritage-v11.html').write_text((d/'act34-heritage-v10.html').read_text().replace('dist/act34-heritage-v10.js','dist/act34-heritage-v11.js'))
