"""Owner-private runtime. No raw photos, source files, or credentials."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v6-pins.json').read_text())
files=[Path('act34-roam-v7.html'),Path('dist/act34-roam-v7.js'),*[Path('private-assets')/n for n in pins['eastInputs']],*sorted(Path('private-assets/heritage/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v6/texture').glob('*.webp')),Path('private-assets/heritage-v6/v4-sources/street-controls.json'),Path('private-assets/heritage-v6/v6-sources/plaza-controls.json'),*[Path('private-assets')/n for n in ['pudong-architectural-heroes-meshopt.glb','ifc-night-panels-trial.jpg','pudong-projected-local-charts.json','pudong-projected-local-charts.webp','pudong-projected-local-charts-3.json','pudong-projected-local-charts-3.webp','pudong-source2-depth.png','pudong-source3-depth.png']]]
for name,sha in pins['eastInputs'].items():assert hashlib.sha256((Path('private-assets')/name).read_bytes()).hexdigest()==sha
assert len(files)==len(set(files))
about="""# Shanghai: Dusk to Neon | Act 3–4 integrated roam prototype
Private owner-only experimental runtime, not the finished tour. Extract the Act34RoamV7 folder, run python -m http.server 8789 inside it, and open http://localhost:8789/act34-roam-v7.html.
Click to enter 1.65 m eye-height roaming. WASD to walk, mouse to look, G toggles guided drift, B toggles Breeze Thread, Escape leaves roaming. Keys 1–8 select inspection stations when not roaming. At a ferry station, F begins the compressed 82-second crossing. The land-to-pier and pier-to-city connections are NOT built yet; station selection is a diagnostic, not a narrative transition.
The default uses the source-conditioned east city and the V6 near-field West. ?east=baseline, ?west=baseline, ?bluehour=old retain diagnostic variants.
Attribution: OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright; DvTor8303 2026-04-17 CC0; Suicasmo 2025 CC0; Poly Haven CC0 materials; Lloyd Tudor CC BY-SA4.0 twilight reference used for numerical palette study only; Quintin Soloviev CC BY4.0 daytime reference used for numerical color calibration; F01 ferry reference WQL CC BY-SA4.0 without embedded reference imagery. Private photo derivatives and derived private controls are not redistributable pending owner permission and source-rights review.
"""
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('Act34RoamV7/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'pins':pins,'files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('Act34RoamV7/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
