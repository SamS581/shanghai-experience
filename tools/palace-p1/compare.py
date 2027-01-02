from pathlib import Path
from PIL import Image
import numpy as np,json,sys,subprocess,hashlib
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
a,b=map(Path,sys.argv[1:3])
p=Path('private')
def read(d):
 r=json.loads((d/'audit.json').read_text())
 assert not r['errors'] and not r['walk']['blockedMoves'] and r['walk']['distanceM']>82
 assert not r['native']['nanjing']['fail'] and not r['native']['connector']['failed'] and not r['native']['terminal']['failed']
 return r
A,B=map(read,[a,b]);assert A['walk']==B['walk'] and A['scopedWest']==B['scopedWest']
def views(r):return {v['name']:v['view'] for v in r['views']}
x,y=map(views,[A,B])
result={'westOnly':A['scopedWest'],'frames':[]}
images=[]
for name in x:
 assert x[name]['camera']==y[name]['camera']
 assert abs(y[name]['eyeHeight']-1.65)<.002
 files=[folder/(name+'.png') for folder in (a,b)]
 images+=files
 u,v=[np.asarray(Image.open(f).convert('RGB'),dtype=np.int16) for f in files]
 delta=np.abs(u-v).max(axis=2)
 rows,cols=np.where(delta>8)
 assert len(rows)>50
 result['frames'].append(dict(name=name,changed=int(len(rows)),bounds=[int(cols.min()),int(rows.min()),int(cols.max()),int(rows.max())]))
assert (b/'dusk0-restore.png').read_bytes()==(a/'dusk0.png').read_bytes()
result['restoreSHA']=hashlib.sha256((a/'dusk0.png').read_bytes()).hexdigest()
print(result)
(p/'P2diff.json').write_text(json.dumps(result,indent=2))
subprocess.run(['montage',*images,'-tile','2x5','-geometry','+2+2','-background','#14161a','-quality','96',p/'PalaceP2-pairs.jpg'],check=True)
with ZipFile(p/'PalaceP2-proof.zip','w') as z:
 for d,label in [(a,'original'),(b,'candidate')]:
  for f in sorted(d.glob('*')):z.writestr(ZipInfo(label+'/'+f.name),f.read_bytes(),compress_type=ZIP_DEFLATED)
 for f in [p/'P2diff.json',p/'P2test-final.log']:z.writestr(ZipInfo(f.name),f.read_bytes(),compress_type=ZIP_DEFLATED)
if len(sys.argv)>3:
 d=Path(sys.argv[3]);r=read(d);assert not r['scopedWest']
 v=views(r);frames=[]
 for k in ('dusk0','dusk1','day0','day1'):
  assert v[k]['camera']==v[k+'-restore']['camera'] and abs(v[k]['eyeHeight']-1.65)<.002
  pair=[d/(k+s+'.png') for s in ('-restore','')]
  u,w=[np.asarray(Image.open(f).convert('RGB'),dtype=np.int16) for f in pair]
  assert (np.abs(u-w).max(axis=2)>8).sum()>50
  frames+=pair
 subprocess.run(['montage',*frames,'-tile','2x4','-geometry','+2+2','-quality','96',p/'PalaceP2-whole.jpg'],check=True)
 with ZipFile(p/'PalaceP2-proof.zip','a') as z:
  for f in sorted(d.glob('*')):z.writestr(ZipInfo('whole/'+f.name),f.read_bytes(),compress_type=ZIP_DEFLATED)
with ZipFile(p/'PalaceP2-proof.zip','a') as z:
 z.writestr(ZipInfo('P2route.log'),(p/'P2route.log').read_bytes(),compress_type=ZIP_DEFLATED)
