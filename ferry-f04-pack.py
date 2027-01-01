"""Owner-private F04 runtime snapshot; deterministic ZIP, no raw source photos."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
files=[Path('ferry-f04-review.html'),Path('dist/ferry-f04-review.js'),Path('private-assets/pudong-architectural-heroes-meshopt.glb')]
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
assert manifest[str(files[-1])]['sha256']=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
about="""# Shanghai: Dusk to Neon | Shanghai Ferry 11 contemporary candidate F04
OWNER-PRIVATE | prototype, not final scene quality or commercial distribution.

Extract F04 into a folder, cd there, run python -m http.server 8789 and open
http://localhost:8789/ferry-f04-review.html . W/A/S/D movement, drag to look, Space
for the authored 82s crossing. 1/2/3 are diagnostic stations. All assets local.
?capture=1 deterministic proof; ?baseline=1 prior historical F01 vessel diagnostic.

Nominal published vessel: 27m length, 10.6m beam, 2.4m moulded depth, 1.6m draft.
Modern white/orange two-tier vessel, rounded windows, upper ring walkway,
skylight, orange seating and exhibit panels are reference based. Exact internal
dimensions, deck/stair locations, and furniture details interpreted, not surveyed.
Side boarding lower-level requires a new aligned dock connection; no fictitious
F01/F02 upper end boarding. No actual current 19:15 sailings promised; the brief's
twilight timing is authored (2026 published Dongjin service ends 18:30).

Attribution: Shanghai SASAC operator announcement 2025-04-21; Shanghai municipal
government 2024-07-18; China Water Transport News 2024-07-17; Shanghai Observer
2024-07-17/20. Visual references only; no raw news photos packaged. Existing
Pudong city GLB contains private source-derived material. Do not redistribute
without rights/owner review. Three.js is MIT (https://github.com/mrdoob/three.js).
"""
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('F04/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'milestone':'F04','files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('F04/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
