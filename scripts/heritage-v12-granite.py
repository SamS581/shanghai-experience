"""Re-encode the exact CC0 high-resolution material maps; no source atlas pixels."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
pins={'diff':'697337cdfe1302253da449acb2984db1','nor_gl':'b2d432f809dc9a4351c46fa1c09dbdd5','rough':'457394c89bd773036a5ba15f15e2b761'}
rec=[]
for k,md5 in pins.items():
 src=a.source/(k+'.jpg');b=src.read_bytes();assert hashlib.md5(b).hexdigest()==md5,k
 im=Image.open(src).convert('RGB');assert im.size==(2048,2048)
 if k=='diff':
    # Correct the original warm-grey granite to the source median neutral stone.
    # Preserve real inter-slab seams, grain, edge wear, and contrast. No lighting
    # or photograph-derived pixels sampled from the city atlas.
    raw=np.array(im,dtype='f4')/255
    l=raw@[.2126,.7152,.0722];target=np.clip(l/np.median(l)*.53,0,1)
    rgb=np.stack([target*1.012,target,target*.988],-1);im=Image.fromarray(np.uint8(rgb*255+.5))
 out=a.out/('bund-granite-'+k+'.webp');im.save(out,quality=88 if k=='diff' else 91,method=4)
 rec.append(dict(file=out.name,bytes=out.stat().st_size,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),sourceSHA256=hashlib.sha256(b).hexdigest(),providerMD5=md5))
(a.out/'granite-asset-manifest.json').write_text(json.dumps({'source':'Poly Haven granite_tile_04, CC0, native 2K JPEG maps. https://polyhaven.com/a/granite_tile_04','files':rec,'limits':'diffuse colour neutralized, normal and roughness only re-encoded; exact real-world stone grain/material finish unverified.'},indent=2))
print(rec)
