import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation,binary_closing,uniform_filter
from scipy.spatial import cKDTree
p=Path('.');src=p/'source';rect=p/'rectified';base=json.load(open('../../v15/private/hero-canopy-v15.json'));rows=json.load(open(src/'pose-split.json'))['views'];by={r['id']:r for r in rows};polyE=json.load(open(src/'fit-polygons.json'));polyA=json.load(open('../../v15/private/T6-fit-polygons.json'));W,H,f=1000,600,750.
def polygon(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
def masks(id,poly):
 im=np.asarray(Image.open(rect/(id+'.png')).convert('RGB')).astype(float);Y=im@np.array([.2126,.7152,.0722]);m=polygon(poly);dark=(Y<102)&m;localDark=uniform_filter(dark.astype(float),size=9);bright=(Y>117)&(localDark<.18);detailed=binary_dilation(binary_closing(dark,iterations=2),iterations=4)&binary_dilation(m,iterations=3);return detailed,m,bright,Y,im
roots=np.array([[-16.758498177468375,-3.4626030973223805,-2.75],[-20.706833578247874,-3.4594866414380783,.85],[-16.75477294845441,-3.456357666625274,5.35]]);P0=np.load(src/'hero-hull-fit.npy');rr=np.linalg.norm(P0[:,None,[0,2]]-roots[None,:2,[0,2]],axis=-1);P=P0[rr.min(1)<=4.5];Q=np.load('../../v15/private/T6-fit-voxels.npy');fitIds=list(polyE);out=[];report=[]
def compact(new,j,step):
 B=np.round(new/step).astype(int);keys,inv=np.unique(B,axis=0,return_inverse=True);counts=np.bincount(inv);sums=np.zeros((len(keys),3));np.add.at(sums,inv,new);centers=sums/counts[:,None];rt=np.argmin(np.linalg.norm(centers[:,None,[0,2]]-roots[None,:2,[0,2]],axis=-1),axis=1) if j==0 else np.full(len(centers),2);baseCells=np.array(base['cells'],float);kd=cKDTree(baseCells[:,1:4]);_,nearest=kd.query(centers,k=3);descriptor=np.median(baseCells[nearest,5:9],axis=1);support=np.median(baseCells[nearest,9],axis=1);local=cKDTree(new);N=local.query_ball_point(centers,.58 if j==0 else .43);localCount=np.array([len(x) for x in N]);maxLocal=np.percentile(localCount,90);occ=np.clip(localCount/maxLocal,.15,1);out=[]
 for k,(g,q) in enumerate(zip(rt,centers)):out.append([int(g),*np.round(q,3),int(counts[k]),*np.round(descriptor[k],3),int(support[k]),round(float(occ[k]),3)])
 return out,occ
for j,pts in enumerate([P,Q]):
 pos=np.zeros(len(pts),int);obs=np.zeros(len(pts),int);holes=np.zeros(len(pts),int);safe=np.zeros(len(pts),int);brightVotes=np.zeros(len(pts),int)
 for id in fitIds:
  detailed,m,bright,Y,im=masks(id,polyA[id] if j else polyE[id]);q=project(pts,np.array(by[id]['pose']['cameraLocalM'])).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);obs+=valid;ind=np.where(valid)[0];y,x=q[ind,1],q[ind,0];pos[ind]+=detailed[y,x];brightVotes[ind]+=bright[y,x];upper=y<(365 if j else 315);holes[ind]+=bright[y,x]&upper;safe[ind]+=m[y,x]
 keep=(pos>=4)&(pos>=np.ceil(obs*.78))&(holes<=1);new=pts[keep];np.save('V16-'+('amber' if j else 'evergreen')+'-voxels.npy',new);cells,occ=compact(new,j,.60 if j==0 else .48);out+=cells;report.append({'type':'T6' if j else 'T4/T5 union','priorVoxels':len(pts),'newVoxels':len(new),'retainedFraction':len(new)/len(pts),'coarseCells':len(cells),'oldBounds':pts.min(0).tolist()+pts.max(0).tolist(),'newBounds':new.min(0).tolist()+new.max(0).tolist(),'upperBrightRejected':int(np.sum(holes>=2)),'refinedSupportRejected':int(np.sum((pos<4)|(pos<np.ceil(obs*.78)))),'occupancyQuantiles':np.percentile(occ,[0,10,50,90,100]).tolist()})
