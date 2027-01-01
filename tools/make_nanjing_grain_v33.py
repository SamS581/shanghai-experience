"""Reproducible CC0 swatch from exact pinned granite_tile_04 input.
No source landmark photography is embedded. Source extent is 2m x 2m.
256px interior crop is 0.25m wide, reflected to period 0.5m.
"""
from pathlib import Path
from PIL import Image
import numpy as np, hashlib, json
src=Path('bank12-stone'); out=Path('nanjing-v33-assets');out.mkdir(exist_ok=True)
manifest={'source':'Poly Haven granite_tile_04, CC0, Amal Kumar; https://polyhaven.com/a/granite_tile_04', 'sourceExtentM':[2,2], 'cropXYWH':[700,510,256,256], 'periodM':.5,'files':{},'inputs':{}}
for name in ('stone','normal','rough'):
 p=src/(name+'.webp'); manifest['inputs'][str(p)]=hashlib.sha256(p.read_bytes()).hexdigest()
 a=np.asarray(Image.open(p).convert('RGB').crop((700,510,956,766))).copy()
 x=a[:,::-1].copy();y=a[::-1].copy();xy=a[::-1,::-1].copy()
 if name=='normal':
  x[:,:,0]=255-x[:,:,0];xy[:,:,0]=255-xy[:,:,0];y[:,:,1]=255-y[:,:,1];xy[:,:,1]=255-xy[:,:,1]
  # Continuous mirrored derivative: blend normal toward neutral within 3 pixels of symmetry seams.
 b=np.concatenate([np.concatenate([a,x],1),np.concatenate([y,xy],1)],0)
 if name=='normal':
  for i in range(512):
   d=min(i,511-i,abs(i-255),abs(i-256));w=min(1.,d/3.)
   b[:,i,0]=np.rint(128+(b[:,i,0].astype(float)-128)*w).astype(np.uint8)
   b[i,:,1]=np.rint(128+(b[i,:,1].astype(float)-128)*w).astype(np.uint8)
 q=out/(name+'.webp');Image.fromarray(b).save(q,lossless=True)
 manifest['files'][str(q)]={'sha256':hashlib.sha256(q.read_bytes()).hexdigest(),'bytes':q.stat().st_size}
Path('reference/nanjing-paving-v33-pins.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(manifest)
