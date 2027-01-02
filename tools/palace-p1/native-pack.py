"""Package only the three new runtime paths and reproduction metadata."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import hashlib,json,sys
root=Path(sys.argv[1]);p=Path('private')
url=(root/'tools/verify_act34_v52_peace_warm.py').read_text().split("q='")[1].split("'")[0].replace('&bootonly=1','')
reads=['act34-roam-v52-peace-warm.js','act34-roam-v52-peace-warm.html','staged-dist/act34-roam-v52-peace-warm.js','nanjing-hotel-approach-v42.js','peace-hotel-reflection-v42.js','.slice-hn1/heritage-geometry-hn1.js','tools/verify_act34_v52_peace_warm.py','palace-retail-v41.js','reference/nanjing-hotel-approach-hn1.json','nanjing-approach-v40.js','nanjing-lightrow-v40.js','bund-frame.js']
def pin(f):
 b=f.read_bytes()
 return dict(bytes=len(b),sha256=hashlib.sha256(b).hexdigest())
pins={n:pin(root/n) for n in reads}
def add(z,n,b):z.writestr(ZipInfo(n),b,compress_type=ZIP_DEFLATED)
with ZipFile(p/'PalaceP2-overlay.zip','w') as z:
 for n in ['palace-p2.html','staged-dist/palace-p2.js','palace-p2/insert.glb']:add(z,n,(root/n).read_bytes())
 add(z,'palace-p2/V52-pins.json',json.dumps(pins,indent=2).encode())
 add(z,'palace-p2/review.txt',('''Private owner review. Restore into a copy of the V52 runtime and its dependencies as described in docs/RESUME.md at 8cbd437e0a03edcb47f763af3f6d57a98a014f50.
At its root run python -m http.server 8000 --bind 127.0.0.1
http://127.0.0.1:8000/palace-p2.html?'''+url+'''&palaceP2=1
Click to explore, G for guide. Look right toward the Palace Hotel near the east end of Nanjing Road. Use the original V52 entry to revert. Existing V52 attributions and usage limits apply.
No production or hardware performance claim. See tools/palace-p1/NATIVE.md.
''').encode())
 for label,path in [('THREE','node_modules/three/LICENSE'),('meshoptimizer','node_modules/meshoptimizer/LICENSE.md'),('Liberation','/usr/share/doc/fonts-liberation/copyright')]:
  add(z,'palace-p2/'+label+'.txt',Path(path).read_bytes())
with ZipFile(p/'PalaceP2-source.zip','w') as z:
 for n in ('insert.blend','insert-source.glb','insert.glb'):add(z,n,(p/n).read_bytes())
