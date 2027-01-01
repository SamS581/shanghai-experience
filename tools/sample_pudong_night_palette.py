"""Representative color samples of observed lights; not physical HDR radiance.
Source file (2) is predeclared training, the other reserved photo is never read.
"""
import argparse,json
from pathlib import Path
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);a=ap.parse_args();im=Image.open(a.source).convert('RGB');im=im.resize((1200,round(im.height*1200/im.width)),Image.Resampling.BICUBIC);A=np.asarray(im).astype(float)/255
boxes=[('pearl_red',(350,277,405,430),'r'),('pearl_sphere',(360,230,420,272),'r'),('swfc_blue',(858,302,910,351),'b'),('shanghai_blue',(965,178,1015,367),'b'),('warm_towers',(461,409,537,517),'warm'),('sky',(100,0,1100,65),'all'),('water',(0,655,1200,749),'all')]
report={}
for name,(x1,y1,x2,y2),typ in boxes:
 p=A[y1:y2,x1:x2].reshape(-1,3);r,g,b=p.T
 if typ=='r':p=p[(r>g*1.5)&(r>b*1.4)&(r>.45)]
 if typ=='b':p=p[(b>r*1.4)&(b>.38)]
 if typ=='warm':p=p[(r>b*1.3)&(g>b*1.15)&(r>.45)]
 report[name]={'bounds1200':[x1,y1,x2,y2],'sampleCount':len(p),'medianSRGB':np.round(np.median(p,axis=0)*255).astype(int).tolist(),'p90SRGB':np.round(np.percentile(p,90,axis=0)*255).astype(int).tolist()}
print(json.dumps(report,indent=2))
