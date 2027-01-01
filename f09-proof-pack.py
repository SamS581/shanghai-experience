from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,zipfile,hashlib,numpy as np
r=Path('private-review/f09/actual');o=Path('private-review-package')
report=json.loads((r/'report.json').read_text())
names=['aft-old','aft-f09','cargo-old','cargo-f09','far-old','far-f09','aft-translated-2s']
assert all((r/(n+'.png')).exists() for n in names)
metrics={}
for n in ['aft','cargo','far']:
 a=np.array(Image.open(r/(n+'-old.png')).convert('RGB')).astype('int16');b=np.array(Image.open(r/(n+'-f09.png')).convert('RGB')).astype('int16');d=np.max(np.abs(a-b),axis=2)
 metrics[n]={'changedPixels':int(np.count_nonzero(d)),'changedOver8':int((d>8).sum()),'pctOver8':float((d>8).mean()*100),'maxChannelDelta':int(d.max()),'cameraExact':report['views'][n+'-old']['world']==report['views'][n+'-f09']['world']}
(r/'actual-diff-metrics.json').write_text(json.dumps(metrics,indent=2))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W=1140;H=1685;im=Image.new('RGB',(W,H),(21,30,39));d=ImageDraw.Draw(im);b=ImageFont.truetype(bold,28);f=ImageFont.truetype(font,20);s=ImageFont.truetype(font,17)
d.text((12,12),'F09 • localized reflective wake response',font=b,fill='white')
d.text((12,48),'Actual 1.65 m native eye-height comparisons • city disabled • real mirror water',font=s,fill='#b5c9d3')
labs=['Old stern decal: bright uniform V','F09: shaded central turbulent wake','Old cargo trail','F09: local distorted reflection','Old unrelated river view','F09 unrelated river: pixel-identical','F09 same aft heading +2s / 1.15m ring shift']
for i,n in enumerate(names):
 x=(i%2)*570;y=85+i//2*396
 d.text((x+5,y),labs[i],font=f,fill='white')
 image=Image.open(r/(n+'.png')).convert('RGB');im.paste(image,(x+5,y+29))
d.text((590,1290),'Scoped material proof',font=b,fill='#b8d5e0')
for i,line in enumerate(['Aft: 57.72% pixels changed >8 RGB','Cargo: 0.43% localized pixels changed','Far unrelated water: 0 pixels changed','Native history: 2,463 actor frames','Still synthetic: foam too gray/smooth.','Not a hydrodynamic or final Shanghai proof.']):
 d.text((590,1335+i*35),line,font=s,fill='#b5c9d3')
d.text((12,1660),'No city, native shadows or final photorealism claim; original world geometry and navigation unchanged.',font=s,fill='#b5c9d3')
j=o/'F09-actual-local-wake-comparison.jpg';im.save(j,quality=92,optimize=True,subsampling=0)
z=o/'F09-actual-local-wake-proof.zip'
paths=[*r.glob('*.png'),r/'report.json',r/'actual-diff-metrics.json',Path('private-review/f09/native-tests.txt'),Path('private-review/f09/native-audit.json')]
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as zz:
 for p in paths:
  info=zipfile.ZipInfo(str(p),(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;zz.writestr(info,p.read_bytes())
for p in [j,z]:print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
