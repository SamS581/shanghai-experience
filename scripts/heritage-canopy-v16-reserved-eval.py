import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation,binary_closing,binary_erosion
p=Path('.');src=p/'source';rect=p/'rectified';rows=json.load(open(src/'pose-split.json'))['views'];by={r['id']:r for r in rows};polyE=json.load(open(src/'reserve-polygons.json'));polyA=json.load(open('../../v15/private/T6-reserved-polygons.json'));W,H,f=1000,600,750.
def polygon(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
def target(id,poly):
 im=np.asarray(Image.open(rect/(id+'.png')).convert('RGB')).astype(float);Y=im@np.array([.2126,.7152,.0722]);m=polygon(poly);dark=(Y<102)&m;detailed=binary_dilation(binary_closing(dark,iterations=2),iterations=4)&binary_dilation(m,iterations=3);return detailed,m,im
def splat(points,C,j):
 q=project(points,C).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);m=np.zeros((H,W),bool);m[q[valid,1],q[valid,0]]=True;return binary_closing(binary_dilation(m,iterations=6 if j==0 else 4),iterations=2)
roots=np.array([[-16.758498177468375,-3.4626030973223805,-2.75],[-20.706833578247874,-3.4594866414380783,.85],[-16.75477294845441,-3.456357666625274,5.35]]);P0=np.load(src/'hero-hull-fit.npy');rr=np.linalg.norm(P0[:,None,[0,2]]-roots[None,:2,[0,2]],axis=-1);P=P0[rr.min(1)<=4.5];Q=np.load('../../v15/private/T6-fit-voxels.npy');res=[];grid=Image.new('RGB',(1400,4*440));draw=ImageDraw.Draw(grid)
for i,id in enumerate(polyE):
 C=np.array(by[id]['pose']['cameraLocalM']);images=[];record={'id':id}
 for j,(old,new,pol) in enumerate([(P,np.load('V16-evergreen-selected.npy'),polyE),(Q,np.load('V16-amber-selected.npy'),polyA)]):
  t,broad,raw=target(id,pol[id]);a,b=splat(old,C,j),splat(new,C,j)
  def m(x,target):return {'iou':float((x&target).sum()/(x|target).sum()),'precision':float((x&target).sum()/max(1,x.sum())),'recall':float((x&target).sum()/target.sum())}
  record['evergreen' if j==0 else 'T6']={'priorDetailed':m(a,t),'refinedDetailed':m(b,t),'priorBroad':m(a,broad),'refinedBroad':m(b,broad)};images.append((t,a,b,raw))
 res.append(record)
 for k in range(2):
  im=images[0][-1].copy()
  for j,(t,a,b,raw) in enumerate(images):
   x=a if k==0 else b;im[(t^binary_erosion(t,iterations=3))]=[0,255,255] if j==0 else [255,213,50];im[(x^binary_erosion(x,iterations=3))]=[255,50,125] if j==0 else [140,60,255];
  grid.paste(Image.fromarray(im.astype('u1')).resize((700,420)),(k*700,i*440+20))
 draw.text((10,i*440+4),f'{id} | prior V15 coarse support',fill='white');draw.text((710,i*440+4),f'V16 selected fine + depth fit | cyan/amber target, magenta/violet projection',fill='white')
Path('V16-reserved-validation.json').write_text(json.dumps(res,indent=2));grid.save('V16-reserved-refined-depth-validation.jpg',quality=91)
for j in ['evergreen','T6']:
 a=np.median([r[j]['priorDetailed']['iou'] for r in res]);b=np.median([r[j]['refinedDetailed']['iou'] for r in res]);c=np.median([r[j]['priorBroad']['iou'] for r in res]);d=np.median([r[j]['refinedBroad']['iou'] for r in res]);print(j,'medians detailed',a,b,'broad',c,d,'gate',b>=a-.025 and d>=c-.05)
