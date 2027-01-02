"""One independent geotagged 2020 drone source, manual landmark coordinates,
no source image required or embedded. Fit nuisance camera to six UNCHANGED
native east facade planar landmarks; compare excluded roof landmarks.
This is source-model registration conditional on approximate map facade, not
calibration of surveyed structure. Freeze input coordinates before fitting.
"""
import numpy as np,json
from scipy.optimize import least_squares
from pathlib import Path
import math
P=Path('private-review/peace-crown-v75')
D=json.loads((P/'native-diagnose.json').read_text())
L=D['L'];cx=L/2;W=.78*L;depth=13.1
# Exact dimensions of displayed source preview (source title and license in docs).
wh=[577,768]
uv=np.array([[238,611],[344,612],[236,560],[347,561],[231,357],[352,359]],float)
X=np.array([[0,0,0],[L,0,0],[0,8.35,0],[L,8.35,0],[0,41.2,0],[L,41.2,0]],float)
# Approximate mapped camera from EXIF lat/lon: drone altitude metadata clearly
# unreliable (reported below sea level); fit y, orientation, f and principal
# point bounded for cropped source. Camera x/z fixed to geotag, not roof fit.
cxg,zg=17.418119019510875,129.7164426730884
def project(P,p):
 y,yaw,pitch,roll,f,px,py=p
 C=np.array([cxg,y,zg]); fw=np.array([math.cos(pitch)*math.sin(yaw),math.sin(pitch),-math.cos(pitch)*math.cos(yaw)])
 r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r)
 # camera right is negative local X when looking inwards; east front source native
 # x runs south-to-north in world, camera right points north; check projection.
 up=np.cross(r,fw)
 rhs=r*math.cos(roll)+up*math.sin(roll);ups=up*math.cos(roll)-r*math.sin(roll)
 d=P-C;Z=d@fw
 return np.c_[px+f*(d@rhs)/Z,py-f*(d@ups)/Z]
# native local X runs south to north; x increasing image left->right (world image north = right).
# Fit with sensible source bounds. Do not fit roof landmarks.
lo=[5,-.4,-.6,-.12,350,wh[0]*.35,wh[1]*.35]
hi=[100,.4,.6,.12,1400,wh[0]*.65,wh[1]*.65]
fit=least_squares(lambda p:(project(X,p)-uv).ravel(),[40,-.05,-.05,0,760,wh[0]/2,wh[1]/2],bounds=(lo,hi),max_nfev=3000)
p=fit.x;controls=project(X,p);err=np.linalg.norm(controls-uv,axis=1)
# Actual source preview clicks, front-only (no inferred invisible returns).
# Bottom and red eaves, top collar, and lantern cap. Primary architect close
# roof photo and separate 2025 ground image corroborate morphology independently.
observed=np.array([[253,280],[333,280],[253,258],[333,259],[281,171],[303,171],[284,129],[299,129]],float)
def shape(hip=58,top=73.05,ratio=.255,old=False,square=False):
 hw=(depth if square else W)/2;hd=depth/2;lan=2.05/2
 a,b=np.array([cx-hw,55,0]),np.array([cx+hw,55,0])
 c,d=np.array([cx-hw,hip,0]),np.array([cx+hw,hip,0])
 if old:
  # Source apex, no vertical skirt/upper collar. At eaves comparison height
  # project actual old hip section, not arbitrary absent endpoint.
  r=(73.05-hip)/(73.05-55);c,d=np.array([cx-hw*r,hip,-hd+hd*r]),np.array([cx+hw*r,hip,-hd+hd*r])
  e,g=np.array([cx,73.05,-hd]),np.array([cx,73.05,-hd])
 else:
  e,g=np.array([cx-hw*ratio,top,-hd+hd*ratio]),np.array([cx+hw*ratio,top,-hd+hd*ratio])
 # Existing native green lantern cap at y75.45.
 i,j=np.array([cx-lan,75.45,-6.65+lan]),np.array([cx+lan,75.45,-6.65+lan])
 return np.stack([a,b,c,d,e,g,i,j])
variants={}
for name,args in [('old',{'old':True}),('PCRT1',{}),('scaledLanternHypothesis',{'top':70.0}),('squareSourceHypothesis',{'square':True}),('squareRoofLower1mHypothesis',{'square':True,'hip':57.2,'top':71.8}),('PCRT2',{'square':True,'hip':58.4,'top':71.0,'ratio':.24})]:
 M=shape(**args);A=project(M,p);e=np.linalg.norm(A-observed,axis=1);variants[name]={'nativeLandmarks':M.tolist(),'projected':A.tolist(),'error':e.tolist(),'mean':float(e.mean()),'median':float(np.median(e)),'topPairMean':float(e[4:6].mean())}
