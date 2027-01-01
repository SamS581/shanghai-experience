from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter
import json,zipfile,hashlib,numpy as np
r=Path('private-review/f10/v2-actual');o=Path('private-review-package');report=json.loads((r/'report.json').read_text())
names=['source2','deck-dusk','deck-translated'];metrics={}
source=np.array(Image.open('private-reference/source2-1200.jpg').convert('RGB').resize((640,400),Image.Resampling.LANCZOS))
def stats(a):
 y=a.astype(float)@np.array([.2126,.7152,.0722]); hp=y-gaussian_filter(y,1.8)
 return {'lumaMedian':float(np.median(y)),'highpassRMS':float(np.sqrt(np.mean(hp**2))),'corrX1':float(np.corrcoef(hp[:,:-1].ravel(),hp[:,1:].ravel())[0,1]),'corrY1':float(np.corrcoef(hp[:-1].ravel(),hp[1:].ravel())[0,1]),'rmsDx':float(np.sqrt(np.mean(np.diff(y,axis=1)**2))),'rmsDy':float(np.sqrt(np.mean(np.diff(y,axis=0)**2)))}
for n in names:
 a=np.array(Image.open(r/(n+'-prior.png')).convert('RGB'));b=np.array(Image.open(r/(n+'-v2.png')).convert('RGB'));v1=np.array(Image.open(Path('private-review/f10/actual')/(n+'-f10.png')).convert('RGB'));old=np.array(Image.open(Path('private-review/f10/actual')/(n+'-prior.png')).convert('RGB'));d=np.max(np.abs(a.astype('int16')-b.astype('int16')),axis=2)
 metrics[n]={'changedPixels':int(np.count_nonzero(d)),'changedOver8':int((d>8).sum()),'pctOver8':float((d>8).mean()*100),'cameraExact':report['views'][n+'-prior']['camera']==report['views'][n+'-v2']['camera'],'priorRerenderPixelIdentical':bool(np.array_equal(a,old)),'regions':{}}
 if n=='source2':
  for lab,(x0,y0,x1,y1) in {'entire water':(5,370,635,399),'red column':(170,368,201,399),'dark/white reflection':(345,370,412,399),'source cyan column':(230,370,327,399)}.items():
   sel=(slice(y0,y1),slice(x0,x1));metrics[n]['regions'][lab]={'conditionalSourcePhoto':stats(source[sel]),'prior':stats(a[sel]),'v1':stats(v1[sel]),'v2':stats(b[sel]),'box':[x0,y0,x1,y1]}
 if n=='deck-dusk':
  sel=(slice(290,360),slice(10,160));metrics[n]['regions']['near water']={'prior':stats(a[sel]),'v1':stats(v1[sel]),'v2':stats(b[sel]),'box':[10,290,160,360]}
(r/'actual-diff-metrics.json').write_text(json.dumps(metrics,indent=2))
assert all(x['cameraExact'] and x['priorRerenderPixelIdentical'] for x in metrics.values())
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
im=Image.new('RGB',(1280,1900),(21,30,39));d=ImageDraw.Draw(im);b=ImageFont.truetype(bold,28);f=ImageFont.truetype(font,19);s=ImageFont.truetype(font,17)
d.text((12,12),'F10 V2 • hybrid spectral water — dusk-only quality candidate',font=b,fill='white')
d.text((12,48),'Actual matched east-only; conditional source2 and native 1.65m F04 deck; prior rerender byte-identical',font=s,fill='#b5c9d3')
labs=['Source2 prior — stronger night energy','Source2 V2 — improved over V1, night unselected','Native dusk prior — broader coarse waves','Native dusk V2 — finer irregular chops','Translated deck prior','Translated deck V2 — more detailed near-surface wavelets']
for row,n in enumerate(names):
 for col,variant in enumerate(['prior','v2']):
  i=row*2+col;x=col*640;y=85+row*435;d.text((x+5,y),labs[i],font=f,fill='white');im.paste(Image.open(r/(n+'-'+variant+'.png')).convert('RGB'),(x,y+28))
d.text((5,1395),'Actual source2 photograph (CC0 DvTor8303, 2026) — conditional pose only',font=f,fill='white');im.paste(Image.fromarray(source),(0,1425))
d.text((655,1425),'Water texture: near dusk V2 vs prior',font=b,fill='#b8d5e0')
for i,line in enumerate(['High-pass RMS 5.91 → 9.70','Lag correlation X/Y .84/.47 → .85/.15','Source2 night water median 57.94 → 51.65','Source2 actual 88.67; cyan energy missing','Night not selected; dusk experimental only','Original mirror and world unchanged']):
 d.text((655,1472+i*38),line,font=s,fill='#b5c9d3')
d.text((12,1870),'No borrowed water pixels in runtime. Source camera/scene lighting not independently matched, and full lifelike realism remains unmet.',font=s,fill='#b5c9d3')
j=o/'F10-v2-actual-comparison.jpg';im.save(j,quality=92,optimize=True,subsampling=0)
z=o/'F10-v2-actual-proof.zip'
paths=[*r.glob('*.png'),r/'report.json',r/'actual-diff-metrics.json',Path('private-reference/f10-source-water-crops.jpg'),Path('reference/f10-photo-water-statistics.json'),Path('private-review/f10/v2-native/tests.txt')]
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as zz:
 for p in paths:
  info=zipfile.ZipInfo(str(p),(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;zz.writestr(info,p.read_bytes())
for p in [j,z]:print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
