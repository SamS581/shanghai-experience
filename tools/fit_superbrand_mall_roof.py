"""Fit visible roof elevations of mapped Super Brand Mall from the same
source-conditioned daylight camera, not an independent survey. Only exposed
roof segments are marked; the hidden interior/back remains inferred."""
from pathlib import Path
import argparse,json,numpy as np
from scipy.optimize import least_squares
p=argparse.ArgumentParser();p.add_argument('--day-pose',type=Path,required=True);p.add_argument('--frame',type=Path,default=Path('reference/bund-frame.json'));p.add_argument('--out',type=Path,required=True);a=p.parse_args()
B=json.load(open(a.frame));P=np.array(next(q for q in B['context'] if q['id']=='40779113')['ring']);cam=json.load(open(a.day_pose))['variants']['architecture'];C=np.array(cam['cameraSourceENY']);R=np.array(cam['rotationWorldToCamera'])
def project(points):
 d=(np.array(points)-C)@R.T;return d[:,:2]/d[:,2:]*cam['focal']+cam['centre']
# Marks on native high-resolution crop, displayed 1250x638 from x4500..5930,y2540..3270.
def mark(m):
 return (np.array(m)*[1430/1250,730/638]+[4500,2540])*[1500/8192,668/3645]
def curve(paths,s):
 seg=np.linalg.norm(np.diff(paths,axis=0),axis=1);cum=np.r_[0,np.cumsum(seg)];u=s*cum[-1];return np.column_stack([np.interp(u,cum,paths[:,0]),np.interp(u,cum,paths[:,1])])
groups=[
 ('north_blue_roof',[4,5,6],[(65,281),(145,288),(225,294),(294,300)]),
 ('curved_terracotta_roof',[6,7,8,9,10],[(339,266),(365,264),(390,260),(411,258)]),
 ('south_blue_roof',[17,18,19,20,21,22],[(762,314),(843,321),(930,326),(1000,333)])
]
out={}
for name,ids,m in groups:
 paths=P[ids];target=mark(m);ts=np.linspace(.05,.95,len(m))
 def calc(t):
  h=t[0];xy=curve(paths,t[1:]);return project(np.column_stack([xy[:,0],np.full(len(xy),h-1.97),xy[:,1]]))
 fit=least_squares(lambda t:(calc(t)-target).ravel(),np.r_[55,ts],bounds=(np.r_[35,np.zeros(len(m))],np.r_[72,np.ones(len(m))]),max_nfev=3000)
 pred=calc(fit.x);err=np.linalg.norm(pred-target,axis=1)
 out[name]={'pathIndices':ids,'sourceMarks':target.tolist(),'projection':pred.tolist(),'heightWorldM':float(fit.x[0]),'sourceResidualPx':err.tolist(),'medianPx':float(np.median(err)),'pathPositions':fit.x[1:].tolist()}
 print(name,'height',fit.x[0],'residual',err.round(2),'path',fit.x[1:].round(3))
a.out.parent.mkdir(parents=True,exist_ok=True)
a.out.write_text(json.dumps({'id':'40779113','source':'DvTor8303 2026 day CC0; same conditional source, not a heldout or surveyed roof','sourceCrop':[4500,2540,5930,3270],'groups':out},indent=2)+'\n')
