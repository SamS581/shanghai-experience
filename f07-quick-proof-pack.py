"""Private actual lite/city-off F07 two-station comparison; not full integrated realism."""
import json,hashlib,zipfile
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
src=Path('private-review/f07-quick');out=Path('private-review-package')
r=json.loads((src/'report.json').read_text());assert set(r)=={'0','1'}
for k in r:
 assert len(r[k]['views'])==2 and not r[k]['errors'] and not r[k]['failedRequests'] and not r[k]['externalRequests']
for n in r['0']['views']:
 a,b=r['0']['views'][n],r['1']['views'][n]
 assert a['world']==b['world'] and abs(a['eyeHeight']-1.65)<1e-8 and abs(b['eyeHeight']-1.65)<1e-8
q=r['1']['passengers'];assert q['standingActors']==12 and q['originalWalkDomainIntrusions']==0 and q['nativeBodyRayObstructions']==0
assert r['1']['currentPassengerAudit']['maxFootErrorM']<.018
w,h=520,383;im=Image.new('RGB',(2*w,2*h+96),(17,24,31));d=ImageDraw.Draw(im);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19);title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',27)
d.text((16,8),'F07 — anonymous standing passengers, actual native review',font=title,fill=(245,244,240))
d.text((16,46),'Two matched 1.65m eye-height lite WebGL views (city/shadows/mirror disabled)',font=font,fill=(190,200,210))
d.text((16,72),'Before · F06 empty cabin',font=font,fill='white');d.text((w+16,72),'After · F07 native Idle poses',font=font,fill='white')
for i,name in enumerate(['lowerInterior','upperInterior']):
 for j,m in enumerate(['before','after']):im.paste(Image.open(src/m/(name+'.png')).convert('RGB'),(j*w,96+i*h))
 d.text((16,96+i*h+344),'Lower cabin' if i==0 else 'Upper cabin',font=font,fill='white')
im.save(out/'F07-two-actual-passenger-view-comparison.jpg',quality=93)
m={}
for p in src.rglob('*'):
 if p.is_file():m['F07-actual-lite-proof/'+str(p.relative_to(src))]=p.read_bytes()
m['F07-actual-lite-proof/F07-two-actual-passenger-view-comparison.jpg']=(out/'F07-two-actual-passenger-view-comparison.jpg').read_bytes()
m['F07-actual-lite-proof/browser-log.txt']=Path('/tmp/f07-quick.log').read_bytes()
m['F07-actual-lite-proof/member-checksums.json']=json.dumps({k:{'bytes':len(v),'sha256':hashlib.sha256(v).hexdigest()} for k,v in sorted(m.items())},indent=2).encode()
with zipfile.ZipFile(out/'F07-actual-lite-skeletal-proof.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for k,v in sorted(m.items()):
  i=zipfile.ZipInfo(k,date_time=(2027,1,1,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,v)
for n in ['F07-two-actual-passenger-view-comparison.jpg','F07-actual-lite-skeletal-proof.zip']:
 p=out/n;print(n,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
print('Actual passenger audit',r['1']['currentPassengerAudit'])