report={'source':'https://commons.wikimedia.org/wiki/File:和平饭店北楼·华懋饭店·上海.jpg','sourceAuthor':'Legolas1024','license':'CC BY-SA 4.0, observation only; no pixels distributed','previewWH':wh,'method':'6 approximate source facade points, fixed geotag x/z; nuisance camera fit on old lower facade only; 8 roof points frozen independently; conditional on mapped native geometry and hand landmark read, not survey','fitParameters':p.tolist(),'controlObserved':uv.tolist(),'controlNative':X.tolist(),'controlProjected':controls.tolist(),'controlError':err.tolist(),'controlMean':float(err.mean()),'roofObserved':observed.tolist(),'variants':variants,'photoRaysIndependentOfRetainedNative':True,'actualBrowser':False}
print(json.dumps(report,indent=2));(P/'camera-registration.json').write_text(json.dumps(report,indent=2)+'\n')
# Second independent ground image from 2025 (CC0, 500×750 preview), fitted
# on unmodified lower front and south chamfer only; no roof observations used.
gwh=[500,750]
gUV=np.array([[298,691],[475,692],[293,584],[473,574],[289,251],[420,246],[222,689],[221,586],[211,252]],float)
gX=np.array([[0,0,0],[L,0,0],[0,8.35,0],[L,8.35,0],[0,41.2,0],[L,41.2,0],[-3.765,0,-2.519],[-3.765,8.35,-2.519],[-3.765,41.2,-2.519]],float)
def groundproject(P,p):
 x,z,y,yaw,pitch,roll,f,px,py=p
 C=np.array([x,y,z]);fw=np.array([math.cos(pitch)*math.sin(yaw),math.sin(pitch),-math.cos(pitch)*math.cos(yaw)])
 r=np.cross(fw,[0,1,0]);r/=np.linalg.norm(r)
 up=np.cross(r,fw);rhs=r*math.cos(roll)+up*math.sin(roll);ups=up*math.cos(roll)-r*math.sin(roll)
 d=P-C;Z=d@fw
 return np.c_[px+f*(d@rhs)/Z,py-f*(d@ups)/Z]
glo=[-120,5,.9,-1.5,-.05,-.2,340,175,262.5];ghi=[8,120,2.4,1.5,1.3,.2,900,325,487.5]
gf=least_squares(lambda p:(groundproject(gX,p)-gUV).ravel(),[-35,40,1.65,.6,.35,0,580,250,375],bounds=(glo,ghi),max_nfev=3000);gp=gf.x
gControl=groundproject(gX,gp);ge=np.linalg.norm(gControl-gUV,axis=1)
# Front and rear-side eave/skirt top; front-right roof eave can be seen as
# corner? Ground image first roof face front from corner left at x298 to x375
# right; y155..183. Roof top front segment x303..317 at y117..124.
# Camera-visible source corner is x=0 z=0. Left side (south roof return) traced
# independently, not inferred hidden back points.
gObserved=np.array([[294,176],[377,197],[297,155],[375,181],[302,119],[318,125],[298,92],[314,96]],float)
gVariants={}
for name,args in [('old',{'old':True}),('PCRT1',{}),('squareSourceHypothesis',{'square':True}),('squareRoofLower1mHypothesis',{'square':True,'hip':57.2,'top':71.8}),('PCRT2',{'square':True,'hip':58.4,'top':71.0,'ratio':.24})]:
 A=groundproject(shape(**args),gp);e=np.linalg.norm(A-gObserved,axis=1);gVariants[name]={'projected':A.tolist(),'error':e.tolist(),'mean':float(e.mean()),'median':float(np.median(e)),'topPairMean':float(e[4:6].mean())}
report['ground']={'source':'https://commons.wikimedia.org/wiki/File:Sassoon_House_20250501.jpg','author':'Suicasmo','license':'CC0','previewWH':gwh,'cameraParameters':gp.tolist(),'controlObserved':gUV.tolist(),'controlProjected':gControl.tolist(),'controlError':ge.tolist(),'controlMean':float(ge.mean()),'roofObserved':gObserved.tolist(),'variants':gVariants,'limitations':'Approximate manual planar and chamfer source points; eye-height prior and focal/orientation bounded, no camera GPS, controls not a surveyed plane; report residual, do not claim absolute fit if constrained.'}
report['selection']='Neither conditional camera is a trustworthy absolute calibration: drone principal point on bound; ground mean exceeds 10px, principal bound and eye height bound. PCRT2 independent ground estimate should not be used to select; preserve both variants optional.'
report['relativeObservedRatios']=[{'source':'2020 geotagged aerial','greenEave':[[253,258],[333,259]],'greenTop':[[281,171],[303,171]],'skirtBottomY':280,'lanternCapY':129},{'source':'2025 ground CC0','greenEave':[[297,155],[375,181]],'greenTop':[[302,119],[318,125]],'skirtBottomY':187,'lanternCapY':94},{'source':'2010 restoration close-up','greenEave':[[200,309],[382,344]],'greenTop':[[238,163],[279,172]],'skirtBottomY':366,'lanternCapY':90}]
for q in report['relativeObservedRatios']:
 E,T=np.array(q['greenEave']),np.array(q['greenTop']);q['projectedTopOverEave']=float(np.linalg.norm(T[1]-T[0])/np.linalg.norm(E[1]-E[0]));q['projectedLanternOverRoofVertical']=float((T[:,1].mean()-q['lanternCapY'])/(q['skirtBottomY']-T[:,1].mean()))
(P/'camera-registration.json').write_text(json.dumps(report,indent=2)+'\n')
print('ground controls',gp,ge,'mean',ge.mean());print('ground roof variant mean',[(k,v['mean'],v['topPairMean']) for k,v in gVariants.items()])
