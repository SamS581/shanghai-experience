#!/usr/bin/env python3
"""Decode only the exact existing private V61 material scans at distance-appropriate mip scales.
No network or invented images. Call python tools/decode-inland-lod-textures.py from repo root.
"""
from PIL import Image
from pathlib import Path
import hashlib,json,numpy as np
out=Path('source-textures');out.mkdir(exist_ok=True)
sources={
 'stone':{'paths':{'color':'bank12-stone/stone.webp','normal':'bank12-stone/normal.webp','rough':'bank12-stone/rough.webp'},'size':(16,16)},
 'pale':{'paths':{'color':'palace-brick-v1-assets/palace-brick-color.webp','normal':'palace-brick-v1-assets/palace-brick-normal.webp','rough':'palace-brick-v1-assets/palace-brick-roughness.webp'},'size':(8,16)},
 'red':{'paths':{'color':'private-assets/heritage-v7/texture/red_brick_color.webp','normal':'private-assets/heritage-v7/texture/red_brick_normal.webp','rough':'private-assets/heritage-v7/texture/red_brick_roughness.webp'},'size':(8,16)}
}
meta={}
for key,row in sources.items():
 meta[key]={}; w,h=row['size']
 for channel,name in row['paths'].items():
  p=Path(name);raw=p.read_bytes();data=np.asarray(Image.open(p).convert('RGB')).astype(np.float32)/255.
  if channel=='color':data=np.where(data<=.04045,data/12.92,((data+.055)/1.055)**2.4)
  # Linear averaging before reducing albedo; roughness and normal maps are data.
  dst=np.stack([np.asarray(Image.fromarray(data[:,:,i],mode='F').resize((w,h),resample=Image.Resampling.BOX)) for i in range(3)],axis=-1).astype('<f4')
  fn=f'{key}-{channel}.f32';dst[::-1].copy().tofile(out/fn)
  meta[key][channel]={'source':name,'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'sampleWidth':w,'sampleHeight':h,'filename':fn,'sampleSha256':hashlib.sha256((out/fn).read_bytes()).hexdigest()}
(out/'textures.json').write_text(json.dumps(meta,indent=2))
print(json.dumps(meta,indent=2))
