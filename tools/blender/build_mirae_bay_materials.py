"""Generate deterministic, physically scaled non-photographic material tiles.
Reference architect close detail shows fine dot frit and brushed stainless;
pitch/size and reflectance remain inferred, no source pixel textures."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(20270417)
n=512;y,x=np.mgrid[:n,:n];u=x/n;v=y/n
# Tiled brushed variation: vertical grain, bounded very dim variations.
grain=(np.sin(2*np.pi*71*u)+.5*np.sin(2*np.pi*139*u)+.25*np.sin(2*np.pi*37*u))*1.6
grain+=np.sin(2*np.pi*3*v+2*np.pi*11*u)*.8
rgb=np.clip(np.array([171,178,184])[None,None,:]+grain[:,:,None],0,255).astype('uint8')
Image.fromarray(rgb).save(a.out/'steel-base-srgb.png')
rough=np.clip((.29+.022*np.sin(2*np.pi*71*u)+.009*np.sin(2*np.pi*19*u+2*np.pi*2*v))*255,0,255).astype('uint8')
Image.fromarray(rough,'L').convert('RGB').save(a.out/'steel-roughness-linear.png')
# 1m tile; exactly 125 circles/m, approximate 8mm pitch, 3mm radius.
# The architect close image verifies a frit dot field, not measured pitch;
# assigning to the pilot spandrel is tentative, not exact surveyed upper photo.
n=1024;y,x=np.mgrid[:n,:n];u=(x+.5)/n;v=(y+.5)/n
fx=(u*125)%1-.5;fy=(v*125)%1-.5;radius=(fx*fx+fy*fy)**.5
alpha=np.clip((.31-radius)*30+.5,0,1)*.84
base=np.array([67,89,99]);dot=np.array([126,146,153]);rgb=np.rint(base[None,None,:]*(1-alpha[:,:,None])+dot[None,None,:]*alpha[:,:,None]).astype('uint8')
Image.fromarray(rgb).save(a.out/'frit-glass-base-srgb.png')
# Non-color roughness channel, higher on ceramic frit circles.
rough=np.rint((.23+.14*alpha)*255).astype('uint8');Image.fromarray(rough,'L').convert('RGB').save(a.out/'frit-glass-roughness-linear.png')
manifest={'tileMetricM':1,'steelBase':'sRGB', 'steelRoughness':'Non-Color','fritBase':'sRGB','fritRoughness':'Non-Color','inferredFritPitchM':.008,'inferredDotDiameterM':.00496,'limitation':'Authored numeric textures only; original designer photos support material appearance/frit detail but not measured reflectance, steel finish, dot dimensions or exact high-level spandrel treatment.'}
manifest['images']={f.name:{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in sorted(a.out.glob('*.png'))};(a.out/'material-source-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
