import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation,binary_fill_holes
p=Path('private'); rows=json.load(open(p/'source/pose-split.json'))['views']; by={r['id']:r for r in rows};data=json.load(open(p/'source'/'hero-hull.json'));P=np.load(p/'source'/'hero-hull-fit.npy');W,H,f=1000,600,750.
roots=np.array([[-16.758498177,-3.462603097,-2.75],[-20.70683358,-3.45948664,.85]]);R=np.array([4.50,4.50]);h=np.array([8.3594,9.38342]);r=np.array([2.99386,2.70881]);
# Constrain depth with old root position plus explicit 4.5m inflated extent. This is a fixed prior, not measured canopy depth.
Rdist=np.linalg.norm(P[:,None,[0,2]]-roots[None,:,[0,2]],axis=-1);P=P[(Rdist/R).min(1)<=1];B=np.round(P/.72).astype(int);keys,inv=np.unique(B,axis=0,return_inverse=True);counts=np.bincount(inv);sums=np.zeros((len(keys),3));np.add.at(sums,inv,P);centers=sums/counts[:,None];rt=np.argmin(np.linalg.norm(centers[:,None,[0,2]]-roots[None,:,[0,2]],axis=-1),axis=1);data['cells']=[[int(j),*np.round(q,3),int(n)] for j,q,n in zip(rt,centers,counts)];data['runtimeBounds']=P.min(0).tolist()+P.max(0).tolist();data['depthPriorM']=4.5;out=p/'source'/'hero-hull-runtime.json';out.write_text(json.dumps(data,separators=(',',':')))
# Reserved new-method-only silhouette annotation, no fit changes.
reserve={
'1619003929977744':[(324,159),(344,115),(380,103),(417,81),(449,88),(472,61),(496,70),(531,66),(556,82),(560,117),(576,145),(568,181),(589,211),(576,248),(572,289),(553,317),(543,360),(508,397),(470,419),(436,393),(400,371),(371,340),(350,311),(332,277),(321,243),(319,197)],
'1631186428690159':[(468,167),(493,123),(532,108),(553,88),(588,73),(619,86),(657,74),(679,83),(708,105),(731,140),(727,175),(751,211),(738,247),(729,284),(707,311),(696,351),(666,388),(625,414),(596,397),(558,380),(524,352),(495,325),(470,288),(463,256),(460,211)],
'1888609395834269':[(617,169),(642,124),(676,107),(711,91),(751,81),(781,62),(813,68),(851,96),(889,86),(915,114),(930,153),(924,186),(943,222),(933,252),(910,287),(902,322),(876,361),(839,396),(799,417),(761,393),(726,373),(690,348),(654,322),(627,290),(611,256),(601,217)],
'1224135073272502':[(796,177),(815,143),(844,116),(871,102),(905,80),(931,85),(961,70),(1000,82),(1000,410),(962,414),(920,392),(889,369),(857,346),(830,316),(805,285),(789,253),(780,218)]}
def mask(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
def splat(points,C):
 q=project(points,C).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);m=np.zeros((H,W),bool);m[q[valid,1],q[valid,0]]=True
 return binary_fill_holes(binary_dilation(m,iterations=7))
# Old prior crown envelope represented as solid ellipsoid fraction 0.72h±0.24h (V9 code), radius old R. Exact rendered tree silhouette not claimed.
X,Y,Z=np.meshgrid(np.arange(-26,-12.1,.20),np.arange(-.5,13.01,.20),np.arange(-9,8.1,.20),indexing='ij');P0=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);d=P0[:,None,:]-roots[None,:,:];d[:,:,1]-=h*.72;old=((d[:,:,0]/r)**2+(d[:,:,1]/(h*.24))**2+(d[:,:,2]/r)**2).min(1)<=1;P0=P0[old];res=[];grid=Image.new('RGB',(1000,4*320));draw=ImageDraw.Draw(grid)
for i,(id,poly) in enumerate(reserve.items()):
 C=np.array(by[id]['pose']['cameraLocalM']);target=mask(poly);a,b=splat(P0,C),splat(P,C)
 def m(x):return {'iou':float((x&target).sum()/(x|target).sum()),'precision':float((x&target).sum()/max(1,x.sum())),'recall':float((x&target).sum()/target.sum())}
 res.append({'id':id,'old':m(a),'sourceHull':m(b)})
 raw=np.asarray(Image.open(p/'rectified'/(id+'.png')).convert('RGB')).astype(float)
 for j,x in enumerate([a,b]):
  # actual unaltered source plus boundaries, cyan ground truth and magenta projected geometry
  from scipy.ndimage import binary_erosion
  im=raw.copy();im[(target^binary_erosion(target,iterations=3))]=[0,255,255];im[(x^binary_erosion(x,iterations=3))]=[255,50,125];crop=Image.fromarray(im.astype('u1')).resize((500,300));grid.paste(crop,(j*500,i*320+20))
 draw.text((10,i*320+4),f"{id} prior | IoU {res[-1]['old']['iou']:.2f}",fill='white');draw.text((510,i*320+4),f"fit hull | IoU {res[-1]['sourceHull']['iou']:.2f}",fill='white')
(p/'source'/'reserve-polygons.json').write_text(json.dumps(reserve));(p/'source'/'hull-evaluation.json').write_text(json.dumps(res,indent=2));grid.save(p/'rectified'/'hull-validation.jpg',quality=92);print('runtime cells',len(centers),'bounds',data['runtimeBounds']);print(json.dumps(res,indent=2))
