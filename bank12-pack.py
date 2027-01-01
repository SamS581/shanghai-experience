"""Private overlay and proof archives, each with an independently checkable member list."""
from pathlib import Path
import hashlib,json,zipfile,sys
root=Path(sys.argv[1])
out=Path('private')
def pack(source,files,name):
 records=[]
 with zipfile.ZipFile(out/(name+'.zip'),'w',zipfile.ZIP_DEFLATED) as z:
  for p in files:
   data=(source/p).read_bytes()
   z.writestr(zipfile.ZipInfo(p),data,compress_type=zipfile.ZIP_DEFLATED)
   records.append(dict(restore=p,bytes=len(data),sha256=hashlib.sha256(data).hexdigest()))
  z.writestr(zipfile.ZipInfo(name+'-members.json'),json.dumps(records,indent=2))
 with zipfile.ZipFile(out/(name+'.zip')) as z:
  for row in records:
   data=z.read(row['restore'])
   assert hashlib.sha256(data).hexdigest()==row['sha256'] and len(data)==row['bytes']
 return records
overlay=pack(root,['bank12-v19.html','dist/bank12-v19.js']+['bank12-stone/'+n+'.webp' for n in ('stone','normal','rough')],'Bund12-lit-V19-overlay')
if '--proofs' in sys.argv:
 proof=pack(out,['bank12/joined-'+str(i)+'-'+str(m)+'.jpg' for i in range(2) for m in (0,1)]+
   ['wash12/joined-'+str(i)+'-1.jpg' for i in range(2)]+
   ['bank12/joined.json','wash12/joined.json'],'Bund12-joined-proofs')
 for i in range(2):
  raw=json.loads((out/'bank12/joined.json').read_text())
  lit=json.loads((out/'wash12/joined.json').read_text())
  assert raw['0'][i]['camera']==raw['1'][i]['camera']==lit['1'][i]['camera']
 (out/'bank12-files.json').write_text(json.dumps(dict(overlay=overlay,proof=proof),indent=2))
