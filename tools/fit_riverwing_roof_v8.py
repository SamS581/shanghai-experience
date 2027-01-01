"""Conditional day height fit, preserving pre-existing mapped plan. No horizontal pose
or footprint fit. Night is an independent appearance reference, not calibrated geometry."""
import argparse,json,numpy as np
from scipy.optimize import least_squares
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--pose',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
p=json.load(open(a.pose))['variants']['architecture']; C=np.array(p['cameraSourceENY']);R=np.array(p['rotationWorldToCamera']);f=p['focal'];c=np.array(p['centre']);
# Exact existing west wall lower vertices and old inferred upper cap center.
P=np.array([[791.8241510812963,200.79120761742],[745.963254447488,223.9580523087253],[762.5110006555631,256.81714835047455],[808.3718979893713,233.65030371916922]])
cent=P.mean(0)
# Source at 1500x668: three lower cap corners, three upper sloping roof crest corners.
# Only visible outer crest estimated; reference imagery does not expose rear.
marks=np.array([[994.5,474.6],[1039.7,469.6],[1065.8,473.3],[1008.1,462.5],[1036.8,457.9],[1055.8,460.3]])
def proj(q,h):
 X=np.column_stack([q[:,0],np.full(len(q),h-1.97),q[:,1]]);r=(X-C)@R.T;return r[:,:2]/r[:,2:]*f+c
def predict(par):
 y0,y1,shrink=par
 return np.vstack([proj(P[:3],y0),proj(cent+(P[:3]-cent)*shrink,y1)])
fit=least_squares(lambda x:(predict(x)-marks).ravel(),[104.,114.,.65],bounds=([98.,106.,.54],[110.,122.,.87]));uv=predict(fit.x);err=np.linalg.norm(uv-marks,axis=1)
print(fit.x,uv,err); data={'source':'DvTor8303 20260417 CC0, same fitted day camera', 'markResolution':[1500,668], 'sourceMarks':marks.tolist(),'projection':uv.tolist(),'residualPx':err.tolist(),'medianPx':float(np.median(err)),'worldRoofWallTopM':float(fit.x[0]),'worldCrestHeightM':float(fit.x[1]),'crestPlanScale':float(fit.x[2]),'footprintEN':P.tolist(),'oldWorldWallTopM':94.13695747626664,'oldWorldCrestM':102.17443420590317,'caveat':'Horizontal source residual retained; no horizontal map or camera fit; not independent survey.'}
assert np.median(err)<8 and max(err)<11 and fit.x[1]>fit.x[0]+5,err
a.out.write_text(json.dumps(data,indent=2))
