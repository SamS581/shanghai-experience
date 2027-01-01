"""Reproduce the F11 conditional source2 image crop statistic study with Pillow/numpy."""
import argparse, json, numpy as np
from PIL import Image
p=argparse.ArgumentParser()
p.add_argument("source2",help="Owner-private CC0 source2 1200x749 image")
a=p.parse_args()
im=np.array(Image.open(a.source2).convert("RGB"),dtype=float)
assert im.shape==(749,1200,3)
boxes={"upper_core":[462,539,600,562],"upper_full":[444,533,615,566],"lower":[444,574,615,590],"water":[430,660,617,745]}
for k,(x0,y0,x1,y1) in boxes.items():
 r=im[y0:y1,x0:x1,:]
 print(k,json.dumps({"crop":[x0,y0,x1,y1],"medianRgb":np.median(r,axis=(0,1)).tolist(),"allChannelsAtLeast250":float(np.mean(np.all(r>=250,axis=-1)))}))
