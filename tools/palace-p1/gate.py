"""Measure transport fidelity separately from the artistic gate."""
from pathlib import Path
import struct,json,numpy as np
from PIL import Image
p=Path('private')
def image(n):return np.array(Image.open(p/n).convert('RGB'),dtype=np.float32)
def quality(x,y):
 d=abs(x-y);rmse=np.sqrt(np.mean(d*d))
 def luma(a):
  return (a@[.2126,.7152,.0722]).reshape(100,8,125,8).transpose(0,2,1,3).reshape(-1,64)
 a,b=luma(x),luma(y)
 u,v=a.mean(1),b.mean(1)
 cov=(a*b).mean(1)-u*v
 s=(2*u*v+6.5025)*(2*cov+58.5225)/((u*u+v*v+6.5025)*(a.var(1)+b.var(1)+58.5225))
 return dict(mean_abs=float(d.mean()),p99=float(np.percentile(d,99)),psnr=float(20*np.log10(255/max(rmse,1e-8))),ssim8=float(s.mean()))
def check_uv():
 glb=(p/'geometry.glb').read_bytes()
 n=struct.unpack_from('<I',glb,12)[0];doc=json.loads(glb[20:20+n])
 def read(i):
  a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']]
  assert 'byteStride' not in v
  return np.frombuffer(glb,dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],count=a['count']*(2 if a['type']=='VEC2' else 1),offset=28+n+v.get('byteOffset',0)+a.get('byteOffset',0))
 q,=[q for m in doc['meshes'] for q in m['primitives'] if 'TEXCOORD_1' in q['attributes']]
 uv=read(q['attributes']['TEXCOORD_1']).reshape(-1,2).astype(float)
 assert uv.min()>=0 and uv.max()<=1
 coverage=np.zeros((1024,1024),np.int32)
 def cross(v,w):return v[0]*w[1]-v[1]*w[0]
 for tri in uv[read(q['indices'])].reshape(-1,3,2)*1024:
  a,b,c=tri
  e,f=b-a,c-a;area=cross(e,f)
  if abs(area)<1e-9:continue
  x,y=np.floor(tri.min(0)).astype(int);r,t=np.ceil(tri.max(0)).astype(int)
  yy,xx=np.ogrid[y:t,x:r]
  g=(xx+.5-a[0],yy+.5-a[1])
  u,v=cross(g,f)/area,cross(e,g)/area
  coverage[y:t,x:r]+=((u>1e-7)&(v>1e-7)&(u+v<.9999999))
 return dict(covered=int((coverage>0).sum()),overlaps=int((coverage>1).sum()))
report={'uv':check_uv(),'images':[]}
eyes=json.loads((p/'eyes.json').read_text())
assert len(eyes)==12
for i in range(4):
 rows=[r for r in eyes if r['i']==i]
 assert len(rows)==3 and all(abs(r['height']-1.65)<1e-5 and r['eye']==rows[0]['eye'] and r['target']==rows[0]['target'] for r in rows)
 a,b,c=[image(f'{mode}{i}.png') for mode in ['control','master','packed']]
 report['images'].append(dict(i=i,transport=quality(b,c),bake_change=quality(a,b)))
for key in ['neutral','normal','roughness','ao','bounce']:
 blob=(p/(key+'.ktx2')).read_bytes()
 levels,codec=struct.unpack_from('<II',blob,40)
 assert levels>=10 and codec==(1 if key=='neutral' else 2)
for key,suffix in [('master','png'),('palace','ktx2')]:
 report[key]=sum((p/n).stat().st_size for n in [key+'.glb','bounce.'+suffix])
print(json.dumps(report,indent=2))
(p/'quality.json').write_text(json.dumps(report,indent=2))
assert report['uv']['covered']>300000 and report['uv']['overlaps']==0
assert report['palace']<report['master']
assert all(r['transport']['psnr']>=39 and r['transport']['ssim8']>.98 for r in report['images'])
