"""Exploratory same-fitting-source sign polygon RGB comparison, not a heldout test."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--baseline',type=Path,required=True);p.add_argument('--candidate',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
size=(1500,668);poly=[(911,501),(957,499),(978,502),(979,530),(957,529),(911,528)]
mask=Image.new('1',size);ImageDraw.Draw(mask).polygon(poly,fill=1);m=np.asarray(mask)
A=np.asarray(Image.open(a.source).convert('RGB').resize(size)).astype(float);result={'sourceRole':'same conditional fit source, NOT an independent accuracy figure','polygon':poly,'pixels':int(m.sum())}
for n,path in [('baseline',a.baseline),('candidate',a.candidate)]:
 im=Image.open(path).convert('RGB');assert im.size==size
 B=np.asarray(im).astype(float);result[n]={'MAE':float(np.mean(np.abs(A[m]-B[m]))/255),'meanSourceRGB8':float(A[m].mean()),'meanRenderRGB8':float(B[m].mean())}
result['relativeMAEReduction']=1-result['candidate']['MAE']/result['baseline']['MAE'];a.out.write_text(json.dumps(result,indent=2)+'\n');print(result)
