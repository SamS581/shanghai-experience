"""Compare only exact joined 1.65m camera pairs; private outputs, no fidelity metric claim."""
from pathlib import Path
import argparse,json,hashlib,zipfile,numpy as np
from PIL import Image,ImageDraw,ImageFont
p=argparse.ArgumentParser();p.add_argument('--baseline',type=Path,required=True);p.add_argument('--candidate',type=Path,required=True);p.add_argument('--geometry-only',type=Path,required=True);p.add_argument('--rejected-spot',type=Path,required=True);p.add_argument('--out',type=Path,default=Path('private'));a=p.parse_args();a.out.mkdir(exist_ok=True,parents=True)
keys=['heritage-dusk-35','centralWest-dusk-35','centralWestShift-dusk-35'];dirs={'baseline':a.baseline,'geometry-only':a.geometry_only,'rejected-spot':a.rejected_spot,'chosen-area':a.candidate};aud={v:json.loads((d/'v6-audit.json').read_text()) for v,d in dirs.items()};metrics={}
for v,dt in aud.items():
 assert not dt['errors'] and not dt['failedRequests'] and not dt['externalRequests'],v
 assert dt['audit']['nativeGroundProbes']==963 and dt['audit']['crossingNativeProbes']==183
for k in keys:
 first=aud['baseline']['views'][k];metrics[k]={}
 for v,dt in aud.items():
  x=dt['views'][k]
  for field in ['camera','worldEN','eyeHeight']:assert np.allclose(first[field],x[field],rtol=0,atol=1e-6),(v,k,field)
  for field in first['vesselPose']:assert abs(x['vesselPose'][field]-first['vesselPose'][field])<1e-6
  u=np.array(Image.open(dirs['baseline']/('v6-'+k+'.png')).convert('RGB')).astype('int16');w=np.array(Image.open(dirs[v]/('v6-'+k+'.png')).convert('RGB')).astype('int16');diff=np.abs(u-w);metrics[k][v]={'RGB8MAE':float(diff.mean()),'pixelsMaxChannelDeltaAbove8Percent':float((diff.max(2)>8).mean()*100),'triangles':x['triangles'],'drawCalls':x['calls'],'worldEN':x['worldEN'],'eyeHeight':x['eyeHeight']}
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
except:f=title=None
c=Image.new('RGB',(1400,3*490+44),(19,24,28));d=ImageDraw.Draw(c);d.text((12,10),'ACT 3 | V6 vs V7 source-aligned western frontage (actual matched WebGL)',font=title,fill=(245,245,245))
for i,k in enumerate(keys):
 for j,(v,description) in enumerate([('baseline','V6 prior selected diagnostic'),('chosen-area','V7 candidate + optional broad wash')]):
  im=Image.open(dirs[v]/('v6-'+k+'.png')).convert('RGB');im.thumbnail((700,455));cx=j*700;cy=44+i*490;d.text((cx+8,cy+4),f'{description} | {k}',font=f,fill=(235,235,235));c.paste(im,(cx,cy+26))
proof=a.out/'act3-heritage-v7-proof-grid.jpg';c.save(proof,quality=94,subsampling=0)
# Preserve both earlier intermediate geometry-only and rejected spot trials without
# implying exact final structural-backing comparisons against those older variants.
meta=a.out/'act3-heritage-v7-render-audit.json';meta.write_text(json.dumps({'matchedCases':keys,'metrics':metrics,'sourceFidelityWarning':'Measures alteration only, not source-photo error. Geometry-only and spot are earlier variants; spot was rejected visually. Chosen-area is independent optional final V7 diagnostic.','audits':aud},indent=2))
zf=a.out/'act3-heritage-v7-proofs.zip'
with zipfile.ZipFile(zf,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for v,d in dirs.items():
  for k in keys:z.write(d/('v6-'+k+'.png'),v+'/'+k+'.png')
  z.write(d/'v6-audit.json',v+'/audit.json')
 z.write(meta,meta.name);z.write(proof,proof.name)
print(json.dumps(metrics,indent=2));
for f in [proof,meta,zf]:print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
