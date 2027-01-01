"""Fit low-frequency, source-registered sky colors only. No photo texture runtime.
The input is a prior modified 2026 calibrated dusk panorama set. Conservative
azimuth-dependent skyline mask frozen from fit view before holdout evaluation.
The source is LDR and clear/partly clear; this is a sky color study, not HDRI
reconstruction or a claim that the authored post-rain weather must be clear.
"""
import json,argparse,numpy as np
from pathlib import Path
from PIL import Image
from scipy.ndimage import map_coordinates
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('output',type=Path);ap.add_argument('--baseline',type=Path);a=ap.parse_args()
rows=json.loads((a.source/'pose-split.json').read_text())['views']
# Frozen conservative skyline top+margin in 10deg bearing sectors.
floors=np.array([15,17,19,19,15,12,20,33,26,25,32,28,16,15,15,20,22,20,25,24,35,32,26,23,22,23,27,27,31,34,29,28,32,26,19,17])
az,el=np.meshgrid(np.arange(0,360,3),np.arange(12,82,2));keep=el>=floors[(az//10).astype(int)];az=az[keep].astype(float);el=el[keep].astype(float)
def dirs(az,el):
 az,el=np.deg2rad(az),np.deg2rad(el);return np.stack([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)],axis=-1)
d=dirs(az,el)
def design(az,el):
 az=np.deg2rad(az);x=1-np.sin(np.deg2rad(el))
 cols=[np.ones_like(x),x,x*x,x*x*x]
 for power in (1,2.5):
  for k in (1,2,3):cols.extend([x**power*np.cos(k*az),x**power*np.sin(k*az)])
 return np.stack(cols,axis=-1)
X=design(az,el)
obs=[];masks=[]
for row in rows:
 id=row['id'];Q=np.array(row['pose']['rotationCameraToWorld']);im=np.asarray(Image.open(a.source/(id+'.webp')).convert('RGB')).astype(float);h,w,_=im.shape;cam=d@Q;n=np.linalg.norm(cam,axis=-1);u=(np.arctan2(cam[:,0],-cam[:,2])%(2*np.pi))*w/(2*np.pi)-.5;v=(.5-np.arcsin(cam[:,1]/n)/np.pi)*h-.5
 # 5-pixel angular patch, reject high local texture (roof/objects and
 # the moon); never sample a panorama point into the runtime directly.
 patch=np.stack([np.stack([map_coordinates(im[:,:,k],[v+dy,u+dx],order=1,mode='wrap') for k in range(3)],-1) for dy,dx in [(0,0),(-4,0),(4,0),(0,-4),(0,4)]],axis=1)
 rgb=np.median(patch,axis=1);spread=np.max(np.max(patch,axis=1)-np.min(patch,axis=1),axis=1)
 good=(spread<=10)&(rgb[:,2]>130)&(rgb[:,1]>115)&(rgb[:,0]>60)&(rgb.max(axis=1)-rgb.min(axis=1)<140)
 obs.append(rgb);masks.append(good)
Y=np.stack(obs);M=np.stack(masks);train=[i for i,r in enumerate(rows) if r['newRole']=='fit'];hold=[i for i,r in enumerate(rows) if r['newRole']!='fit'];assert len(train)==6 and len(hold)==4
med=np.nanmedian(np.where(M[train,:,None],Y[train],np.nan),axis=0);valid=(M[train].sum(axis=0)>=4)&np.all(np.isfinite(med),axis=1)
# Robust multi-view agreement reduces moving and edited artifacts.
scat=np.nanmedian(np.abs(np.where(M[train,:,None],Y[train],np.nan)-med[None,:,:]),axis=(0,2));valid&=scat<10
A=X[valid];B=med[valid];weights=np.ones(len(A));reg=np.array([.001,.02,.08,.20]+[.06]*6+[.10]*6)
for i in range(6):
 W=np.sqrt(weights)[:,None];coef=np.linalg.solve((A*W).T@(A*W)+np.diag(reg), (A*W).T@(B*W))
 resid=np.linalg.norm(A@coef-B,axis=1);weights=np.minimum(1,8/np.maximum(resid,.01))
pred=np.clip(X@coef,0,255)
# Baseline actual texture is mapped into full sphere; this numeric check
# compares display texture RGB only, independent of renderer tone mapping.
base=None
if a.baseline:
 im=np.array(Image.open(a.baseline).convert('RGB')).astype(float);h,w,_=im.shape;u=az*w/360-.5;v=(.5-el/180)*h-.5
 base=np.stack([map_coordinates(im[:,:,k],[v,u],order=1,mode='wrap') for k in range(3)],-1)
def score(i):
 m=M[i]&valid;return {'id':rows[i]['id'],'n':int(m.sum()),'modelRGBMAE':float(np.abs(Y[i,m]-pred[m]).mean()),'baselineTextureRGBMAE':float(np.abs(Y[i,m]-base[m]).mean()) if base is not None else None}
out={'source':'andreymaznyak / Mapillary CC BY-SA4.0, 20 Nov 2026, previous modified photo derivative from exact CP168 7779f081e4645951c10266661a2bc94a26ea6607; same old training panoramas split locally for this model, all original prior global holdouts excluded','basis':'x=1-sin(elevation), powers [0,1,2,3]; then x^1 and x^2.5 times cos/sin(k az) k=1,2,3; azimuth bearing from north','coeffRGB':coef.tolist(),'skyMaskMinElevationBy10degBearing':floors.tolist(),'fitAngularSamples':int(valid.sum()),'fitViews':[rows[i]['id'] for i in train],'holdout': [score(i) for i in hold],'train':[score(i) for i in train],'skyRange':{'min':np.nanmin(med[valid],axis=0).tolist(),'max':np.nanmax(med[valid],axis=0).tolist()},'limits':'LDR sky colors not radiometric light. Samples masked >= skyline margin; extrapolation below observed sky, clamped to 4deg for near-horizon. Clear dusk optional, not default rainy weather. Numeric low-frequency fit only, no source image texture or flat panorama.'}
a.output.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps({k:out[k] for k in ['fitAngularSamples','holdout','skyRange']},indent=2))
