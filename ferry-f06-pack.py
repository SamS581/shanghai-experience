"""Owner-private F06 runtime snapshot with deterministic ZIP and manifest."""
from pathlib import Path
import zipfile,json,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
files=[Path('ferry-f06-review.html'),Path('dist/ferry-f06-review.js'),Path('private-assets/pudong-architectural-heroes-meshopt.glb')]
manifest={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
assert manifest[str(files[-1])]['sha256']=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
about="""# Shanghai: Dusk to Neon | F06 contemporary ferry material candidate
OWNER-PRIVATE | experimental candidate, not final scene quality or commercial sale.

Extract F06, cd into it, run python -m http.server 8789; open
http://localhost:8789/ferry-f06-review.html?appearance=f06 . W/A/S/D movement, drag to look,
G optional local route drift, Space departure after boarding safely inside.
1–5 diagnostic shortcuts; not in the final narrative. All assets local.

F06 adds separate source-informed appearance only; omit ?appearance=f06 for F04 comparison.
The refined v2 is native-geometry tested but full city-enabled visual proof pending.
Uses contemporary Shanghai Ferry 11 physical F04 model, independent F02 halls,
new map-constrained lower side terminal approach at both ends. West OSM stop
fixed; inferred contact 10 m along existing mapped pier edge avoids protrusion.
East contact at mapped node. Actual post-2026 replacement berth/grade/width not
available, interpretation only. Plate crosses actual lower-floor side door and
retains exact handoff. 82 s scene crossing deliberately compressed, no verified
current 19:15 sailings promised. Optional ?tide=-0.925 or ?tide=0.925 tests an
authored mean-tide variation, not actual tide predictions or accessibility
certification. ?lite=1 diagnostic shading; ?city=0 isolates terminal context;
?capture=1 deterministic proof API.

Attribution: OpenStreetMap contributors (ODbL, https://www.openstreetmap.org/copyright)
and publicly documented Shanghai Ferry/municipal reports (2024–2026). Source
photographs consulted only as reference and not packaged. Existing private
Pudong city GLB contains owner-private photo derivatives; do not redistribute
without rights/owner review. Three.js is MIT (https://github.com/mrdoob/three.js).
"""
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('F06/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'milestone':'F06','files':manifest},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,m in manifest.items():assert hashlib.sha256(z.read('F06/'+f)).hexdigest()==m['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest(),len(files),'asset files')
