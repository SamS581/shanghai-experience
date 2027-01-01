"""Extract only black lettering/wayfinding motif from CC0 daylight sign photograph.
The photo is planar-rectified, then converted to a glyph-only mask, so
native granite and lighting remain real material and not stretched photo.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
H='e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb'
assert hashlib.sha256(a.source.read_bytes()).hexdigest()==H
img=Image.open(a.source).convert('RGB')
# Corners manually observed on the native x4750,y2600 crop; columns are
# top-left, top-right, bottom-right, bottom-left in the actual 3D face.
quads=[[[224,134],[474,122],[475,284],[225,282]],[[474,122],[591,140],[594,291],[475,284]]]
W,Ht=512,256;atlas=np.ones((Ht,W*2,3),dtype='uint8')*255
for ix,q in enumerate(quads):
 src=np.asarray(q,dtype=np.float32)+[4750,2600]
 dst=np.asarray([[0,0],[W-1,0],[W-1,Ht-1],[0,Ht-1]],dtype=np.float32)
 A=[];B=[]
 for (x,y),(u,v) in zip(dst,src):
    A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
 coeff=np.linalg.solve(A,B)
 uv=np.asarray(img.transform((W,Ht),Image.Transform.PERSPECTIVE,coeff,Image.Resampling.BICUBIC))
 gray=uv@np.array([.299,.587,.114])
 background=gaussian_filter(gray,16)
 strength=np.clip((background-gray-11)/30,0,1)
 # Restrict to sign area (no photographed edges, granite joints, sky or bg).
 Y,X=np.mgrid[:Ht,:W];allow=(X>W*.025)&(X<W*.985)&(Y>Ht*.045)&(Y<Ht*.975)
 strength*=allow
 glyph=np.round(255-strength*231).astype('uint8')
 atlas[:,ix*W:(ix+1)*W]=glyph[:,:,None]
a.out.parent.mkdir(parents=True,exist_ok=True);Image.fromarray(atlas).save(a.out,optimize=True)
print(json.dumps({'sha256':hashlib.sha256(a.out.read_bytes()).hexdigest(),'bytes':a.out.stat().st_size,'sourceQuads':quads,'cropOrigin':[4750,2600]}))
