"""Run from the directory containing the restored native directory and R2 proofs."""
from pathlib import Path
import json,hashlib
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import numpy as np
from PIL import Image
r=Path('native')
p=Path('R2')
d=json.loads((p/'audit.json').read_text())
assert not d['errors'] and len(d['frames'])==4
assert (p/'night-reveal-0.png').read_bytes()==(p/'night-reveal-2.png').read_bytes()
metrics={}
sheet=Image.new('RGB',(1920,2400))
for i,k in enumerate(('night-reveal','night-south','dusk-reveal','day-south')):
 pair=[Image.open(p/f'{k}-{j}.png').convert('RGB') for j in (0,1)]
 for j,im in enumerate(pair):sheet.paste(im,(960*j,600*i))
 a,b=[np.asarray(t,dtype=np.int16) for t in pair]
 mask=np.abs(a-b).max(axis=2)>8
 h,w=np.where(mask)
 metrics[k]=dict(pixels=len(h),bounds=[int(w.min()),int(h.min()),int(w.max()),int(h.max())] if len(h) else [])
 if i<3:assert len(h)>50 and len(h)<a.shape[0]*a.shape[1]*.12
 else:assert not np.any(a-b)
sheet.save('PearlR2-pairs.jpg',quality=96)
print(metrics)
def add(z,name,data):z.writestr(ZipInfo(name),data,compress_type=ZIP_DEFLATED)
with ZipFile('PearlR2-proof.zip','w') as z:
 for f in sorted(p.iterdir()):add(z,f.name,f.read_bytes())
 add(z,'metrics.json',json.dumps(metrics,indent=2).encode())
 add(z,'native-levels.txt',Path('pearl-heights').read_bytes())
 if Path('R1/night-reveal-1.png').exists():add(z,'rejected/strong-deck-mask.png',Path('R1/night-reveal-1.png').read_bytes())
with ZipFile('PearlR2-overlay.zip','w') as z:
 for n in ['pearl-review.html','staged-dist/pearl-review.js']:add(z,n,(r/n).read_bytes())
 q=(r/'tools/verify_act34_v52_peace_warm.py').read_text().split("q='")[1].split("'")[0]
 add(z,'pearl-readme.txt',('Restore V52 private runtime and its prior assets first. Serve localhost via HTTP. Preserve V52 notices and usage limits. See tools/palace-p1/pearl/README.md.\nhttp://127.0.0.1:8000/pearl-review.html?'+q+"\nIn console run window.pearlPower.value=1; pudongReview.drawPose(...pudongReview.stations.reveal.slice(0,3),82.6,14,'night',33,4.2)\nSet value to 0 and redraw for original.\n").encode())
 add(z,'pearl-three-license.txt',(r/'node_modules/three/LICENSE').read_bytes())
