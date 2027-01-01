"""Extract fine grain, suppress paving edges. Inputs are the verified private V12 CC0 derivatives."""
import json,hashlib,sys
from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np
root=Path(sys.argv[1])
src=root/'heritage-v12-assets'
out=root/'bank12-stone'
out.mkdir(exist_ok=True)
for row in json.loads((src/'granite-asset-manifest.json').read_text())['files']:
 path=src/row['file']
 assert hashlib.sha256(path.read_bytes()).hexdigest()==row['sha256']
def im(name):
 return Image.open(src/('bund-granite-'+name+'.webp')).convert('RGB')
def save(arr,name):
 Image.fromarray(np.clip(arr,0,255).astype('uint8')).save(out/(name+'.webp'),quality=94,method=5)
a=im('diff').convert('L')
p=np.array(a,dtype='f');lo=np.array(a.filter(ImageFilter.GaussianBlur(9)),dtype='f')
# Attenuate connected dark edges. Retain micro pits, colour to legacy No.12 screened swatch.
mask=np.clip((np.minimum(lo,p)-76)/42,0,1)[:,:,None]
grain=(p-lo)[:,:,None]*mask
save(np.array([181,174,163])+np.clip(grain,-23,22)*.85,'stone')
normal=np.array(im('nor_gl'),dtype='f')
neutral=np.array([128,128,255])
save(neutral+np.clip(normal-neutral,-44,44)*mask,'normal')
rough=np.array(im('rough').convert('L'),dtype='f')
save(np.clip(209+(rough-np.median(rough))*.49,138,247),'rough')
