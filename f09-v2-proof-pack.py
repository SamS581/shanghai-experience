from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,zipfile,hashlib,numpy as np
r=Path('private-review/f09/v2-actual');o=Path('private-review-package')
report=json.loads((r/'report.json').read_text())
names=['aft','aft-translated','cargo','far'];old={'aft':'aft-f09','aft-translated':'aft-translated-2s','cargo':'cargo-f09','far':'far-f09'}
metrics={}
for n in names:
 a=np.array(Image.open(r/(n+'-v1.png')).convert('RGB')).astype('int16');b=np.array(Image.open(r/(n+'-v2.png')).convert('RGB')).astype('int16');d=np.max(np.abs(a-b),axis=2);v1=np.array(Image.open(Path('private-review/f09/actual')/(old[n]+'.png')).convert('RGB'))
 metrics[n]={'changedPixels':int(np.count_nonzero(d)),'changedOver8':int((d>8).sum()),'pctOver8':float((d>8).mean()*100),'maxChannelDelta':int(d.max()),'cameraExact':report['views'][n+'-v1']['world']==report['views'][n+'-v2']['world'],'rerenderExactToPreviousV1':bool(np.array_equal(a,v1))}
(r/'actual-diff-metrics.json').write_text(json.dumps(metrics,indent=2))
assert all(x['rerenderExactToPreviousV1'] and x['cameraExact'] for x in metrics.values())
assert metrics['cargo']['changedPixels']==metrics['far']['changedPixels']==0
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
W=1140;H=1710;im=Image.new('RGB',(W,H),(21,30,39));d=ImageDraw.Draw(im);b=ImageFont.truetype(bold,28);f=ImageFont.truetype(font,20);s=ImageFont.truetype(font,17)
d.text((12,12),'F09 v2 • intertwined near-stern aeration',font=b,fill='white')
d.text((12,48),'Actual 1.65 m native eye-height comparisons • exact V1 rerender • local water only',font=s,fill='#b5c9d3')
labs=['Aft: V1 subdued gray foam','Aft: V2 broken streams, 26.18% changed','Aft translated +2s: V1','Aft translated +2s: V2, 25.05% changed','Cargo: V1','Cargo: V2 pixel-identical','Unrelated river: V1','Unrelated river: V2 pixel-identical']
for row,n in enumerate(names):
 for col,variant in enumerate([1,2]):
  i=row*2+col;x=col*570;y=85+row*396;d.text((x+5,y),labs[i],font=f,fill='white');image=Image.open(r/(n+f'-v{variant}.png')).convert('RGB');im.paste(image,(x+5,y+29))
d.text((12,1678),'City/shadows disabled. Actual mirror water; still synthetic ambient river. No fluid-solved or final photorealism claim.',font=s,fill='#b5c9d3')
j=o/'F09-v2-actual-comparison.jpg';im.save(j,quality=92,optimize=True,subsampling=0)
z=o/'F09-v2-actual-proof.zip'
paths=[*r.glob('*.png'),r/'report.json',r/'actual-diff-metrics.json',Path('private-review/f09/v2-native/tests.txt'),Path('private-review/f09/native-audit.json')]
with zipfile.ZipFile(z,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as zz:
 for p in paths:
  info=zipfile.ZipInfo(str(p),(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;zz.writestr(info,p.read_bytes())
for p in [j,z]:print(p.name,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
