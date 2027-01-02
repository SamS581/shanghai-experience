from PIL import Image
import numpy as np, pathlib, hashlib, json,sys
# Exact selected V56/NPM1 nominal module; clean source CC0 micrograin.
src=pathlib.Path(sys.argv[1]);out=pathlib.Path(sys.argv[2]); out.mkdir(exist_ok=True,parents=True)
pins=json.load(open(src.parent/'reference/nanjing-paving-v33-pins.json'))
for file,v in pins['files'].items(): assert hashlib.sha256((src.parent/file).read_bytes()).hexdigest()==v['sha256']
R=3072; period=5.4; mpp=period/R
Y,X=np.mgrid[0:R,0:R]; X=(X+.5)*mpp;Y=(Y+.5)*mpp
maps=[np.asarray(Image.open(src/f).convert('RGB')).astype(np.float32)/255 for f in ('stone.webp','normal.webp','rough.webp')]
ix=(X/.5*maps[0].shape[1]).astype(int)%maps[0].shape[1];iy=(Y/.5*maps[0].shape[0]).astype(int)%maps[0].shape[0]
color=maps[0][iy,ix].copy();normal=(maps[1][iy,ix].copy()*2-1);rough=maps[2][iy,ix,0].copy()
ROWS=[[4,4,4],[3,3,3,3],[4,3,3,2],[3,4,2,3],[2,3,4,3],[3,2,3,4],[4,2,2,4],[2,4,4,2],[2,2,2,3,3]]
rng=np.random.default_rng(1340); mask=np.zeros((R,R),bool); dist=np.ones((R,R),np.float32); groove=np.zeros((R,R),np.float32)
# Prior NPM1 physical tint, applied linearly as same stone scan color ratio.
def lin(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def srgb(x):return np.where(x<=.0031308,12.92*x,1.055*np.maximum(0,x)**(1/2.4)-.055)
ratio=lin(np.array([213,198,182])/255)/lin(np.array([237,233,224])/255)
color=lin(color)*ratio
records=[]
for by in range(3):
 for bx in range(3):
  k=(bx*3+by*5)%4; tiles=[]
  for strip in range(3):
   y=0
   for h in ROWS[(k*2+strip*3)%len(ROWS)]:
    if h==2:tiles.extend([(strip*4,y,2,2),(strip*4+2,y,2,2)])
    else:tiles.append((strip*4,y,4,h))
    y+=h
   assert y==12
  chosen=[];area=0
  for i,t in sorted(enumerate(tiles),key=lambda p:(p[0]*17+k*11)%37):
   if t[2]!=4 or area+t[2]*t[3]>26 or (chosen and t[0]==tiles[chosen[0]][0]):continue
   chosen.append(i);area+=t[2]*t[3]
   if area>=24: break
  for i,(x,y,w,h) in enumerate(tiles):
   x0=bx*1.8+x*.15;y0=by*1.8+y*.15;w*=.15;h*=.15
   sel=(X>=x0)&(X<x0+w)&(Y>=y0)&(Y<y0+h);mask|=sel
   d=np.minimum.reduce([X-x0,x0+w-X,Y-y0,y0+h-Y]);dist[sel]=d[sel]
   color[sel]*=rng.uniform(.965,1.035)
   honed=i in chosen
   rough[sel]=(.65 if honed else .81)+(rough[sel]-.75)*.18
   if honed:
    gd=np.minimum.reduce([abs(Y-(y0+j*h/6)) for j in range(1,6)]);groove[sel]=np.maximum(0,1-gd[sel]/.002)
   records.append([x0,y0,w,h,honed])
assert mask.all()
seam=np.clip((.0035-dist)/.0017,0,1);color*=1-.34*seam[...,None]-.11*groove[...,None]
rough=rough+(0.91-rough)*np.clip(seam*.68+groove*.35,0,1)
height=-.0015*seam-.0008*groove
hy,hx=np.gradient(height,mpp)
normal[...,0]=normal[...,0]*.62-hx;normal[...,1]=normal[...,1]*.62+hy
normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
for name,a in [('paving-color',srgb(color)),('paving-normal',normal*.5+.5),('paving-rough',rough)]:
 im=Image.fromarray(np.uint8(np.clip(a,0,1)*255+.5)); im.save(out/(name+'.png'),compress_level=4)
json.dump({'source':'exact V33 CC0 Poly Haven crop + V56 nominal 600×600/600×450/300×300 and NPM1 tint/roughness','periodM':period,'metersPerPixel':mpp,'moduleRecords':records,'mappedStoneIsAnalog':True},open(out/'paving-material.json','w'),indent=2)
