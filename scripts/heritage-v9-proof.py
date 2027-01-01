"""Private matched full-frame V8→V9 visual proof; metrics measure changes, not fidelity."""
from pathlib import Path
import argparse,json,hashlib,zipfile,numpy as np
from PIL import Image,ImageDraw,ImageFont
p=argparse.ArgumentParser();p.add_argument('--baseline',type=Path,required=True);p.add_argument('--first',type=Path,required=True);p.add_argument('--final',type=Path,required=True);p.add_argument('--offline',type=Path,default=None);p.add_argument('--out',type=Path,default=Path('private'));a=p.parse_args();a.out.mkdir(exist_ok=True,parents=True)
keys=['heritage','centralWest','centralWestShift'];sets={'rootV8':(a.baseline,'frontage7'),'firstV9':(a.first,'frontage9'),'finalV9':(a.final,'frontage9')};reports={key:json.loads((d/'report.json').read_text())[variant] for key,(d,variant) in sets.items()}
for key,r in reports.items():assert not r['errors'] and not r['failed'] and not r['external'],key
compare={}
for k in keys:
 baseline=reports['rootV8']['views'][k];compare[k]={}
 for key,r in reports.items():
  x=r['views'][k];assert np.allclose(x['worldEN'],baseline['worldEN'],atol=1e-6,rtol=0);assert np.allclose(x['camera'],baseline['camera'],atol=1e-6,rtol=0);assert abs(x['eyeHeight']-1.65)<1e-8
  assert all(abs(q-baseline['vesselPose'][n])<1e-6 for n,q in x['vesselPose'].items())
  ims=[]
  for z in ['rootV8',key]:
   d,v=sets[z];ims.append(np.array(Image.open(d/f'{v}-{k}.png').convert('RGB')).astype('int16'))
  e=np.abs(ims[0]-ims[1]);compare[k][key]={'RGB8MAE':float(e.mean()),'pixelsMaxChannelDeltaAbove8Percent':float((e.max(2)>8).mean()*100),'camera':x['camera'],'worldEN':x['worldEN'],'eyeHeight':x['eyeHeight'],'triangles':x['triangles'],'drawCalls':x['calls']}
try:f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);title=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
except:f=title=None
c=Image.new('RGB',(1400,3*490+44),(19,24,28));d=ImageDraw.Draw(c);d.text((12,10),'ACT 3 | V8 vs V9 source-aligned western street (actual matched WebGL)',font=title,fill=(245,245,245))
for i,k in enumerate(keys):
 for j,(v,description) in enumerate([('rootV8','Exact root V8'),('finalV9','V9 context/material/traffic candidate')]):
  folder,variant=sets[v];im=Image.open(folder/f'{variant}-{k}.png').convert('RGB');im.thumbnail((700,455));cx=j*700;cy=44+i*490;d.text((cx+8,cy+4),f'{description} | {k}',font=f,fill=(235,235,235));c.paste(im,(cx,cy+26))
proof=a.out/'act3-heritage-v9-proof-grid.jpg';c.save(proof,quality=94,subsampling=0)
# Actual motion test: identical station/heading and only time progression of
# the vehicle renderer added. Generic dynamic sky/water may also advance,
# hence report visible lower-road ROI change and separate deterministic unit test.
frames=[a.final/'frontage9-centralWest.png',a.final/'frontage9-centralWest-traffic3s.png'];motion=np.abs(np.asarray(Image.open(frames[0]).convert('RGB')).astype('int16')-np.asarray(Image.open(frames[1]).convert('RGB')).astype('int16'));r=motion[400:480,0:1000]
mc=Image.new('RGB',(1400,530),(19,24,28));d=ImageDraw.Draw(mc);d.text((12,10),'ACT 3 lower-road traffic | identical eye position, 0s vs 3s actual renderer',font=title,fill=(245,245,245))
for i,frame in enumerate(frames):
 im=Image.open(frame).convert('RGB');im.thumbnail((700,455));d.text((i*700+8,44),f'Elapsed {i*3} seconds',font=f,fill='white');mc.paste(im,(i*700,66))
mproof=a.out/'act3-heritage-v9-motion-grid.jpg';mc.save(mproof,quality=94,subsampling=0)
meta=a.out/'act3-heritage-v9-render-audit.json';offline=json.loads(a.offline.read_text()) if a.offline and a.offline.exists() else None
meta.write_text(json.dumps({'matchedCases':keys,'metrics':compare,'motionRoi':{'xyxy':[0,400,1000,480],'pixelsAbove8':int((r.max(2)>8).sum()),'totalPixels':int(r.shape[0]*r.shape[1]),'warning':'Not isolated traffic-only photometric metric; actual vehicle instance movement separately verified. Same eye station.'},'sourceFidelityWarning':'Measures alteration only, not source-photo error. First V9 is rejected intermediate dark stone/occluded foyer/overbright fixture. Final V9 is candidate only, not final lifelike selection.','reports':reports,'extractedOffline':offline},indent=2))
zf=a.out/'act3-heritage-v9-proofs.zip'
with zipfile.ZipFile(zf,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for key,(folder,variant) in sets.items():
  for k in keys:z.write(folder/f'{variant}-{k}.png',key+'/'+k+'.png')
  z.write(folder/'report.json',key+'/report.json')
  m=folder/'frontage9-centralWest-traffic3s.png'
  if m.exists():z.write(m,key+'/centralWest-traffic3s.png')
 for f in [meta,proof,mproof]:z.write(f,f.name)
print(json.dumps(compare,indent=2));print('motion',int((r.max(2)>8).sum()),'/',int(r.shape[0]*r.shape[1]));
for f in [proof,mproof,meta,zf]:print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
