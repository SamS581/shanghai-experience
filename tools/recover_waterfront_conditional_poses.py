"""Recover exact prior conditional cameras from committed V4 framebuffer camera
quaternions and the frozen model-coordinate corner projections. This does
not newly calibrate a photo or claim survey accuracy."""
import argparse,json,math,numpy as np
from pathlib import Path
from scipy.spatial.transform import Rotation
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(exist_ok=True,parents=True)
fit=json.load(open('reference/pudong-vent-tower-v4-fit.json'));v=json.load(open('reference/pudong-vent-tower-v4-conditional-verification.json'))['candidate']['views'];fr=json.load(open('reference/bund-frame.json'));ae,as_=fr['frame']['anchorEN']
t=fit['fit'];q=fit['horizontalFrame'];center=np.array(q['center']);E=np.array(q['u']);S=np.array(q['v']);P=[]
for y in [t['hi'],t['lo']]:
 for x,z in [(t['xmax'],t['zmin']),(t['xmin'],t['zmin']),(t['xmin'],t['zmax'])]:
  en=center+E*x+S*z;P.append([en[0],y-1.97,en[1]])
P=np.array(P);out={}
for name,wh in [('day',(1500,668)),('night2',(1200,749))]:
 d=v['conditional-20260417-'+name];x,y,z=d['camera'];C=np.array([ae-x,y-1.97,as_-320-z]);B=Rotation.from_quat(d['quaternion']).as_matrix()
 X=np.diag([-1,1,-1]);R=np.stack([X@B[:,0],-X@B[:,1],-X@B[:,2]])
 f=wh[1]/(2*math.tan(math.radians(d['fov']/2)));raw=(P-C)@R.T;uv=raw[:,:2]/raw[:,2:]*f
 target=np.array(fit['dayProjection' if name=='day' else 'nightProjection']);cs=target-uv;c=cs.mean(0)
 err=np.max(np.abs(cs-c));assert err<1e-8,err
 out[name]={'cameraSourceENY':C.tolist(),'rotationWorldToCamera':R.tolist(),'focal':f,'centre':c.tolist(),'width':wh[0],'height':wh[1],'recoveryMaxProjectionPx':err};print(name,c,err)
(a.out/'geotagged-day-audit.json').write_text(json.dumps({'variants':{'architecture':out['day']}},indent=2))
(a.out/'source-pose-study-v3-report.json').write_text(json.dumps({'views':{'multi-view2':{'camera':out['night2']}}},indent=2))
