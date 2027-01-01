from pathlib import Path
import json, numpy as np, zipfile, hashlib
from PIL import Image,ImageDraw,ImageFont
p=Path('private-review/act34-heritage-v6-proof');q=Path('private-review/act34-heritage-v6-final');o=Path('private-review')
a=json.loads((p/'baseline-audit.json').read_text());b=json.loads((q/'v6-audit.json').read_text());assert len(a['views'])==len(b['views'])==8
assert not b['errors'] and not b['failedRequests'] and not b['externalRequests']
keys=list(a['views']);assert keys==list(b['views'])
metrics={}
for k in keys:
 x,y=[d['views'][k] for d in (a,b)]
 for fld in ['camera','worldEN','eyeHeight']:assert np.allclose(x[fld],y[fld],atol=1e-6,rtol=0),(k,fld,x[fld],y[fld])
 for fld in x['vesselPose']:assert abs(x['vesselPose'][fld]-y['vesselPose'][fld])<1e-6
 im,jm=[np.asarray(Image.open(d/f'{v}-{k}.png').convert('RGB')).astype('int16') for d,v in [(p,'baseline'),(q,'v6')]];delta=np.abs(im-jm)
 metrics[k]={'absRGB8Mean':float(delta.mean()),'pixelsMaxChannelDeltaAbove8Percent':float((delta.max(axis=2)>8).mean()*100),'camera':x['camera'],'worldEN':x['worldEN'],'eyeHeight':x['eyeHeight']}
for ix,group in enumerate([keys[:4],keys[4:]]):
 c=Image.new('RGB',(1400,len(group)*490+44),(19,24,28)); d=ImageDraw.Draw(c)
 try: font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
 except:font=title=None
 d.text((12,12),'ACT 3–4 | Frozen V2 vs source-aligned V6 (actual matched WebGL, 1.65 m)',font=title,fill=(245,245,245))
 for i,k in enumerate(group):
  for j,(folder,variant,label) in enumerate([(p,'baseline','Original frozen V2'),(q,'v6','V6 source-aligned west')]):
   im=Image.open(folder/f'{variant}-{k}.png').convert('RGB');im.thumbnail((700,455));cx=j*700;cy=44+i*490;d.text((cx+8,cy+4),f'{label} | {k}',font=font,fill=(235,235,235));c.paste(im,(cx,cy+26))
 c.save(o/f'Act34-Heritage-V6-Matched-{ix+1}.jpg',quality=93,subsampling=0)
result={'matchedCameraCount':len(keys),'warning':'Frame differences are visual change measures, not reference fidelity. Source-backed but not lifelike; no final selection.', 'beforeAfter':metrics,'offlineExtracted':json.loads((o/'runtime-check/offline-audit/report.json').read_text()),'candidateAudit':b['audit']}
(o/'Act34-Heritage-V6-Matched-Audit.json').write_text(json.dumps(result,indent=2))
with zipfile.ZipFile(o/'Act34-Heritage-V6-Matched-Proofs.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for d,v in [(p,'baseline'),(q,'v6')]:
  for k in keys:z.write(d/f'{v}-{k}.png',f'{v}/{k}.png')
  z.write(d/f'{v}-audit.json',f'{v}/audit.json')
 for f in [o/'Act34-Heritage-V6-Matched-Audit.json',o/'Act34-Heritage-V6-Matched-1.jpg',o/'Act34-Heritage-V6-Matched-2.jpg']:z.write(f,f.name)
print(json.dumps(metrics,indent=1));
for f in sorted(o.glob('Act34-Heritage-V6-Matched-*')):print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
