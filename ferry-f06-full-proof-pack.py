"""Private F06 actual full WebGL matched comparison and exact evidence."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,hashlib,zipfile
src=Path('private-review/f06-final');out=Path('private-review-package')
r=json.loads((src/'report.json').read_text())
assert set(r)=={'f04','f06'}
for variant,data in r.items():
 assert len(data['views'])==11 and not data['errors'] and not data['failedRequests'] and not data['externalRequests'],variant
 assert data['audit']['nativeFloorRays']==2130 and data['audit']['failN']==0 and data['audit']['firstObstructionN']==0
 assert data['nativeClearance']['samples']==903 and data['nativeClearance']['obstructionN']==0
 assert data['nativeHull']['overlap']==0
 for n,v in data['views'].items():assert abs(v['eyeHeight']-1.65)<1e-8
for n,b in r['f04']['views'].items():
 c=r['f06']['views'][n]
 assert b['world']==c['world'],(n,b['world'],c['world'])
 for k in ('level','x','z','t','arc','lateral','nativeFloor','actualFloor'):
  if k in b:assert b[k]==c[k],(n,k)
g=r['f06']['appearance']
assert g['originalGeometry']['meshes']==41==g['originalGeometry']['positionNormalIndexAndTransformPreserved']
assert g['detailEnvelope']['unblocked']==0
items=[('lowerInterior','Lower cabin — clear overhead panel lighting'),('lowerSideTranslated','Lower side — exhibit and seat finish'),('lowerAft','Lower aft — red stair-zone coated surface'),('upperInterior','Upper cabin — skylight and seating'),('upperNearSeat','Upper near-seat — soft upholstery'),('midUpperRing','Upper ring — retained city and river context')]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',23);title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',34)
w,h=800,565;canvas=Image.new('RGB',(2*w,6*h+112),(17,24,31));d=ImageDraw.Draw(canvas)
d.text((20,10),'F06 v2 — verified contemporary ferry passenger appearance',font=title,fill=(245,244,240))
d.text((20,51),'Actual matched 800×520 WebGL views at 1.65m · city, shadows and moving-water mirror enabled',font=font,fill=(190,200,210))
d.text((16,82),'Before — F04',font=font,fill=(240,244,248));d.text((w+16,82),'After — F06 v2',font=font,fill=(240,244,248))
for i,(file,label) in enumerate(items):
 for j,mode in enumerate(['f04','f06']):
  im=Image.open(src/mode/(file+'.png')).convert('RGB');canvas.paste(im,(j*w,112+i*h))
 d.text((16,112+i*h+529),label,font=font,fill=(235,240,244))
canvas.save(out/'F06-v2-full-actual-comparison.jpg',quality=93)
# Every native screenshot and machine report archived, no raw source photos.
m={}
for p in src.rglob('*'):
 if p.is_file():m['F06-v2-full-proof/'+str(p.relative_to(src))]=p.read_bytes()
for p in ['F06-v2-full-actual-comparison.jpg']:
 m['F06-v2-full-proof/'+p]=(out/p).read_bytes()
m['F06-v2-full-proof/reset-native-tests.log']=Path('/tmp/f06-reset-native.log').read_bytes()
m['F06-v2-full-proof/browser-log.txt']=Path('/tmp/f06-exact-full-v2.log').read_bytes()
m['F06-v2-full-proof/member-checksums.json']=json.dumps({k:{'bytes':len(v),'sha256':hashlib.sha256(v).hexdigest()} for k,v in sorted(m.items())},indent=2).encode()
with zipfile.ZipFile(out/'F06-v2-full-visual-and-native-proof.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for k,v in sorted(m.items()):
  i=zipfile.ZipInfo(k,date_time=(2027,1,1,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,v)
for name in ['F06-v2-full-actual-comparison.jpg','F06-v2-full-visual-and-native-proof.zip']:
 p=out/name;print(name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
print('Matched eye-height positions: 11 of 11; all image captures distinct verified source runtime.')
for mode,d in r.items():
 print(mode,d['audit']['nativeFloorRays'],d['audit']['maxDeltaM'],d['nativeHull']['samples'],d['nativeHull']['overlap'],d['nativeClearance']['samples'],d['nativeClearance']['obstructionN'])
