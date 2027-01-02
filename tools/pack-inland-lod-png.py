#!/usr/bin/env python3
"""Lossless PNG encode of bottom-up software-rasterized atlas channels; pin exact bytes."""
from PIL import Image,ImageDraw
from pathlib import Path
import hashlib,json,numpy as np
assets=Path('assets');meta=json.load(open(assets/'inland-lod-meta.json'));W,H=meta['width'],meta['height']
meta['files']={}
for key in ('color','normal','orm','emissive'):
 src=assets/f'inland-lod-{key}.rgba';arr=np.fromfile(src,dtype=np.uint8).reshape(H,W,4)[::-1].copy();im=Image.fromarray(arr,'RGBA');dst=assets/f'inland-lod-{key}.png';im.save(dst,optimize=True,compress_level=9);raw=dst.read_bytes();assert np.array_equal(np.array(Image.open(dst)),arr)
 meta['files'][key]={'file':dst.name,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'encoding':'RGB sRGB, alpha linear' if key in ('color','emissive') else 'linear RGBA data'}
meta['source']['mapSnapshot']=meta['source']['mapSHA256'];(assets/'inland-lod-meta.json').write_text(json.dumps(meta,indent=2))
# Orthographic baked source facade material preview: longest face per hero,
# in source atlas pixel dimensions, not a rendered interactive scene.
img=Image.open(assets/'inland-lod-color.png');recs=[];plan=json.load(open('reference/nanjing-inland-context-v1.json'));fronts={str(x['id']):x['facade'] for x in plan['buildings']}
for hero in ['central','meilun','cian','cichang']:
 f=max((f for f in meta['faces']if f['kind']==hero and f['index'] in fronts[f['id']]),key=lambda x:x['L']);crop=img.crop((f['ox'],H-f['oy']-f['h'],f['ox']+f['w'],H-f['oy']));recs.append((hero,f,crop))
w=1100;h=150+sum(c.height+42 for _,_,c in recs);out=Image.new('RGB',(w,h),(25,25,30));d=ImageDraw.Draw(out);d.text((20,16),'V61 exact-source projected material atlas / CPU orthographic proof',fill=(244,244,240));d.text((20,40),'Actual native triangle materials, source mip scan samples; NOT a camera render.',fill=(220,220,220));y=75
for name,f,c in recs:
 d.text((20,y),f'{name} / OSM {f["id"]}, edge {f["index"]} / source projection at 6 texels/m',fill=(240,240,240));out.paste(c.convert('RGB'),(20,y+19));y+=c.height+42
out.save('proof/inland-lod-material-sheet.jpg',quality=92)
print(json.dumps({'files':meta['files'],'metadataBytes':(assets/'inland-lod-meta.json').stat().st_size,'metadataSha256':hashlib.sha256((assets/'inland-lod-meta.json').read_bytes()).hexdigest()},indent=2))
