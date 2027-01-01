"""CC0 source #2: distinct observed IFC upper west-facing facade charts.
Conservative interior quads avoid the adjacent buildings, roof and most
occlusion. These are local approximate unwraps, not measured camera solutions.
Never sample whole photographs as environment backgrounds.
"""
import argparse,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=='8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51'
im=Image.open(a.source).convert('RGB');s=im.width/1200
# Panel 0 source left/northern IFC, panel 1 source right/southern IFC.
# Coordinates at 1200 px, clockwise top-left, bottom-left, bottom-right, top-right.
quads=[(722,354,721,428,766,435,764,362),(792,352,794,439,840,438,835,346)]
W,H,pad=512,1024,8
atlas=Image.new('RGB',(2*W,H))
for i,xy in enumerate(quads):
 src=np.asarray(xy).reshape(4,2)*s;dst=[[0,0],[0,H-2*pad-1],[W-2*pad-1,H-2*pad-1],[W-2*pad-1,0]]
 A=[];B=[]
 for (x,y),(u,v) in zip(dst,src):
  A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
 co=np.linalg.solve(A,B);p=im.transform((W-2*pad,H-2*pad),Image.Transform.PERSPECTIVE,co,Image.Resampling.BICUBIC)
 atlas.paste(Image.fromarray(np.pad(np.array(p),((pad,pad),(pad,pad),(0,0)),mode='edge')),(i*W,0))
a.output.parent.mkdir(exist_ok=True,parents=True);atlas.save(a.output,quality=95,subsampling=0)
