"""Fit visible white glass-framed podium adjacent to MAP ventilation tower.
Conditional day fit; separate night image uses a local affine registration
fitted only to neighboring V4 sign corners, never the podium itself."""
import argparse,json,numpy as np
from pathlib import Path
from scipy.optimize import least_squares
p=argparse.ArgumentParser();p.add_argument('--day-pose',type=Path,required=True);p.add_argument('--night-pose',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
F=json.load(open('reference/bund-frame.json'));r=np.array(next(q for q in F['context'] if q['id']=='165166871')['ring']);vent=json.load(open('reference/pudong-vent-tower-v4-fit.json'))
day=json.load(open(a.day_pose))['variants']['architecture'];night=json.load(open(a.night_pose))['views']['multi-view2']['camera']
U=(r[1]-r[0]);U/=np.linalg.norm(U);V=(r[5]-r[0]);V/=np.linalg.norm(V);V-=U*(U@V);V/=np.linalg.norm(V)
def proj(P,p):
 R=np.array(p['rotationWorldToCamera']);C=np.array(p['cameraSourceENY']);d=(np.array(P)-C)@R.T;return d[:,:2]/d[:,2:]*p['focal']+p['centre']
def P(u,v,h):
 E=r[0]+u*U+v*V;return [E[0],h-1.97,E[1]]
D=(np.array([[590,294],[728,303],[860,309]])/2+[5100,2880])*[1500/8192,668/3645]
def corners(t):
 u,v,w,d,h=t;return [P(u,v+d,h),P(u,v,h),P(u+w,v,h)]
fit=least_squares(lambda t:(proj(corners(t),day)-D).ravel(),[0,1.1,12,8,26],bounds=([0,0,8,5,20],[4,6,18,16,34]),max_nfev=2000)
pd=proj(corners(fit.x),day);dErr=np.linalg.norm(pd-D,axis=1)
# Independent source2 local plane registration anchored exclusively on neighboring V4 sign.
A=np.array(vent['nightProjection']);B=np.array(vent['nightMarks']);M=np.linalg.lstsq(np.c_[A,np.ones(len(A))],B,rcond=None)[0];affErr=np.linalg.norm(np.c_[A,np.ones(len(A))]@M-B,axis=1)
N=(np.array([[484,124],[570,126],[670,136]])*2+[5500,3500])*[1200/8192,749/5114];pn=proj(corners(fit.x),night);pnLocal=np.c_[pn,np.ones(3)]@M;nErr=np.linalg.norm(pnLocal-N,axis=1)
# Source-visible low wing roof near outer original footprint boundaries.
# x positions may be partly hidden by ventilation tower; solve y only on
# interpolated path, report x error rather than drift location.
lowD=(np.array([[375,368],[947,374]])/2+[5100,2880])*[1500/8192,668/3645]
lowFit=least_squares(lambda t:(proj([[r[2,0],t[0]-1.97,r[2,1]],[r[1,0],t[0]-1.97,r[1,1]]],day)[:,1]-lowD[:,1]),[21.5],bounds=([12],[28])).x[0]
lowP=proj([[r[2,0],lowFit-1.97,r[2,1]],[r[1,0],lowFit-1.97,r[1,1]]],day)
out={'id':'165166871','identity':'unnamed mapped podium immediately south of MAP ventilation sign tower; apparent physical match, no business/name inferred','fit':dict(zip(['u0','v0','width','depth','hi'],fit.x.tolist())),'lowRoofWorldM':float(lowFit),'dayMarks':D.tolist(),'dayProjection':pd.tolist(),'dayResidualPx':dErr.tolist(),'nightLocalMarks':N.tolist(),'nightUnalignedProjection':pn.tolist(),'nightLocalProjection':pnLocal.tolist(),'nightLocalResidualPx':nErr.tolist(),'nightLocalAffineOnlyVentRegistrationResidualPx':affErr.tolist(),'lowDayMarks':lowD.tolist(),'lowDayProjection':lowP.tolist(),'notes':'Conditional day fit. Night local affine registration uses only V4 sign, not podium, is local appearance/position corroboration, not calibrated stereo/survey. Unknown full rear elevation. Preserve 165166858.'}
a.out.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
