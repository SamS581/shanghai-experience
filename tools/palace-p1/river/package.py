"""From private/ alongside native, R5, and the optional rejected R3."""
from pathlib import Path
import json
from zipfile import ZipFile,ZIP_DEFLATED,ZipInfo
import numpy as np
from PIL import Image
r=Path('native')
p=Path('R5')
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
 metrics[k]['above250']=int((h<250).sum())
 metrics[k]['peakAbove250']=int(np.abs(a-b)[:250].max())
 if i<3:
  assert len(h)>1000
  # Bloom can spread lower-river light upward in the composed frame.
  # Preserve the hard upper bound on the separate bloom-free control.
  assert int((h<250).sum())<.01*len(h) and metrics[k]['peakAbove250']<=12
 else:assert not np.any(a-b)
u=Path('NoBloom')
assert not json.loads((u/'audit.json').read_text())['errors']
l,rhs=[np.asarray(Image.open(u/f'night-reveal-{j}.png').convert('RGB'),dtype=np.int16) for j in (0,1)]
assert np.array_equal(l[:250],rhs[:250]) and not np.array_equal(l[350:],rhs[350:])
metrics['withoutBloomFirst250RowsIdentical']=True
sheet.save('RiverR5-pairs.jpg',quality=96)
print(metrics)
def add(z,name,data):z.writestr(ZipInfo(name),data,compress_type=ZIP_DEFLATED)
with ZipFile('RiverR5-proof.zip','w') as z:
 for f in sorted(u.iterdir()):add(z,'control/'+f.name,f.read_bytes())
 for f in sorted(p.iterdir()):add(z,f.name,f.read_bytes())
 add(z,'metrics.json',json.dumps(metrics,indent=2).encode())
 if Path('R3/night-reveal-1.png').exists():add(z,'rejected/short-sampling.png',Path('R3/night-reveal-1.png').read_bytes())
 if Path("R4/night-reveal-1.png").exists():add(z,"rejected/point-lobe.png",Path("R4/night-reveal-1.png").read_bytes())
with ZipFile('RiverR5-overlay.zip','w') as z:
 for n in ['river-review.html','staged-dist/river-review.js']:add(z,n,(r/n).read_bytes())
 q=(r/'tools/verify_act34_v52_peace_warm.py').read_text().split("q='")[1].split("'")[0]
 add(z,'river-readme.txt',('Restore V52 private runtime and its prior assets first. Serve localhost via HTTP. Preserve V52 notices and usage limits. See tools/palace-p1/river/README.md.\nhttp://127.0.0.1:8000/river-review.html?'+q+"\nIn console run window.currentPower.value=1; pudongReview.drawPose(...pudongReview.stations.reveal.slice(0,3),89,3,'night',39,4.2)\nSet value to 0 and redraw for original.\n").encode())
 add(z,'river-three-license.txt',(r/'node_modules/three/LICENSE').read_bytes())
