"""Seam-free mineral material from interior texels of previously-cleared Poly Haven
granite_tile_04 CC0 maps. No site photo samples. No generated seams baked into material.
Deterministic toroidal overlap quilting preserves original micrograin, removes tile grid.
"""
from pathlib import Path
import math,json,hashlib,sys
import numpy as np
from PIL import Image
src=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
names=['granite_tile_04_color.webp','granite_tile_04_normal.webp','granite_tile_04_roughness.webp']
imgs=[np.asarray(Image.open(src/n).convert('RGB')).astype(np.float32)/255 for n in names]
assert all(a.shape==(512,512,3) for a in imgs)
# Interior regions chosen from the inspected source 4×4 pattern. Keep 12+ px away
# from grout, and sample small mineral patches of 64×64 at deterministic offsets.
N=512;P=64;step=32;rng=np.random.default_rng(20270101)
window=np.sin(np.linspace(.015,math.pi-.015,P))**2;wt=window[:,None]*window[None,:]
weight=np.zeros((N,N),np.float64);acc=[np.zeros((N,N,3),np.float64) for _ in imgs]
for y in range(0,N,step):
 for x in range(0,N,step):
  xbase=int(rng.choice([62,164,267,369]));ybase=int(rng.choice([12,114,217,320,422]))
  xx=xbase+int(rng.integers(0,7));yy=ybase+int(rng.integers(0,5));sy=(np.arange(P)+y)%N;sx=(np.arange(P)+x)%N
  assert xx+P<=512 and yy+P<=512
  weight[np.ix_(sy,sx)]+=wt
  for i,im in enumerate(imgs):
   acc[i][np.ix_(sy,sx)]+=im[yy:yy+P,xx:xx+P]*wt[...,None]
a,n,r=(z/weight[...,None] for z in acc)
# Existing material is dark ground tile. Independent warm rough-gray facade target
# albedo swatch (not measured reflectance); preserve source local scalar mineral variation.
lin=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
lum=lin@np.array([.2126,.7152,.0722]);relative=lum/np.median(lum)
target=np.array([.407,.355,.282]) # linear target ≈171/161/145 sRGB
linear=np.clip(relative[...,None]*target,0,1)
a=np.where(linear<=.0031308,12.92*linear,1.055*linear**(1/2.4)-.055)
n=n*2-1;n/=np.maximum(np.linalg.norm(n,axis=2,keepdims=True),1e-8);n=n*.5+.5
r=np.clip(r*.75+.18,.25,.98)
outs=['hr2-granite-color.png','hr2-granite-normal.png','hr2-granite-roughness.png']
for path,img in zip(outs,[a,n,r]):Image.fromarray(np.uint8(np.clip(img*255+.5,0,255))).save(out/path,optimize=True)
report={'source':'https://polyhaven.com/a/granite_tile_04','license':'CC0 source; seam-free microtexture transform; target facade albedo authored, not survey','sourceSha256':{f:hashlib.sha256((src/f).read_bytes()).hexdigest() for f in names},'outputSha256':{f:hashlib.sha256((out/f).read_bytes()).hexdigest() for f in outs},'dimension':[N,N],'targetLinearRGB':target.tolist(),'physicalRepeatM':[1.6,1.6]}
(out/'hr2-granite-manifest.json').write_text(json.dumps(report,indent=2)+'\n')
