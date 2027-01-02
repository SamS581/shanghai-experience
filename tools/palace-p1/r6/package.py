"""From private/ with native, R7, restored R5 proofs and v89."""
from pathlib import Path
from PIL import Image
import json,numpy as np,hashlib
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
p=Path('R7')
raw=json.loads((p/'cost.json').read_text())
assert not raw['glError'] and raw['shots'][0]['report']==raw['shots'][1]['report']
audit=json.loads((p/'audit.json').read_text())
assert not audit['errors'] and len(audit['frames'])==4
stats={}
for i,label in enumerate(('R5','R7')):
 a=[r['ms'] for r in raw['records'] if r['state']==i]
 assert len(a)==8
 stats[label]=np.percentile(a,[25,50,75]).tolist()
assert stats['R7'][1]<stats['R5'][1]
sheet=Image.new('RGB',(1920,2400))
for row,key in enumerate(['night-reveal','night-south','dusk-reveal','day-south']):
 left,right=[p/f'{key}-{j}.png' for j in (0,1)]
 assert left.read_bytes()==(Path('R5')/f'{key}-1.png').read_bytes()
 if row==0:assert left.read_bytes()==(p/f'{key}-2.png').read_bytes()
 if row==3:assert left.read_bytes()==right.read_bytes()
 pair=[Image.open(f).convert('RGB') for f in (left,right)]
 for j,im in enumerate(pair):sheet.paste(im,(960*j,600*row))
 a,b=[np.array(im,dtype=float)[360:] for im in pair]
 mae=float(np.mean(np.abs(a-b)))
 assert mae<4
 stats[key]=dict(lower240MAE=mae,p95=float(np.percentile(np.abs(a-b),95)),eye=audit['frames'][key]['h'])
sheet.save('RiverR7-pairs.jpg',quality=96)
def add(z,n,b):z.writestr(ZipInfo(n),b,compress_type=ZIP_DEFLATED)
def query(r,n):return (r/'tools'/n).read_text().split("q='")[1].split("'")[0]
def overlay(name,r,stem,q):
 with ZipFile(name+'.zip','w') as z:
  for n in [stem+'.html','staged-dist/'+stem+'.js']:add(z,n,(r/n).read_bytes())
  add(z,stem+'-readme.txt',('Private review in an already restored matching root. Keep existing notices. See tools/palace-p1/r6/README.md. Serve over localhost.\nhttp://127.0.0.1:8000/'+stem+'.html?'+q+'\n').encode())
  add(z,stem+'-license.txt',(r/'node_modules/three/LICENSE').read_bytes())
r=Path('native')
overlay('RiverR7-preview',r,'filtered-review',query(r,'verify_act34_v52_peace_warm.py'))
r=Path('v89')
for pin in ['bfed2b26','58cd9bd3']:
 overlay('RiverR7-V89-'+pin,r,'v89-r7-'+pin,query(r,'verify_act34_v89_ferry_cabin.py')+'&riverR7=review')
print(stats)
with ZipFile('RiverR7-proof.zip','w') as z:
 for d in ['R7','V89test']:
  for f in sorted(Path(d).glob('*')):
   if f.suffix in ['.json','.png']:add(z,d+'/'+f.name,f.read_bytes())
 add(z,'metrics.json',json.dumps(stats,indent=2).encode())
 if Path('R6/night-reveal-1.png').exists():add(z,'rejected/15-tap.png',Path('R6/night-reveal-1.png').read_bytes())
