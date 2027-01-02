"""Diagnostic exact source-native projected target mask at the known native gaze.
No source color projection. Mask covers visible upper target geometry and native
opaque nearby blockers; full scene actual PNG remains the visual authority.
"""
from pathlib import Path
import argparse,json,math,numpy as np
from PIL import Image,ImageFilter
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('actual',type=Path);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();d=a.source;a.out.mkdir(parents=True,exist_ok=True)
src=json.loads((d/'native-source.json').read_text());rep=json.loads((a.actual/'report.json').read_text())
im=Image.open(a.actual/'frame-0.png').convert('RGB');W,H=im.size
assert len(rep['frames'])>=2 and rep['nativeQualified']
c=rep['frames'][0]['view']['camera'];frame=src['frame'];A,U,N=np.asarray(frame['A']),np.asarray(frame['U']),np.asarray(frame['N']);grade=frame['grade']
cw=np.asarray(c)-A;camera=np.array([cw.dot(U),-cw.dot(N),c[1]-grade])
fraction=rep.get('targetFraction',.78);height=rep.get('targetWorldEN',[0,0,15])[2]
t=np.array([fraction*frame['L'],0,height-grade]);forward=t-camera;forward/=np.linalg.norm(forward)
right=np.cross(forward,[0,0,1.]);right/=np.linalg.norm(right);up=np.cross(right,forward)
FOV=51;asp=W/H;f=1./math.tan(math.radians(FOV/2))
# Exact root drawPose camera direction uses yaw with world Z +cos az.
assert abs(math.degrees(math.asin(forward[2]))-rep['view'][1])<.001
pos=[];ids=[]
for m in src['target']:
 p=np.fromfile(d/m['localPositionFile'],'<f4').reshape(-1,3,3);pos.append(p);ids.extend([m['i']]*len(p))
pos=np.concatenate(pos);ids=np.asarray(ids,dtype='i4')
oc=np.fromfile(d/'occluders.pos','<f4').reshape(-1,3,3)
z=np.full((H,W),-np.inf,dtype=np.float32);mask=np.full((H,W),-1,dtype=np.int32)
def project_batch(v):
 q=v-camera;depth=q@forward;xx=q@right*f/asp;yy=q@up*f
 with np.errstate(divide='ignore',invalid='ignore'):
  p=np.stack(((xx/depth*.5+.5)*W,(.5-yy/depth*.5)*H),axis=-1)
 return p,depth
def raster(s,d,target):
 if (d<.08).any() or not np.isfinite(s).all():return
 lo=np.maximum([0,0],np.floor(s.min(axis=0)).astype(int));hi=np.minimum([W-1,H-1],np.ceil(s.max(axis=0)).astype(int))
 if (hi<lo).any():return
 den=(s[1,1]-s[2,1])*(s[0,0]-s[2,0])+(s[2,0]-s[1,0])*(s[0,1]-s[2,1])
 if abs(den)<1e-10:return
 xx,yy=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
 b0=((s[1,1]-s[2,1])*(xx-s[2,0])+(s[2,0]-s[1,0])*(yy-s[2,1]))/den
 b1=((s[2,1]-s[0,1])*(xx-s[2,0])+(s[0,0]-s[2,0])*(yy-s[2,1]))/den;b2=1-b0-b1
 q=b0/d[0]+b1/d[1]+b2/d[2]
 sl=(slice(lo[1],hi[1]+1),slice(lo[0],hi[0]+1));hit=(b0>1e-6)&(b1>1e-6)&(b2>1e-6)&(q>z[sl]+1e-8)
 if hit.any():z[sl][hit]=q[hit];mask[sl][hit]=target
def loop(p,labels):
 ss,dd=project_batch(p);vis=(dd.min(axis=1)>.08)&(ss[:,:,0].min(axis=1)<W)&(ss[:,:,0].max(axis=1)>0)&(ss[:,:,1].min(axis=1)<H)&(ss[:,:,1].max(axis=1)>0)
 for s,d,t in zip(ss[vis],dd[vis],labels[vis]):raster(s,d,int(t))
loop(pos,ids);loop(oc,np.full(len(oc),-2,dtype='i4'))
# Conservative 3×3 eroded mask avoids edge/raster mismatch with real
# browser sample positions and thin unverified fractional coverage.
m=np.asarray(Image.fromarray((mask>=0).astype('u1')*255).filter(ImageFilter.MinFilter(3)))>0
assert m.sum()>1000
Image.fromarray(m.astype('u1')*255).save(a.out/'native-visible-upper-mask.png')
rows=[]
for i in range(len(rep["frames"])):
 f2=a.actual/f'frame-{i}.png'
 if not f2.exists():continue
 rgb=np.asarray(Image.open(f2).convert('RGB')).astype('f4')/255.
 v=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
 q=v[m];lum=q@np.array([.2126,.7152,.0722]);med=np.median(q,axis=0)
 rows.append({'frame':i,'gain':rep['frames'][i].get('gain'),'enabled':rep['frames'][i].get('enabled'),'sRGBMedian':(np.median(rgb[m],axis=0)*255).tolist(),'linearMedian':med.tolist(),'sRGBMaxChannelClippedFraction':float(np.mean(rgb[m].max(axis=1)>=254/255.)),'medianLinearRatioRed':(med/med[0]).tolist(),'lumaP10P50P90':np.percentile(lum,[10,50,90]).tolist()})
out={'scope':'native source planar projection and exact view, nearby opaque blockers; conservative eroded mask; not calibrated whole scene silhouette and not visual selection','width':W,'height':H,'maskPixels':int(m.sum()),'maskFraction':float(m.mean()),'frames':rows}
(a.out/'native-actual-material-audit.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
