"""CC0 native 2K granite stone interior crop. No photo facade stretching.
All three registered maps share the identical surface crop, made gently periodic.
"""
import json,hashlib
import numpy as np
from pathlib import Path
from PIL import Image
p=Path('private/v6-sources');out=Path('private/texture');api=json.loads((p/'granite_tile_04-api.json').read_text())
records=[]
for k in ['Diffuse','nor_gl','Rough']:
 q=api[k]['2k']['jpg'];f=p/('stone-'+k+'.jpg');b=f.read_bytes();assert hashlib.md5(b).hexdigest()==q['md5']
 records.append(dict(name=f.name,url=q['url'],sha256=hashlib.sha256(b).hexdigest(),md5=q['md5'],license='CC0'))
 # one clean tile's native stone interior; no mortar seams. Original 2K map
 # registered PBR channels, crop coordinates from the diffuse texture.
 im=Image.open(f).convert('RGB');assert im.size==(2048,2048)
 a=np.array(im.crop((634,439,981,785)),np.float32)
 if k=='Diffuse':
  lum=a@np.array([.2126,.7152,.0722]);m=np.median(lum)
  a=np.clip(np.stack([lum*.995,lum*.98,lum*.96],axis=-1)*(155/m),0,255)
 # Periodic seam pair blend in 12 native pixels; no interpolated artificial grain.
 n=12
 for i in range(n):
  t=(n-i)/n;z=(a[:,i]+a[:,-i-1])*.5;a[:,i]=a[:,i]*(1-t)+z*t;a[:,-i-1]=a[:,-i-1]*(1-t)+z*t
 for i in range(n):
  t=(n-i)/n;z=(a[i]+a[-i-1])*.5;a[i]=a[i]*(1-t)+z*t;a[-i-1]=a[-i-1]*(1-t)+z*t
 Image.fromarray(a.clip(0,255).astype('uint8'),'RGB').save(out/('street-seat-'+k+'.webp'),quality=94)
(p/'material-provenance.json').write_text(json.dumps(records,indent=2))
