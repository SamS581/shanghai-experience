"""CC0 Poly Haven botanical material extraction. API source MD5 verified before conversion.
The source leaves are a broadleaf analogue, not an exact plane-tree species scan.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageEnhance
import numpy as np,hashlib,json,random
p=Path('private/v4-sources');out=Path('private/texture');r=random.Random(437)
A=json.loads((p/'tree_small_02-api.json').read_text());B=json.loads((p/'bark_platanus-api.json').read_text())
records=[]
def verify(n,q):
 f=p/n;assert hashlib.md5(f.read_bytes()).hexdigest()==q['md5']
 records.append(dict(name=n,url=q['url'],sha256=hashlib.sha256(f.read_bytes()).hexdigest(),md5=q['md5'],license='CC0'));return f
for k in ['Diffuse','nor_gl','Rough']:
 f=verify('bark-'+k+'.jpg',B[k]['1k']['jpg']);Image.open(f).convert('RGB').save(out/('street-bark-'+k+'.webp'),quality=92)
f=verify('tree_small_02_leaves_diff_1k.png',A['blend']['1k']['blend']['include']['textures/tree_small_02_leaves_diff_1k.png']);mask=verify('tree_small_02_leaves_alpha_1k.png',A['blend']['1k']['blend']['include']['textures/tree_small_02_leaves_alpha_1k.png'])
rgb=Image.open(f).convert('RGB');alpha=Image.open(mask).convert('L')
# traced clean single leaf areas, excluding UV islands/stems outside these ellipses
# (the actual leaf photo supplies texture, not invented photographic foliage).
patches=[]
for box in [(272,426,401,511),(268,550,408,636),(582,300,696,375),(735,499,848,570)]:
 a=alpha.crop(box);c=rgb.crop(box);w,h=c.size
 # measured opaque source plus gentle elliptical trim to reject neighboring UV island
 m=Image.new('L',(w,h));ImageDraw.Draw(m).ellipse((2,2,w-3,h-3),fill=255)
 a=Image.fromarray(np.minimum(np.asarray(a),np.asarray(m)));c.putalpha(a);patches.append(c)
for i in range(3):
 canvas=Image.new('RGBA',(512,512));d=ImageDraw.Draw(canvas);d.line([(255,505),(265,270),(220,75)],fill=(94,99,53,255),width=8)
 for k in range(20):
  y=46+k*21;side=(-1 if k%2 else 1);x=255+side*r.randint(50,108)
  d.line([(255,y+20),(x,y)],fill=(88,85,42,255),width=3)
  im=patches[k%len(patches)].resize((r.randint(98,145),r.randint(57,92))).rotate(r.randint(-50,50)+side*19,expand=True,resample=Image.Resampling.BICUBIC)
  im=ImageEnhance.Color(im).enhance(.72+i*.16);canvas.alpha_composite(im,(x-im.width//2,y-im.height//2))
 canvas.save(out/f'street-twig-{i}.webp',quality=94)
(p/'material-provenance.json').write_text(json.dumps(records,indent=2))
