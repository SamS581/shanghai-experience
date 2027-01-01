"""Private analysis only. No source pixels are shipped in compiled model."""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--evidence',type=Path,default=Path('reference/nanjing-hotel-approach-hn1.json'));a=p.parse_args()
q=json.loads(a.evidence.read_text())['palace'];u=np.array(q['homographySourcePx'],float);w,h=q['rectifiedPlanePx'];v=np.array([[0,0],[w,0],[w,h],[0,h]],float)
M=[];b=[]
for (x,y),(X,Y) in zip(v,u):M.extend([[x,y,1,0,0,0,-x*X,-y*X],[0,0,0,x,y,1,-x*Y,-y*Y]]);b.extend([X,Y])
H=np.linalg.solve(M,b);im=Image.open(a.source);assert list(im.size)==q['sourceImagePx'];out=im.transform((w+50,h+150),Image.Transform.PERSPECTIVE,H,Image.Resampling.BICUBIC)
d=ImageDraw.Draw(out)
for x in q['approxBayCentersPx']:d.line((x,0,x,h),fill=(160,255,255),width=1)
d.line((q['mainPortalCenterPx'],0,q['mainPortalCenterPx'],h+150),fill=(255,120,0),width=2)
out.save(a.output)
