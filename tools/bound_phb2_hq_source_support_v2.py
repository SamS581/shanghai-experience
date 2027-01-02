"""Upper coverage bound and unfiltered independent-seed source aggregate.
Diagnostic only: raw means are not qualified or exported as textures.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from scipy.ndimage import binary_erosion
import OpenEXR
ap=argparse.ArgumentParser();ap.add_argument('--actual',type=Path,required=True);ap.add_argument('--bake',type=Path,required=True);ap.add_argument('--charts',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();W=np.array([.2126,.7152,.0722]);Y=lambda a:a@W
assert sha(a.actual/'mid195.exr')=='701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972'
raw=OpenEXR.File(str(a.actual/'mid195.exr'),separate_channels=True).channels();Z=raw['ViewLayer.Depth.Z'].pixels;rgb=lambda k:np.stack([raw[f'ViewLayer.{k}.{c}'].pixels for c in 'RGB'],-1).astype(float);C=rgb('DiffCol');Ddirect=C*rgb('DiffDir');Dindirect=C*rgb('DiffInd')
v=np.load(a.actual/'mid195-phb2-visible-uv-cream.npz');prior=np.load(a.actual/'mid195-phb2-actual-native-visibility.npz');mask=binary_erosion(v['roles']==2,structure=np.ones((3,3),bool))&(prior['roles']>=0)&(np.abs(prior['depthForwardM']-Z)<.07)&(Z<399.)
chart=json.loads((a.charts/'chart-owner-report.json').read_text());q=next(m for m in chart['meshes'] if m['role']=='ceramic');r=next(t for t in q['tiers'] if t['tier']=='full');f=a.charts/r['chartOwnerFile'];assert sha(f)==r['chartOwnerSHA256'];owners=np.load(f)['owners'];H,Wd=owners.shape
p=v['visibleUV'][mask].astype(float)*[Wd,H]-.5;x=np.floor(p[:,0]).astype(int);y=np.floor(p[:,1]).astype(int);tx=p[:,0]-x;ty=p[:,1]-y;X=[np.clip(x,0,Wd-1),np.clip(x+1,0,Wd-1)];Y0=[np.clip(y,0,H-1),np.clip(y+1,0,H-1)]
weights=np.stack([(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty],axis=1)
cornerOwner=np.stack([owners[Y0[0],X[0]],owners[Y0[0],X[1]],owners[Y0[1],X[0]],owners[Y0[1],X[1]]],axis=1)
chartValid=np.all(cornerOwner==cornerOwner[:,:1],axis=1)&(cornerOwner[:,0]>0)&(cornerOwner[:,0]<65535)
report={'scope':'actual full HQ ceramic independent raw seed averages diagnostic, same chart+alpha; no confidence or runtime qualification. Coverage upper bound requires BOTH seeds same positive/zero state at all bilinear corners (regional filter may reject more).','sourceRolePixels':int(mask.sum()),'sourceEXRSHA256':sha(a.actual/'mid195.exr'),'sourceVisibleUVSHA256':sha(a.actual/'mid195-phb2-visible-uv-cream.npz'),'chartOwnerSHA256':sha(f),'sourcePasses':{},'roleAggregates':{}}
read={}
for kind in ['direct','indirect']:
 samples=[]
 for seed in [137,719]:
  n=f'ceramic-full-{kind}-seed{seed}-32spp';m=json.loads((a.bake/(n+'-report.json')).read_text());f=a.bake/(n+'-fixture-diffuse-linear.npy');assert sha(f)==m['rawSHA256'];report['sourcePasses'].setdefault(kind,[]).append(m['rawSHA256'])
  tex=np.load(f,mmap_mode='r');samples.append(np.stack([tex[Y0[0],X[0]],tex[Y0[0],X[1]],tex[Y0[1],X[0]],tex[Y0[1],X[1]]],axis=1))
 A,B=samples;alpha=np.all((A[:,:,3]>.5)&(B[:,:,3]>.5),axis=1)&chartValid;positiveA=A[:,:,:3].max(-1)>1e-8;positiveB=B[:,:,:3].max(-1)>1e-8;possible=alpha&np.all(positiveA==positiveB,axis=1)
 value=(((A[:,:,:3]+B[:,:,:3])*.5)*weights[:,:,None]).sum(1);read[kind]=(value,alpha,possible)
for kind in ['direct','indirect','combined']:
 if kind=='combined':
  b,al,po=read['direct'];c,a2,p2=read['indirect'];value=b+c;alpha=al&a2;possible=po&p2;D=Ddirect+Dindirect
 else:
  value,alpha,possible=read[kind];D=Ddirect if kind=='direct' else Dindirect
 b=Y(value*C[mask])[alpha];d=Y(D[mask])[alpha];coords=np.argwhere(mask)[alpha]
 z={'rawAlphaSameChartCoverage':float(alpha.mean()),'theoreticalSameStateCoverageUpperBound':float(possible.mean()),'upperBoundPixels':int(possible.sum()),'rawUnfilteredRatioOfSums':float(b.sum()/d.sum()),'fixedViewTiles':{}}
 for size in [8,16,32]:
  q2=coords//size;_,idx=np.unique(q2,axis=0,return_inverse=True);count=np.bincount(idx);bs=np.bincount(idx,weights=b);ds=np.bincount(idx,weights=d)
  good=(count>=8)&(ds>=.001);q3=bs[good]/ds[good]
  z['fixedViewTiles'][str(size)]={'tiles':int(good.sum()),'ratioPercentiles':[float(x) for x in np.percentile(q3,[10,50,90,95,100])] if len(q3) else []}
 report['roleAggregates'][kind]=z
(a.out/'ceramic-full-hq-unfiltered-source-diagnostic.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
