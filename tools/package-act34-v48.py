"""Private loopback build. Run after build-act34-v48.mjs. Never add output to Git."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import hashlib,json,sys
out=Path(sys.argv[1])
files={}
def add(name,expected=None):
 p=Path(name)
 assert not p.is_absolute() and '..' not in p.parts and p.resolve().is_relative_to(Path.cwd())
 data=p.read_bytes()
 digest=hashlib.sha256(data).hexdigest()
 if expected:assert digest==expected,name
 files[name]={'bytes':len(data),'sha256':digest}
 return data
for name in ['tools/serve-act34-v48.mjs','tools/act34-static-http-v1.mjs','v48-private/levels.json','act34-roam-v48.html']:
 add(name)
for item in json.loads(add('v48-private/manifest.json'))['assets']:
 add(item['path'],item['decodedSHA256'])
 for rep in item['representations'].values():add('v48-private/encoded/'+rep['file'],rep['sha256'])
prefix='Shanghai-V50/' if 'act34-roam-v50.html' in files else 'Shanghai-V48/'
with ZipFile(out,'x') as z:
 def write(name,data):
  info=ZipInfo(prefix+name,(2027,1,1,0,0,0))
  z.writestr(info,data,compress_type=ZIP_DEFLATED,compresslevel=6)
 for name in sorted(files):write(name,add(name,files[name]['sha256']))
 write('files.json',json.dumps(files,indent=2,sort_keys=True))
 write('START.txt',"""Shanghai · Dusk to Neon | Act 3–4 technical preview
Use Node 24. From this extracted directory run

node tools/serve-act34-v48.mjs

Open the printed local URL on a WebGL2 desktop. Click the view, then use WASD and mouse.
G toggles guidance, B shows the route, Escape stops. F controls ferry departure.
This is a heavy development scene. Private assets are for local review only.
""".encode())
with ZipFile(out) as z:
 assert z.testzip() is None
 for name,meta in files.items():assert hashlib.sha256(z.read(prefix+name)).hexdigest()==meta['sha256']
print(len(files),out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
