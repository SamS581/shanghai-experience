"""Private source-conditioned facade emission panels, not a whole-photo projector.
Uses CC0 source (1) verified by exact original SHA. Each bounded quadrilateral
is an interior facade region; curved shells use an approximate local unwrap,
not calibrated photogrammetry. Source photos/derived atlas stay private.
"""
from pathlib import Path
from PIL import Image,ImageOps
import argparse,hashlib
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=='ce60d155982685d5f2d2afe3bb3bd4c41f0fc129debe067d15d462da98454284'
im=Image.open(a.source).convert('RGB');s=im.width/1200
# Top-left, bottom-left, bottom-right, top-right. Nominal 1200 px source.
# Avoid occlusion, roof silhouette and adjacent geometry; no invented text.
panels=[
 ('aurora',(750,141,759,514,862,514,830,110)),
 ('mirae',(671,236,672,470,740,475,739,219)),
 ('hotel_north',(398,355,385,525,456,525,465,349)),
 ('hotel_west',(469,360,465,519,510,519,507,370)),
 ('citi_north',(978,177,1025,520,1051,521,1013,145)),
 ('citi_south',(1019,143,1057,513,1191,509,1149,134)),
]
# 6 padded cells. Pillow's perspective solver (homography), rather than bilinear
# interpolation of four corners, preserves straight architectural grid lines.
import numpy as np
W,H=512,1024;pad=8
atlas=Image.new('RGB',(6*W,H))
for i,(name,xy) in enumerate(panels):
 src=np.asarray(xy,dtype=float).reshape(4,2)*s
 dst=np.array([[0,0],[0,H-2*pad-1],[W-2*pad-1,H-2*pad-1],[W-2*pad-1,0]])
 A=[];B=[]
 for (x,y),(u,v) in zip(dst,src):
  A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
 co=np.linalg.solve(np.asarray(A),B)
 p=im.transform((W-2*pad,H-2*pad),Image.Transform.PERSPECTIVE,co,Image.Resampling.BICUBIC)
 # duplicate edge pixels in the gutter, so adjacent patches do not bleed.
 p=Image.fromarray(np.pad(np.array(p),((pad,pad),(pad,pad),(0,0)),mode='edge'))
 atlas.paste(p,(i*W,0))
a.output.parent.mkdir(exist_ok=True,parents=True);atlas.save(a.output,quality=95,subsampling=0)
