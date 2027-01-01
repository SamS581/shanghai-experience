#!/usr/bin/env python3
"""Compare actual matched review images; never substitutes for visual inspection."""
import argparse, hashlib, json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser()
ap.add_argument('baseline',type=Path);ap.add_argument('candidate',type=Path);ap.add_argument('--out',type=Path,required=True)
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
x=np.asarray(Image.open(a.baseline).convert('RGB'),dtype=np.int16);y=np.asarray(Image.open(a.candidate).convert('RGB'),dtype=np.int16)
if x.shape!=y.shape:raise ValueError(f'Mismatched viewports: {x.shape} vs {y.shape}')
d=np.abs(x-y);maxpix=d.max(axis=2)
r={'baselineSha256':hashlib.sha256(a.baseline.read_bytes()).hexdigest(),'candidateSha256':hashlib.sha256(a.candidate.read_bytes()).hexdigest(),'size':list(x.shape[:2]),'byteIdentical':a.baseline.read_bytes()==a.candidate.read_bytes(),'pixelIdentical':bool(np.all(d==0)),'rgbMAE':float(d.mean()),'maxChannelDifference':int(d.max()),'pixelsAnyDifference':int(np.count_nonzero(maxpix)),'pixelFractionDeltaGT2':float(np.mean(maxpix>2)),'pixelFractionDeltaGT8':float(np.mean(maxpix>8)),'limitations':'Images must be same actual camera, lighting, time, resolution, and scene scope. JPEG equality is evidence of matching encoded output, not independently captured raw framebuffer equality. Inspect differences and never use score alone for photorealism.'}
(a.out/'comparison.json').write_text(json.dumps(r,indent=2)+'\n')
h,w=x.shape[:2];o=Image.new('RGB',(w*3,h+28),'#151515');draw=ImageDraw.Draw(o)
for i,(im,label) in enumerate([(x,'Actual baseline'),(y,'Actual candidate'),(np.clip(d*12,0,255),'Amplified absolute difference ×12')]):
 o.paste(Image.fromarray(im.astype(np.uint8)),(i*w,28));draw.text((i*w+12,8),label,fill='white')
o.save(a.out/'comparison.jpg',quality=95);print(json.dumps(r))