r={'method':'Fit-only refined silhouette: fixed prior V14/V15 occupied voxel support, 6 photos detailed dark foliage mask with small 4px tolerance, >=4 and >=.78 fraction visible fit views, reject >=2 upper bright background votes. T6 and evergreen separate. No expansion; preserve original roots. Source camera angle/depth ambiguity remains.','sourceV15SHA256':'6a2c72c07df0eb0310f3ee88cef90ac6c2d2572e400e0df9984b3686250783e2','fitSourceIds':fitIds,'reports':report,'cells':out};Path('hero-canopy-v16.json').write_text(json.dumps(r,separators=(',',':')))
def splat(points,C,j):
 q=project(points,C).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);m=np.zeros((H,W),bool);m[q[valid,1],q[valid,0]]=True;return binary_closing(binary_dilation(m,iterations=6 if j==0 else 4),iterations=2)
res=[]
for j,pts in enumerate([np.load('V16-evergreen-voxels.npy'),np.load('V16-amber-voxels.npy')]):
 de=np.min(abs(pts[:,None,0]-roots[None,:2,0]),axis=1) if j==0 else abs(pts[:,0]-roots[2,0]);pol=polyE if j==0 else polyA
 for rad in [1.8,2.2,2.6,3.0,3.4,4.0,4.5]:
  q=pts[de<=rad];v=[]
  for id,poly in pol.items():
   t=masks(id,poly)[0];a=splat(q,np.array(by[id]['pose']['cameraLocalM']),j);v.append([float((a&t).sum()/(a|t).sum()),float((a&t).sum()/t.sum()),float((a&t).sum()/max(1,a.sum()))])
  res.append({'type':j,'depthRadius':rad,'count':len(q),'fitMedianIoU':float(np.median(np.array(v)[:,0])),'fitMinRecall':float(np.min(np.array(v)[:,1])),'fitMedianPrecision':float(np.median(np.array(v)[:,2]))})
Path('V16-depth-fit-report.json').write_text(json.dumps(res,indent=2));fitReport=res;out=[];reports=[]
for j,pts in enumerate([np.load('V16-evergreen-voxels.npy'),np.load('V16-amber-voxels.npy')]):
 rad=3.0 if j==0 else 2.2;de=np.min(abs(pts[:,None,0]-roots[None,:2,0]),axis=1) if j==0 else abs(pts[:,0]-roots[2,0]);new=pts[de<=rad];np.save('V16-'+('evergreen' if j==0 else 'amber')+'-selected.npy',new);cells,occ=compact(new,j,.60 if j==0 else .48);out+=cells;reports.append({'type':'T6' if j else 'T4/T5 union','radiusDepthM':rad,'count':len(new),'coarseCells':len(cells),'oldBounds':pts.min(0).tolist()+pts.max(0).tolist(),'newBounds':new.min(0).tolist()+new.max(0).tolist(),'occupancyQuantiles':np.percentile(occ,[0,10,50,90,100]).tolist()})
r['method']+=' Selected 3.0m evergreen and 2.2m T6 root east-depth prior based on fit-only comparative tests; more compact inferred depth and preserved source outline; no true depth assertion.';r['refinedMaskReports']=r['reports'];r['reports']=reports;r['fitDepthTests']=fitReport;r['cells']=out;Path('hero-canopy-v16-selected.json').write_text(json.dumps(r,separators=(',',':')));print(json.dumps(reports,indent=2))
