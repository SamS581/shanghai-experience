"""Write new V10 opt-in comparison entry in exact disposable V9 checkout."""
from pathlib import Path
import argparse,hashlib,shutil
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args();d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
f=d/'act34-heritage-v9.js';s=f.read_text();assert hashlib.sha256(f.read_bytes()).hexdigest()=='b5099fbd5733b2e3cb5da02f8b81d109900748d82e33ee32a1800c8f7c22313e','not exact V9 entry'
c=d/'.slice-components-v10';(c/'reference').mkdir(parents=True,exist_ok=True)
for n in ['heritage-geometry.js','heritage-light-v10.js']:shutil.copyfile(src/n,c/n)
for n in ['bund-heritage-source.json']:shutil.copyfile(src/'reference'/n,c/'reference'/n)
def replace(a,b):
 global s
 assert a in s,a;s=s.replace(a,b,1)
replace("import {createHeritage as createV9Heritage} from './.slice-components-v9/heritage-geometry.js'", "import {createHeritage as createV9Heritage} from './.slice-components-v9/heritage-geometry.js'\nimport {createHeritage as createV10Heritage} from './.slice-components-v10/heritage-geometry.js'\nimport {addHeritageLightV10} from './.slice-components-v10/heritage-light-v10.js'")
replace("const frontage9=frontage7&&query.get('frontage')==='v9';", "const frontage10=frontage7&&query.get('frontage')==='v10';const frontage9=frontage7&&(query.get('frontage')==='v9'||frontage10);")
replace('const wgroup=frontage9?', 'const wgroup=frontage10?createV10Heritage(scene,{texturePath:textures,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s)}):frontage9?')
replace("const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');", "const mirror=scene.getObjectByName('wet-ground-actual-mirrored-view');\nconst heritageLight=addHeritageLightV10(R.renderer,scene,wgroup,new T.Vector3(...toWorld(-57,-40,14)),{hidden:[R.water,mirror,traffic.group],ground,planting:planting?.group,enabled:frontage10&&query.get('probe')!=='0'});")
replace("const x=R.drawPose(...coords.slice(0,3),...(look||coords.slice(3)),mode,51);", "let x=R.drawPose(...coords.slice(0,3),...(look||coords.slice(3)),mode,51);if(heritageLight.needsCapture(mode)){heritageLight.capture(mode);x=R.drawPose(...coords.slice(0,3),...(look||coords.slice(3)),mode,51);}")
replace("frontage9?(mode==='dusk'?720:1300)","frontage10?0:frontage9?(mode==='dusk'?720:1300)")
replace("planting?.group.traverse(o=>{if(o.isPointLight)plantLights.push([o,o.intensity]);});","planting?.group.traverse(o=>{if(o.isPointLight)plantLights.push([o,o.intensity*(frontage10?.70:1)]);if(frontage10&&o.isMesh&&o.material?.emissiveIntensity>1)o.material.emissiveIntensity*=.58;});")
replace('window.act34Review={','window.act34Review={auditHeritageLight:()=>heritageLight.audit(),')
(d/'act34-heritage-v10.js').write_text(s)
(d/'act34-heritage-v10.html').write_text((d/'act34-heritage-v9.html').read_text().replace('dist/act34-heritage-v9.js','dist/act34-heritage-v10.js'))
print('V10 candidate entry created, V9 unchanged')
