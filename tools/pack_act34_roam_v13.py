"""Owner-private runtime. No raw photos, source files, or credentials."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v6-pins.json').read_text())
pins7=json.loads(Path('reference/act34-heritage-v7-pins.json').read_text());pins10=json.loads(Path('reference/act34-v10-pins.json').read_text())
pins13=json.loads(Path('reference/act34-v13-pins.json').read_text())
files=[*sorted(Path('private-assets/f03-textures').glob('*.webp')),Path('act34-roam-v13.html'),Path('dist/act34-roam-v13.js'),*[Path('private-assets')/n for n in pins['eastInputs']],*sorted(Path('private-assets/heritage/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v6/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v7/texture').glob('*.webp')),Path('private-assets/heritage-v6/v4-sources/street-controls.json'),Path('private-assets/heritage-v6/v6-sources/plaza-controls.json'),*[Path('private-assets')/n for n in ['pudong-architectural-heroes-meshopt.glb','ifc-night-panels-trial.jpg','pudong-projected-local-charts.json','pudong-projected-local-charts.webp','pudong-projected-local-charts-3.json','pudong-projected-local-charts-3.webp','pudong-source2-depth.png','pudong-source3-depth.png']]]
for name,sha in pins['eastInputs'].items():assert hashlib.sha256((Path('private-assets')/name).read_bytes()).hexdigest()==sha
assert len(files)==len(set(files))
about="""# Shanghai: Dusk to Neon | Act 3–4 integrated roam prototype V13
Private owner-only experimental runtime, not the finished tour. Extract Act34RoamV13, run python -m http.server 8789 inside it, open http://localhost:8789/act34-roam-v13.html.
Open http://localhost:8789/act34-roam-v13.html?connector=f03&terminals=f02 to enable the actual 611.619m mapped connector. Click to explore; WASD walk, mouse look, G guide, B Breeze Thread, Escape leaves roaming. 1–8 select inspection stations, F starts compressed 82-second crossing within ferry. Geographic Bund-to-pier connector now joined centerline to western terminal; pier-to-city link remains absent. At 1.35m/s the connector takes about 7.55 minutes; route/grades/rail and styling are authored. G guided drift retains gaze and follows the actual metric route. ?frontage=v6 compares earlier frontage; geometry default uses source-derived V7 architectural volumes; experimental facade wash intentionally omitted. ?east=previous compares previous east. ?riverhero=old compares earlier Convention/MAP geometry. ?terminals=f02 unlocks 9 and 0 as separate terminal diagnostic stations (exact known overlapping Dongchang city duplicate removed; use ?terminalFix=off only for controlled diagnostic comparison); Connector selection follows actual route, never fold/scale geography. Historical F01 ferry remains a proxy; F04 modern lower-side boarding is separate. ?east=baseline, ?west=baseline, ?bluehour=old retains earlier diagnostics.
Attribution: OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright; DvTor8303 2026-04-17 source CC0; Suicasmo 2025 CC0; Poly Haven CC0 materials; Lloyd Tudor CC BY-SA4.0 twilight reference used for numerical palette study only; Quintin Soloviev CC BY4.0 daytime reference used for numerical calibration; F01 ferry reference WQL CC BY-SA4.0 without embedded reference imagery. Private photo derivatives and derived private controls are not redistributable pending owner permission and source-rights review.
"""
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('Act34RoamV13/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'pins':pins,'pins7':pins7,'pins10':pins10,'pins13':pins13,'files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('Act34RoamV13/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
