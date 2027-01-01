"""Owner-private runtime. No raw photos, source files, or credentials."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v6-pins.json').read_text())
pins7=json.loads(Path('reference/act34-heritage-v7-pins.json').read_text());pins10=json.loads(Path('reference/act34-v10-pins.json').read_text())
pins12=json.loads(Path('reference/act34-v12-pins.json').read_text())
pins14=json.loads(Path('reference/act34-v14-pins.json').read_text())
pins15=json.loads(Path('reference/act34-v15-pins.json').read_text())
pins16=json.loads(Path('reference/act34-v16-pins.json').read_text());pins17=json.loads(Path('reference/act34-v17-pins.json').read_text());pins18=json.loads(Path('reference/act34-v18-pins.json').read_text());pins19=json.loads(Path('reference/act34-v19-pins.json').read_text());pins20=json.loads(Path('reference/act34-v20-pins.json').read_text());pins21=json.loads(Path('reference/act34-v21-pins.json').read_text());pins22=json.loads(Path('reference/act34-v22-pins.json').read_text());pins23=json.loads(Path('reference/act34-v23-pins.json').read_text());pins26=json.loads(Path('reference/act34-v26-pins.json').read_text());pins27=json.loads(Path('reference/act34-v27-pins.json').read_text())
files=[*[Path(n) for n in pins23['assets']],*[Path(n) for n in pins21['assets']],*[Path(n) for n in pins22['assets']],*[Path(n) for n in pins19['assets']],*[Path(n) for n in pins18['assets']],*[Path(n) for n in pins17['assets']],Path(pins16['waterfront']['asset']['path']),*[Path(n) for n in pins15['sky']],*sorted(Path('private-assets/f03-textures').glob('*.webp')),*[Path('heritage-v10-assets')/n for n in pins12['west']['generatedSigns']],Path('act34-roam-v42.html'),Path('dist/act34-roam-v42.js'),*[Path('private-assets')/n for n in pins['eastInputs']],*sorted(Path('private-assets/heritage/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v6/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v7/texture').glob('*.webp')),Path('private-assets/heritage-v6/v4-sources/street-controls.json'),Path('private-assets/heritage-v6/v6-sources/plaza-controls.json'),*[Path('private-assets')/n for n in ['pudong-architectural-heroes-meshopt.glb','ifc-night-panels-trial.jpg','pudong-projected-local-charts.json','pudong-projected-local-charts.webp','pudong-projected-local-charts-3.json','pudong-projected-local-charts-3.webp','pudong-source2-depth.png','pudong-source3-depth.png']]]
for name,sha in pins['eastInputs'].items():assert hashlib.sha256((Path('private-assets')/name).read_bytes()).hexdigest()==sha
for n,sha in pins12['west']['generatedSigns'].items():assert hashlib.sha256((Path('heritage-v10-assets')/n).read_bytes()).hexdigest()==sha
for n,sha in pins15['sky'].items():assert hashlib.sha256(Path(n).read_bytes()).hexdigest()==sha
assert hashlib.sha256(Path(pins16['waterfront']['asset']['path']).read_bytes()).hexdigest()==pins16['waterfront']['asset']['sha256']
for n,meta in pins17['assets'].items():
 p=Path(n);assert p.stat().st_size==meta['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256'],n
for n,meta in pins18['assets'].items():
 p=Path(n);assert p.stat().st_size==meta['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256'],n
for n,meta in pins19['assets'].items():
 p=Path(n);assert p.stat().st_size==meta['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256'],n
for pgroup in (pins21,pins22,pins23):
 for n,meta in pgroup['assets'].items():
  p=Path(n);assert p.stat().st_size==meta['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==meta['sha256'],n
lighting=json.loads(Path('reference/lighting-v30-manifest.json').read_text())
for mode in ('day','dusk','night'):
 m=lighting['modes'][mode]; f=Path('private-assets/lighting-v30/derived')/m['file'];assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
v31=json.loads(Path('reference/act34-v31-pins.json').read_text())
for n,m in v31['assets'].items():
 f=Path(n);assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
codec=json.loads(Path('decoders/manifest.json').read_text())
for n,m in codec['files'].items():
 f=Path(n);assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
files.append(Path('decoders/manifest.json'))
v33=json.loads(Path('reference/nanjing-paving-v33-pins.json').read_text())
for n,m in v33['files'].items():
 f=Path(n);assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
hr2=json.loads(Path('reference/act34-v36-hr2b-pins.json').read_text())
for n,m in hr2['assets'].items():
 f=Path(n);assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
palace=json.loads(Path('reference/palace-v37-grain-pins.json').read_text())
for n,m in palace['files'].items():
 f=Path(n);assert f.stat().st_size==m['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256'];files.append(f)
assert len(files)==len(set(files))
about="""# Shanghai: Dusk to Neon | Act 3–4 integrated roam prototype V42
Private owner-only experimental runtime, not the finished tour. Extract Act34RoamV42, run python -m http.server 8789 inside it, open http://localhost:8789/act34-roam-v42.html.
To inspect the revised west materials and blue-hour glazing, open http://localhost:8789/act34-roam-v42.html?frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&people=1&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&ferrypassengers=f07&darkmedia=v7&riverwing=v81&rivertraffic=f08&bank12=1&wash12=1&nanjing=v1&lightrow=v40&wake=f09v2&customs13=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1. Optional exact immutable texture sharing; omit textureshare to retain independent image Sources. Optional source-informed V42 Nanjing paving, exact existing floor; omit paving to retain V1. V16 organic canopy and context BatchedMesh are independently tested optional candidates. Root combined actual proof pending; omit contextbatch on unsupported browsers (automatic exact-original fallback), canopy=v15b retains prior. The optional hotel, canopy and dusk spectrum are distinct source-pinned candidates, actual root integrated review pending. Selective bloom is the preferred default in this review entry; lighting30=legacy preserves the old unselective profile. Optional source-informed railing and lantern morphology; omit rail to retain earlier geometry. New Customs/No.14 source-pinned facade is optional; omit customs13 to preserve the prior context. F09 applies corrected physical wake during Act4 only; omit wake to retain previous decals. Optional observedsky=v29&infiniteSky=1 enables clear-dusk color study with calibrated sky bloom exclusion; no full visual selection. Default overcast retained. The bank detail and evening wash use optional No.12 source-pinned geometry; disable bank12 to retain the previous geometry. Enable nanjing=v1 to add the actual 80 m west approach from the pedestrian way; omitted retains the prior crossing start. Optional culling and experimental IBL are excluded from this default review URL. These added options are diagnostic and V6 daytime appearance is not selected. This is an optional joined candidate, not claimed photoreal. This is a combined provisional V3 waterfront / material / modern ferry candidate. Exact optional people, southern context, vent tower and passenger cabin appearance source integrated; inspect verification report for root candidate selection status. Click to explore; WASD walk, mouse look, G guide, B Breeze Thread, Escape leaves roaming. 1–8 select inspection stations, F starts compressed 82-second crossing within ferry. The actual 611.619m geographic Bund-to-pier path is joined; pier-to-city is absent. The HTTP ESM entry uses the verified Foundation singleton KTX2/Draco/Meshopt loader and self-hosted decoder files. Do not open from file://; local HTTP or HTTPS required. Optional lighting30=review prepares physical HDR environments, n8ao contact shading, two-cascade day shadow and selective bloom but starts baseline; lighting30=v30 enables all four experimental options. Use only after actual native quality selection; prior default remains unchanged. The F01 historical vessel remains accessible by omitting vessel=f04; the contemporary source-informed F04/F05 lower-side boarding variant is optional. Nominal tide and side berth grade/trajectory are authored, not surveyed. The 19:15 brief is authored timing, not a verified ferry service. Guide preserves free look; source mapped grades are authored. ?frontage=v6 compares earlier frontage; geometry default uses source-derived V7 architectural volumes; experimental facade wash intentionally omitted. ?east=previous compares previous east. ?riverhero=old compares earlier Convention/MAP geometry. ?terminals=f02 unlocks 9 and 0 as separate terminal diagnostic stations (exact known overlapping Dongchang city duplicate removed; use ?terminalFix=off only for controlled diagnostic comparison); F03B connector joins actual world coordinates and exact center seams. ?east=baseline, ?west=baseline, ?bluehour=old retains earlier diagnostics.
Attribution: OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright; DvTor8303 2026-04-17 source CC0; Suicasmo 2025 CC0; Poly Haven CC0 materials; Lloyd Tudor CC BY-SA4.0 twilight reference used for numerical palette study only; Quintin Soloviev CC BY4.0 daytime reference used for numerical calibration; F01 ferry reference WQL CC BY-SA4.0 without embedded reference imagery. Private photo derivatives and derived private controls are not redistributable pending owner permission and source-rights review.
"""
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('Act34RoamV42/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'pins':pins,'pins7':pins7,'pins10':pins10,'pins12':pins12,'pins14':pins14,'pins15':pins15,'pins16':pins16,'pins17':pins17,'pins18':pins18,'pins19':pins19,'pins20':pins20,'pins21':pins21,'pins22':pins22,'pins23':pins23,'pins26':pins26,'pins27':pins27,'files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('Act34RoamV42/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
