from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,zipfile,hashlib,numpy as np
r=Path('private-review/f10/actual');o=Path('private-review-package');report=json.loads((r/'report.json').read_text())
names=['source2','deck-dusk','deck-translated'];metrics={}
for n in names:
 a=np.array(Image.open(r/(n+'-prior.png')).convert('RGB')).astype('int16');b=np.array(Image.open(r/(n+'-f10.png')).convert('RGB')).astype('int16');d=np.max(np.abs(a-b),axis=2)
 metrics[n]={'changedPixels':int(np.count_nonzero(d)),'changedOver8':int((d>8).sum()),'pctOver8':float((d>8).mean()*100),'cameraExact':report['views'][n+'-prior']['camera']==report['views'][n+'-f10']['camera']}
(r/'actual-diff-metrics.json').write_text(json.dumps(metrics,indent=2))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
im=Image.new('RGB',(1280,1450),(21,30,39));d=ImageDraw.Draw(im);b=ImageFont.truetype(bold,28);f=ImageFont.truetype(font,19);s=ImageFont.truetype(font,17)
d.text((12,12),'F10 V1 • spectral water candidate — rejected as-is',font=b,fill='white')
d.text((12,48),'Actual matched east-only views; source2 conditional camera and native 1.65m F04 deck',font=s,fill='#b5c9d3')
labs=['Source2 prior directional/chop','Source2 F10: dark mirror blotches','Native dusk prior','Native dusk F10: finer wavelets, too coherent mirrors','Translated deck prior','Translated deck F10: finer, overly distinct silhouettes']
for row,n in enumerate(names):
 for col,variant in enumerate(['prior','f10']):
  i=row*2+col;x=col*640;y=85+row*435;d.text((x+5,y),labs[i],font=f,fill='white');im.paste(Image.open(r/(n+'-'+variant+'.png')).convert('RGB'),(x,y+28))
d.text((12,1419),'Original real mirror/city; no borrowed water image. V1 finer but physically unconvincing reflection structure, not selected.',font=s,fill='#b5c9d3')
j=o/'F10-v1-actual-comparison.jpg';im.save(j,quality=92,optimize=True,subsampling=0)
z=o/'F10-v1-actual-proof.zip'
paths=[*r.glob('*.png'),r/'report.json',r/'actual-diff-metrics.json',Path('private-reference/f10-source-water-crops.jpg'),Path('reference/f10-photo-water-statistics.json')]
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as zz:
 for p in paths:
  info=zipfile.ZipInfo(str(p),(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;zz.writestr(info,p.read_bytes())
for p in [j,z]:print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
