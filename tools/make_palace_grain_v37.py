"""Source-conditioned seam-free brick *grain*, not a source landmark image.
Native CC0 Poly Haven red_brick color/normal/roughness maps are exact inputs.
Source metric UV scale 1.6m x1.6m in existing scene. Crop entirely in red clay face.
"""
from pathlib import Path
from PIL import Image
import numpy as np,json,hashlib
src=Path('private-assets/heritage-v7/texture');out=Path('palace-v37-assets');out.mkdir(exist_ok=True)
box=(320,64,416,90);manifest={'source':'existing Poly Haven CC0 red_brick material maps, red_brick_color.webp / normal / roughness','sourceMetricExtentM':[1.6,1.6],'cropXYWH':[320,64,96,26], 'visualGrainPeriodM':[192/1024*1.6,52/1024*1.6], 'sources':{},'files':{}}
def write(q,b):
 Image.fromarray(b).save(q,lossless=True)
 manifest['files'][str(q)]={'bytes':q.stat().st_size,'sha256':hashlib.sha256(q.read_bytes()).hexdigest()}
for slot in ['color','normal','roughness']:
 p=src/f'red_brick_{slot}.webp';manifest['sources'][str(p)]=hashlib.sha256(p.read_bytes()).hexdigest()
 a=np.array(Image.open(p).convert('RGB').crop(box));x=a[:,::-1].copy();y=a[::-1].copy();xy=a[::-1,::-1].copy()
 if slot=='normal':
  x[:,:,0]=255-x[:,:,0];xy[:,:,0]=255-xy[:,:,0];y[:,:,1]=255-y[:,:,1];xy[:,:,1]=255-xy[:,:,1]
 b=np.concatenate([np.concatenate([a,x],1),np.concatenate([y,xy],1)],0)
 if slot=='normal':
  H,W=b.shape[:2]
  for i in range(W):
   d=min(i,W-1-i,abs(i-W//2+1),abs(i-W//2));w=min(1.,d/3.)
   b[:,i,0]=np.rint(128+(b[:,i,0].astype(float)-128)*w).astype(np.uint8)
  for i in range(H):
   d=min(i,H-1-i,abs(i-H//2+1),abs(i-H//2));w=min(1.,d/3.)
   b[i,:,1]=np.rint(128+(b[i,:,1].astype(float)-128)*w).astype(np.uint8)
 if slot=='color':
  # source clay grain color, preserve 3-channel spatial variation. Modest
  # authored brightness offsets for red fired/molded clay vs pale ceramic facing.
  write(out/'clay.webp',np.uint8(np.clip(b.astype(float)*1.13,0,255)))
  lum=b.astype(float)@np.array([.2126,.7152,.0722]);neutral=np.clip(218+(lum-np.median(lum))*.53,0,255)
  write(out/'cream.webp',np.uint8(np.repeat(neutral[:,:,None],3,2)))
 else:write(out/(slot+'.webp'),b)
Path('reference/palace-v37-grain-pins.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(manifest)
