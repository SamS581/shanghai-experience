"""Generate owner-private review sheet and exact visual archive from evaluated PNGs."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import zipfile,hashlib,json
r=Path('private-review/f08/actual');o=Path('private-review-package');o.mkdir(exist_ok=True)
report=json.loads((r/'report.json').read_text())
names=['covered-pass-blank','covered-pass-traffic','open-near-blank','open-near-traffic','open-translated-2s']
assert all((r/(n+'.png')).exists() for n in names)
thumbs=[Image.open(r/(n+'.png')).convert('RGB') for n in names]
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W=1400; H=1510
out=Image.new('RGB',(W,H),(21,30,39));d=ImageDraw.Draw(out)
f=ImageFont.truetype(font,24);fb=ImageFont.truetype(bold,32);small=ImageFont.truetype(font,20)
d.text((20,16),'F08 • representative inland traffic',font=fb,fill='white')
d.text((20,59),'Actual native 1.65 m eye-height WebGL proof • identical camera before/after',font=small,fill='#b5c9d3')
labels=['Same view, cargo omitted','64 m covered cargo, 15.8 s','Same view, cargo omitted','47 m aggregate cargo, 31.7 s','Same gaze, +2 s, +0.85 m ring walking shift']
for i,img in enumerate(thumbs):
 x=(i%2)*700;y=101+(i//2)*460;img.thumbnail((690,414));out.paste(img,(x+5,y+32));d.text((x+12,y+4),labels[i],font=f,fill='white')
d.text((720,1130),'Scoped motion and placement proof',font=f,fill='#b8d5e0')
d.text((720,1170),'Not historic AIS / exact cargo-vessel ID',font=small,fill='#b5c9d3')
d.text((720,1204),'City disabled; actual mirror water enabled',font=small,fill='#b5c9d3')
d.text((720,1238),'Authored 82 s crossing / 3.5–3.7 m/s cargo',font=small,fill='#b5c9d3')
d.text((20,1480),'F05 original rider ferry, world geometry and navigable deck unchanged. Source-supported representative scale; not a final photorealistic scene.',font=small,fill='#b5c9d3')
jpg=o/'F08-actual-matched-traffic.jpg';out.save(jpg,quality=91,subsampling=0,optimize=True)
paths=[*r.glob('*.png'),r/'report.json',Path('private-review/f08/F08-authored-traffic-plan.png'),Path('private-review/f08/native-audit.json'),Path('private-review/f08/native-tests.txt')]
z=o/'F08-actual-traffic-proof.zip'
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as zz:
 for p in paths:
  info=zipfile.ZipInfo(str(p),(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;zz.writestr(info,p.read_bytes())
for p in [jpg,z]:print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
