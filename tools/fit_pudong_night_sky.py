"""Fit low-order directional night skyglow from source 2 + 3 sky-only regions.
Source 4 is wholly reserved for evaluation. This is LDR appearance calibration,
not a measured radiometric HDRI or recovered cloud geometry. No sky photo used
as a backdrop. Camera directions are conditional; exposure differences noted.
"""
from pathlib import Path
import numpy as np,json,argparse
from PIL import Image,ImageDraw
from scipy.optimize import least_squares
ap=argparse.ArgumentParser();ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--camera-dir',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
poly={
 2:[[(2,2),(375,2),(360,210),(341,340),(295,397),(146,375),(2,425)],
    [(427,2),(948,2),(948,168),(940,263),(833,306),(674,345),(448,350)],
    [(1015,2),(1197,2),(1197,340),(1110,345),(1040,218)]],
 3:[[(2,2),(705,2),(705,295),(615,335),(450,350),(300,373),(2,380)],
    [(741,2),(812,2),(810,195),(766,270),(741,280)],[(900,2),(1197,2),(1197,260),(1070,275),(924,270)]],
 4:[[(2,2),(662,2),(662,214),(568,231),(370,248),(2,270)],[(710,2),(909,2),(904,180),(733,185)],[(990,2),(1197,2),(1197,290),(1035,275)]]
}
# Three.js RRT/ODT inverse, output-space sRGB to approximate linear scene color.
Mi=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]])
Mo=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
def srgb_lin(x):x=np.asarray(x);return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def lin_srgb(x):x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def inv_aces(x):
 q=np.clip(srgb_lin(x)@np.linalg.inv(Mo).T,1e-5,.96)
 aa=1-q*.983729;bb=.0245786-q*.432951;cc=-.000090537-q*.238081
 y=(-bb+np.sqrt(bb*bb-4*aa*cc))/(2*aa)
 return np.maximum(y@np.linalg.inv(Mi).T*.6/1.10,1e-5)
def aces(x):
 v=(x*(1.10/.6))@Mi.T;q=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return lin_srgb(q@Mo.T)
def samples(n):
 c=json.loads((a.camera_dir/f'view{n}-camera.json').read_text());w,h=c['width'],c['height']
 im=Image.open(next(a.sources.glob(f'*({n}).jpg'))).convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
 mask=Image.new('L',(w,h));dr=ImageDraw.Draw(mask)
 for p in poly[n]:dr.polygon(p,fill=255)
 yy,xx=np.mgrid[:h:7,:w:7];m=np.asarray(mask)[yy,xx]>0;xx=xx[m];yy=yy[m]
 cx,cy=c['centre'];f=c['focal'];k=c['radialUnapplied'];xd=(xx-cx)/f;yd=(yy-cy)/f;xu=xd.copy();yu=yd.copy()
 for _ in range(7):
  t=1+k*(xu*xu+yu*yu);xu=xd/t;yu=yd/t
 R=np.array(c['rotationWorldToCamera'])
 d=np.column_stack([xu,yu,np.ones(len(xu))])@R;d/=np.linalg.norm(d,axis=1)[:,None]
 elev=np.arcsin(d[:,1]);az=np.arctan2(d[:,0],d[:,2]);rgb=np.asarray(im)[yy,xx]/255
 ok=(elev>0.01)&(elev<1.1);return az[ok],elev[ok],rgb[ok]
def basis(az,elev):
 # fit on observed low/mid elevation directions and constrain high extrapolation.
 e=np.clip(elev,.04,.77);return np.column_stack([np.ones(len(e)),e,e*e,np.sin(az),np.cos(az),e*np.sin(az),e*np.cos(az)])
def old(az,e):
 def smooth(a,b,z):v=np.clip((z-a)/(b-a),0,1);return v*v*(3-2*v)
 e=np.clip(e/.55,0,1);low,mid,top=srgb_lin(np.array([[105,94,91],[83,71,57],[48,48,47]])/255);c=low+(mid-low)*smooth(0,.42,e)[:,None];c=c+(top-c)*smooth(.35,1,e)[:,None];return c
sets={n:samples(n) for n in (2,3,4)}
# #3 and #2 differ in exposure and lens. An independent zero-centered train
# offset absorbs the gross exposure difference; use source #2 appearance base.
xs=[];ys=[]
for n in (2,3):
 az,e,r=sets[n];X=basis(az,e);xs.append(np.column_stack([X,np.full(len(e),1.0 if n==3 else 0.)]));ys.append(inv_aces(r))
X=np.concatenate(xs);Y=np.concatenate(ys)
# Ridge regularization keeps the sparsely observed directional polynomial bounded.
ridge=np.diag([0,5,8,7,7,7,7,5]);coef=[]
for i in range(3):
 res=least_squares(lambda q:np.r_[X@q-Y[:,i],ridge@q],np.linalg.lstsq(X,Y[:,i],rcond=None)[0],loss='soft_l1',f_scale=.008,max_nfev=200)
 coef.append(res.x)
coef=np.array(coef).T;A=coef[:7];offset=coef[7]
def pred(az,e):return np.clip(basis(az,e)@A,.009,.35)
metrics={}
for n,(az,e,r) in sets.items():
 t=aces(pred(az,e)+(offset if n==3 else 0));p=aces(old(az,e));metrics[n]={'samples':len(e),'baselineLDR_RGB_MAE':float(np.mean(np.abs(p-r))),'candidateLDR_RGB_MAE':float(np.mean(np.abs(t-r))),'observedElevationDegrees':[round(float(np.degrees(e.min())),1),round(float(np.degrees(e.max())),1)]}
 metrics[n]['source3ExposureCandidateLDR_RGB_MAE']=float(np.mean(np.abs(aces(np.clip(pred(az,e)+offset,.009,.35))-r)))
 print(n,metrics[n])
r3=inv_aces(sets[3][2])-(pred(sets[3][0],sets[3][1])+offset);cloud=float(np.median(np.abs(r3@np.array([.2126,.7152,.0722])))*1.4826)
data={'scope':'LDR sky-only fit source 2+3, source 4 held out, conditional directions. Source3 exposure offset fitted separately; no direct image texture.','coeff':A.tolist(),'source3ExposureOffset':offset.tolist(),'cloudAmplitude':cloud,'quality':metrics}
a.out.write_text(json.dumps(data,indent=2)+'\n')
