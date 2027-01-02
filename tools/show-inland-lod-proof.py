#!/usr/bin/env python3
from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
q=json.load(open('proof/inland-lod-view-audit.json')); W,H=q['resolution'];margin=20;label=38;rows=3;out=Image.new('RGB',(W*2+margin*3,rows*(H+label)+100),(20,21,24));d=ImageDraw.Draw(out)
d.text((margin,12),'V61 INLAND / matched native CPU projection vs source-derived distant alternative',fill='white');d.text((margin,35),'Albedo only, perspective-correct. No lighting, full city, postprocessing or browser verification claim.',fill=(220,220,220));y=70
for i in range(3):
 r=next(r for r in q['results']if r['station']==i and r['commonAlbedoMAE'] is not None)
 d.text((margin,y),f'Native all 12 / {i+1} of 3 actual route eye stations',fill='white');d.text((W+margin*2,y),f'Selected {r["farBuildings"]} far / silhouette IoU {r["iou"]:.4f}, common albedo MAE {r["commonAlbedoMAE"]:.2f}/255',fill='white');
 for j,k in enumerate(['native','lod']):
  a=np.fromfile(f'proof/eye-{i}-{k}.rgb',dtype=np.uint8).reshape(H,W,3)[::-1].copy();out.paste(Image.fromarray(a),(margin+(W+margin)*j,y+label))
 y+=H+label
out.save('proof/inland-lod-eye-material-proof.jpg',quality=92,optimize=True)
