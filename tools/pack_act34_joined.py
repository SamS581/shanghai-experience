"""Pack the private local-server integration diagnostic. Never push this ZIP."""
from pathlib import Path
import zipfile,json,hashlib,argparse
ap=argparse.ArgumentParser();ap.add_argument('out',type=Path);a=ap.parse_args()
files=[Path('act34-joined-preview.html'),Path('dist/act34-joined-preview.js'),*[Path('private-assets')/n for n in ['pudong-CP1424-web-meshopt.glb','pudong-night-panels.jpg','bank-tree-components.json']],*sorted(Path('private-assets/heritage/texture').glob('*.webp'))]
assert len(files)==32
about="""# Shanghai: Dusk to Neon · Act 3–4 joint diagnostic
Private, owner-only diagnostic. This is not a playable release and not final photorealism.
The source-derived private skyline (includes owner's photo derivatives), six CC0 night
facade charts, separate mapped geometry and prototype ferry share a fixed metric frame.
Extract the folder. From that folder run:
    python -m http.server 8789
Open http://localhost:8789/act34-joined-preview.html
Keys 1 east skyline, 2 west heritage, 3 street, 4 west-facing ferry, 5 east-facing ferry, 6 Customs.
All resources local; no outside network required. These are inspection stations, not continuous walking.
Attribution: OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright;
DvTor8303 2026-04-17 source images CC0; Suicasmo 2025 Peace/Bank/Palace photos CC0;
Poly Haven CC0 materials. F01 reference WQL CC BY-SA 4.0, no reference photographs embedded.
The prior owner's private photo derivatives are not redistributable. Do not share without permission.
"""
manifest={str(p):{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files}
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('Act34/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for p in files:write(str(p),p.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps(manifest,indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for p,m in manifest.items():assert hashlib.sha256(z.read('Act34/'+p)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
