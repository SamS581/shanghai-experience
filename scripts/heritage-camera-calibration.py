"""Constrained single-view pose study from mapped base corners + vertical edge lines.
No camera-space top height is fit: real-world y estimates are diagnostic only.
Requires NumPy, scipy, Pillow for source overlay if requested.
"""
import argparse,json,math
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares, minimize_scalar
from PIL import Image,ImageOps,ImageDraw
parser=argparse.ArgumentParser()
parser.add_argument('--repo',type=Path,default=Path('.'));parser.add_argument('--source',type=Path,default=None);parser.add_argument('--out',type=Path,required=True)
a=parser.parse_args();a.out.mkdir(parents=True,exist_ok=True)
labels=json.loads((a.repo/'reference/heritage-calibration-labels.json').read_text())
buildings={x['id']:x for x in json.loads((a.repo/'reference/bund-heritage-source.json').read_text())['buildings']}
def axes(yaw,pitch,roll):
 forward=np.array([math.cos(yaw)*math.cos(pitch),math.sin(pitch),math.sin(yaw)*math.cos(pitch)])
 right=np.cross(forward,[0,1,0]);right/=np.linalg.norm(right);up=np.cross(right,forward)
 r=right*math.cos(roll)+up*math.sin(roll);u=up*math.cos(roll)-right*math.sin(roll)
 return r,u,forward
def project(P,z,f):
 e,s,yaw,pitch,roll,cy,fmult=z
 eye=np.array([e,cy,s]);r,u,v=axes(yaw,pitch,roll)
 d=np.asarray(P)-eye;dep=d@v
 dep=np.maximum(dep,.001)
 return np.column_stack([400+f*fmult*(d@r)/dep,600-f*fmult*(d@u)/dep])
res=[]
for photo in labels['photos']:
 ring=buildings[photo['buildingId']]['ring'];f=photo['focalThumbPx'];ground=[];mark=[];top=[];weights=[]
 for p in photo['cornerLabels']:
  r=buildings[p.get('buildingId',photo['buildingId'])]['ring'];e,s=r[p['ringIndex']];ground.append([e,0,s]);mark.append(p['ground']);top.append(p['verticalTop']);weights.append(p['uncertaintyPx'])
 G=np.array(ground);M=np.array(mark);T=np.array(top);W=np.array(weights)
 normal=np.column_stack([(T-M)[:,1],-(T-M)[:,0]]).astype(float);normal/=np.linalg.norm(normal,axis=1)[:,None]
 def solve(z):
  pg=project(G,z,f);p20=project(G+np.array([0,24,0]),z,f)
  # ground endpoints be near marked pixels; orthogonal distance to observed line at test height.
  rg=((pg-M)/W[:,None]).ravel();rl=np.sum((p20-M)*normal,axis=1)/5.0
  # The source focal length and photographer height are priors, not surveyed.
  pri=np.array([(z[5]-1.65)/.25,(z[6]-1)/.0375])
  return np.r_[rg,rl,pri]
 en0=photo['initialEN'];best=None
 lower=[-65,en0[1]-85,math.pi-.95,-.15,-.20,1.30,.92];upper=[35,en0[1]+85,math.pi+.95,1.20,.20,2.0,1.08]
 for e0 in [-40,-20,0,20]:
  for s0 in [en0[1]-30,en0[1],en0[1]+30]:
   for yaw in [2.65,math.pi,3.55]:
    z0=[e0,s0,yaw,.42,0,1.65,1.0]
    fit=least_squares(solve,z0,bounds=(lower,upper),loss='soft_l1',max_nfev=300)
    err=np.sum(solve(fit.x)**2)
    if best is None or err<best[0]:best=(err,fit.x)
 z=best[1];pg=project(G,z,f);p20=project(G+np.array([0,24,0]),z,f);er=np.linalg.norm(pg-M,axis=1)
 inferred=[];r,u,v=axes(z[2],z[3],z[4])
 for p,corner in zip(photo['cornerLabels'],G):
  target=np.array(p['verticalTop'])
  ff=lambda y:np.linalg.norm(project(corner[None,:]+np.array([0,y,0]),z,f)[0]-target)**2
  yfit=minimize_scalar(ff,bounds=(4,100),method='bounded').x
  inferred.append({'ringIndex':p['ringIndex'],'inferredMarkedEaveHeightM':round(yfit,3),'topPointResidualPx':round(math.sqrt(ff(yfit)),3)})
 # Strict, honest classification: exact photo pose is not established by two-to-three uncertain plan corner labels.
 status='conditional fit' if max(er)<=18 and np.max(np.abs(np.sum((p20-M)*normal,axis=1)))<=12 else 'rejected coarse pose'
 rec={'name':photo['name'],'status':status,'eyeEN':[float(z[0]),float(z[1])],'heightM':float(z[5]),'focalThumbPx':float(f*z[6]),'focalMultiplier':float(z[6]),'yawRad':float(z[2]),'pitchRad':float(z[3]),'rollRad':float(z[4]),'viewDirectionENS':[float(x) for x in v],'upENS':[float(x) for x in u],'markedGroundResidualsPx':[round(x,3) for x in er],'verticalLineResidualPx':[round(float(x),3) for x in np.abs(np.sum((p20-M)*normal,axis=1))],'heightDiagnostics':inferred,'observedLabels':len(M),'calibrationIsSurveyed':False}
 print(json.dumps(rec),flush=True);res.append(rec)
 if a.source:
  src=a.source/(photo['name']+'.jpg')
  if not src.exists():src=a.source.parent/'v3-sources'/(photo['name']+'.jpg')
  im=ImageOps.exif_transpose(Image.open(src)).convert('RGB');im.resize((800,1200)).save(a.out/(photo['name']+'-reference.jpg'),quality=92);im=im.resize((800,1200));d=ImageDraw.Draw(im)
  for i,(p,q,t) in enumerate(zip(pg,M,T)):
   d.line((*q,*t),fill=(255,200,40),width=2);d.line((*p,*p20[i]),fill=(35,255,90),width=2)
   d.ellipse((q[0]-5,q[1]-5,q[0]+5,q[1]+5),outline='yellow',width=2);d.ellipse((p[0]-5,p[1]-5,p[0]+5,p[1]+5),outline='lime',width=2)
  d.rectangle((15,18,780,60),fill=(18,23,29));d.text((24,25),f"Yellow: manually marked edge. Green: projected mapped edge. {status}.",fill='white')
  d.text((24,40),f"Ground residual max {max(er):.1f}px at 800×1200; camera height is prior; not a survey.",fill='white')
  im.save(a.out/(photo['name']+'-calibration.jpg'),quality=93)
(a.out/'heritage-camera-calibration.json').write_text(json.dumps({'schema':1,'photoFrame':[800,1200],'classification':'bounded manual source pose diagnostics, not survey','photos':res},indent=2)+'\n')
