"""Pack exact CC0 original leaf scans into a small registered atlas of four
isolated individual leaves. Native leaf pixels, no authored synthetic photos.
Upper/lower crown and seasonal variations are generated in mesh vertex colors.
"""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np,hashlib,json,argparse
from scipy.ndimage import distance_transform_edt
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
provider=json.load(open(a.source/'polyhaven-tree.json'))['blend']['1k']['blend']['include']
raw={};pins=[]
for k in ['diff','alpha','nor_gl','rough']:
 f=a.source/f'leaf-{k}.png';b=f.read_bytes();m=provider[f'textures/tree_small_02_leaves_{k}_1k.png'];assert hashlib.md5(b).hexdigest()==m['md5']
 im=Image.open(f)
 if k=='rough':
  a16=np.asarray(im);assert a16.dtype==np.uint16;raw[k]=Image.fromarray(np.uint8(a16.astype('f4')/65535*255+.5)).convert('RGB')
 else:raw[k]=im.convert('L' if k=='alpha' else 'RGB')
 assert raw[k].size==(1024,1024)
 pins.append(dict(file=f.name,bytes=len(b),sha256=hashlib.sha256(b).hexdigest(),providerMD5=m['md5'],url=m['url']))
# Explicit native leaf outlines, ignoring surrounding UV islands/stems.
polys=[
 [(249,306),(259,295),(285,291),(306,295),(332,306),(345,320),(351,336),(346,349),(330,359),(311,362),(287,358),(266,346),(253,329)],
 [(579,472),(586,457),(605,446),(629,443),(651,442),(676,450),(691,463),(698,478),(693,490),(674,509),(650,519),(626,520),(603,511),(584,494)],
 [(737,530),(748,512),(774,501),(803,500),(830,506),(846,514),(850,536),(840,552),(818,564),(793,570),(768,568),(746,559),(734,543)],
 [(237,86),(241,76),(259,67),(281,66),(306,71),(329,83),(345,98),(337,105),(316,110),(291,110),(268,105),(247,99)]
]
outputs={k:Image.new('RGB',(512,512),(80,105,58) if k=='diff' else ((128,128,255) if k=='nor_gl' else (170,170,170))) for k in ['diff','nor_gl','rough']}
for i,poly in enumerate(polys):
 x0=min(x for x,y in poly)-3;y0=min(y for x,y in poly)-3;x1=max(x for x,y in poly)+4;y1=max(y for x,y in poly)+4
 box=(x0,y0,x1,y1)
 m=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(m).polygon([(x-x0,y-y0) for x,y in poly],fill=255)
 m=Image.fromarray(np.minimum(np.asarray(m.filter(ImageFilter.GaussianBlur(.35))),np.asarray(raw['alpha'].crop(box))))
 rgb=np.asarray(raw['diff'].crop(box),dtype='f4')
 # Native atlas includes white stem/UV islands even within a coarse mask.
 # Keep only verified opaque green lamina pixels before nearest-color fill.
 R,G,B=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
 valid=(np.asarray(m)>240)&(rgb.max(axis=2)<175)&(G>R*1.04)&(G>B*1.18)&(G>60)
 assert valid.sum()>200
 iy,ix=distance_transform_edt(~valid,return_distances=False,return_indices=True)
 for k,o in outputs.items():
  a0=np.asarray(raw[k].crop(box));t=Image.fromarray(a0[iy,ix]).resize((256,256),Image.Resampling.BICUBIC)
  o.paste(t,(i%2*256,i//2*256))
rec=[]
for k,im in outputs.items():
 f=a.out/f'leaf-v13b-{k}.webp';im.save(f,quality=94,method=4);rec.append(dict(file=f.name,bytes=f.stat().st_size,sha256=hashlib.sha256(f.read_bytes()).hexdigest()))
(a.out/'leaf-v13b-manifest.json').write_text(json.dumps({'source':'Poly Haven Tree Small 02, CC0, native leaf scan. https://polyhaven.com/a/tree_small_02','limits':'Source individual broadleaf analogue; no species identification. Opaque geometry-shaped leaf blades. Fill every non-source texel from closest valid native leaf within its own registered patch, no white/blue UV island or alpha coverage. Decode original 16-bit roughness correctly. Geometry unchanged. No projected city imagery.', 'original':pins,'maps':rec},indent=2))
print(rec)
