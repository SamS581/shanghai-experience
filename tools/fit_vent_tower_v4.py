"""Fit MAP ventilation sign enclosure geometry using existing conditional day camera.
Not a surveyed registration. Night source has a substantial conditional pose residual
so only its visual shape/material evidence is used, not its location.
"""
import argparse,json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
p=argparse.ArgumentParser();p.add_argument('--day-pose',type=Path,required=True);p.add_argument('--night-pose',type=Path,required=True);p.add_argument('--frame',type=Path,default=Path('reference/bund-frame.json'));p.add_argument('--out',type=Path,required=True);a=p.parse_args()
q=next(q for q in json.load(open(a.frame))['context'] if q['id']=='165166855')
R=np.array(q['ring']);c=np.mean(R,axis=0);e=R[1]-R[0];e=e/np.linalg.norm(e);v=np.array([-e[1],e[0]])
day=json.load(open(a.day_pose))['variants']['architecture'];night=json.load(open(a.night_pose))['views']['multi-view2']['camera']
def project(P,p):
 C=np.array(p['cameraSourceENY']);Q=np.array(p['rotationWorldToCamera']);D=Q@(P-C);return np.array(p['centre'])+p['focal']*D[:2]/D[2]
def points(t):
 x0,x1,z0,z1,lo,hi=t;out=[]
 for y in [hi,lo]:
  for x,z in [(x1,z0),(x0,z0),(x0,z1)]:
   P=c+x*e+z*v;out.append(np.array([P[0],y-1.97,P[1]]))
 return np.array(out)
D=np.array([[224,134],[474,122],[591,140],[225,282],[475,284],[594,291]])+np.array([4750,2600])
D=D*np.array([1500/8192,668/3645])
t=least_squares(lambda t:(np.array([project(P,day) for P in points(t)])-D).ravel(),[-14,14,-16,16,39,55],bounds=([-17,10,-23,10,30,45],[-8,17,-8,17,45,65])).x
Q=np.array([project(P,day) for P in points(t)]);err=np.linalg.norm(Q-D,axis=1)
N=np.array([[116,124],[444,74],[673,126],[125,335],[458,302],[688,337]])*np.array([1300/839,1240/800])+np.array([5200,2900]);N=N*np.array([1200/8192,749/5114])
nightQ=np.array([project(P,night) for P in points(t)]);nightErr=np.linalg.norm(nightQ-N,axis=1)
result={'id':'165166855','sourceRole':'day conditional fit, night shape and material reference only','fit':dict(zip(['xmin','xmax','zmin','zmax','lo','hi'],t.tolist())),'dayMarks':D.tolist(),'dayProjection':Q.tolist(),'dayResidualPx':err.tolist(),'dayMedianResidualPx':float(np.median(err)),'nightMarks':N.tolist(),'nightProjection':nightQ.tolist(),'nightResidualPx':nightErr.tolist(),'nightMedianResidualPx':float(np.median(nightErr)),'nightLocationValidation':'FAIL: conditional source2 pose not suitable for exact local triangulation; no geometry drift to fit it','horizontalFrame':{'center':c.tolist(),'u':e.tolist(),'v':v.tolist()}}
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(result,indent=2)+'\n');print(result['fit'],result['dayMedianResidualPx'],result['nightMedianResidualPx'])
