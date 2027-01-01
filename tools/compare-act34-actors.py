"""Measure registered, equal-time full-scene actor texture changes."""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('original',type=Path)
ap.add_argument('compact',type=Path)
a=ap.parse_args()
def load(path):
 r=json.loads((path/'report.json').read_text())
 assert not r['errors'] and not r['failed'] and not r['external']
 assert len(r['actors'])==48 and all(len(x)==4 for x in r['actors'])
 assert r['maxFootError']<.025
 assert len(r['frames'])==6
 return r
r,c=map(load,[a.original,a.compact])
assert r['actors']==c['actors']
assert r['actorsTotalBytes']>c['actorsTotalBytes']
out={'originalBytes':r['actorsTotalBytes'],'compactBytes':c['actorsTotalBytes'],'maxFootErrorM':c['maxFootError'],'frames':[]}
def image(path,label):
 return np.asarray(Image.open(path/(label+'.png')).convert('RGB'),dtype=np.int16)
for before,after in zip(r['frames'],c['frames'],strict=True):
 tag=before['stage']
 assert tag==after['stage'] and before['view']==after['view']
 x,y=image(a.original,tag),image(a.compact,tag)
 d=abs(x-y).max(2)
 row=dict(stage=tag,changedPixels=int((d>0).sum()),peak=int(d.max()),meanAbsChannel=float(abs(x-y).mean()),above8=int((d>8).sum()))
 if tag in ('first','exact'):assert row['changedPixels']==0
 if tag=='pedestrians':
  mask=(x!=image(a.original,'exact')).any(2)|(y!=image(a.compact,'exact')).any(2)
  assert mask.sum()>0
  row['affectedPixels']=int(mask.sum())
  row['actorAndReflectionMAE']=float(abs(x-y)[mask].mean())
 out['frames'].append(row)
print(json.dumps(out,indent=2))
