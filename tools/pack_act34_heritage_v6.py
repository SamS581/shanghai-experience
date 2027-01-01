"""Private, reproducible local-server diagnostic package, never committed to GitHub."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v6-pins.json').read_text())
files=[Path('act34-heritage-v6.html'),Path('dist/act34-heritage-v6.js'),*[Path('private-assets')/n for n in pins['eastInputs']],*sorted(Path('private-assets/heritage/texture').glob('*.webp')),*sorted(Path('private-assets/heritage-v6/texture').glob('*.webp')),Path('private-assets/heritage-v6/v4-sources/street-controls.json'),Path('private-assets/heritage-v6/v6-sources/plaza-controls.json')]
for name,sha in pins['eastInputs'].items():assert hashlib.sha256((Path('private-assets')/name).read_bytes()).hexdigest()==sha
assert len(files)==len(set(files))
about="""# Shanghai: Dusk to Neon | Act 3–4 source-aligned near-field joint diagnostic
Private, owner-only experimental browser view. Not a complete guided tour or final photorealism.
The old frozen east city, source-conditioned night facade and F01 vessel are identical
in both comparison variants. V6 west uses independently recovered source controls
and modeled seating/planting, with actual terrain seam/water/route-probe verification.
Extract Act34V6 folder and run python -m http.server 8789 inside it.
Open http://localhost:8789/act34-heritage-v6.html
The default is candidate V6. Add ?west=baseline for frozen V2 comparison.
Use keys 1 reveal east, 2 reveal west, 3 street approach, 4/5 ferry, 6 central west,
7 central east, 8 route end. These are inspection stations, not a walkable release.
Optional capture-era installation ?captureEra=1 is a temporary source-period feature,
not confirmed current (observed source network November 2026). Off by default.
Attribution: OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright;
DvTor8303 2026-04-17 source images CC0; Suicasmo 2025 Shanghai architectural photos CC0;
Poly Haven CC0 materials. F01 reference WQL CC BY-SA 4.0, no reference photographs embedded.
The prior owner's private photo derivatives and derived private controls are not
redistributable without the owner's permission and separate source-rights review.
"""
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('Act34V6/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'pins':pins,'files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('Act34V6/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
