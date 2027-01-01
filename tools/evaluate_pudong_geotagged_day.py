"""Independent 2024 geotagged daylight geometry audit. CC BY 4.0
Quintin Soloviev, Shanghai, China skyline.jpg. Reference only, not embedded.
Image has real GPS time/heading, but edited crop and vertical datum unknown.
Fix horizontal geotag; fit pose using Pearl/SWFC; reserve Shanghai/Jin Mao.
"""
from pathlib import Path
import json,hashlib,numpy as np,math,argparse
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--candidate',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--tight-heading',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=='538e9384e2aacfc4c462005c0e876a6b06bf94fdce41c5ba8717f91c5bd38d6c'
source=json.loads(a.candidate.read_text());ax={k:v['candidate'] for k,v in source['axes'].items()};old={k:v['prior'] for k,v in source['axes'].items()}
P0={'pearl_tip':[883.489,451.18373,-251.699], 'pearl_small':[883.489,339.5,-251.699], 'pearl_upper':[883.489,273.0,-251.699], 'pearl_lower':[883.489,95.19,-251.699],'swfc_roof':[1647.06,498.84,341.48], 'swfc_aperture':[1651.69,463.88,340.18], 'shanghai_roof':[1449.26,639.62,453.85], 'jinmao_tip':[1520.49,428.97,269.69]}
def trans(x,id,rot=0,hs=1,scale=1):
 ex,ey=x[0]-old[id][0],x[2]-old[id][1];r=math.radians(rot);p=ax[id]
 y=-4+(x[1]+4)*hs
 if id=='40778038':y=x[1] if x[1]<=294 else 294+(x[1]-294)*(346.5-294)/(339.5-294) if x[1]<=339.5 else 346.5+(x[1]-339.5)*(464-346.5)/(451.18373-339.5)
 return [p[0]+scale*(math.cos(r)*ex-math.sin(r)*ey),y,p[1]+scale*(math.sin(r)*ex+math.cos(r)*ey)]
P1={}
for k,x in P0.items():
 if k.startswith('pearl'):P1[k]=trans(x,'40778038',51.7)
 elif k.startswith('swfc'):P1[k]=trans(x,'10691100',27.4,492/(498.841405+4),58/59.4)
 elif k=='jinmao_tip':P1[k]=trans(x,'376075961',0,420.5/(428.97165+4))
 else:P1[k]=[ax['165792123'][0],620-4,ax['165792123'][1]]
mark={'pearl_tip':[214,121],'pearl_small':[213,238],'pearl_upper':[212,307],'pearl_lower':[211,485],'swfc_roof':[793,286],'swfc_aperture':[794,305],'shanghai_roof':[876,139],'jinmao_tip':[747,306]}
keys=list(mark);anchors=keys[:6];target=np.array(list(mark.values()))
# Exact GPS image heading is true north clockwise; source frame uses +south axis.
fixedE=(121.487136-121.48613)*111320*math.cos(math.radians(31.2397));fixedS=(31.2397-31.236828)*111125;priorYaw=180-102.84992987377
# EXIF 24mm equivalent before cropping: 5712x4284 raw to 5319x3546 delivered,
# use 24/36*1200*5712/5319 with modest permitted crop uncertainty.
fprior=24/36*1200*5712/5319
def camera(q):
 y,yaw,pitch,roll,fmul,dx,dy,k=q;ya,pi,ro=np.deg2rad([yaw,pitch,roll]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);r=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(fw,r)
 if down[1]>0:down=-down
 r,down=r*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-r*np.sin(ro)
 return np.array([fixedE,y,fixedS]),np.stack([r,down,fw]),fprior*fmul,np.array([600+dx,400+dy]),k
def project(q,P):
 C,R,f,c,k=camera(q);p=(np.array([P[key] for key in keys])-C)@R.T;uv=p[:,:2]/p[:,2,None];return uv*(1+k*np.sum(uv**2,axis=1)[:,None])*f+c
result={'source':'Quintin Soloviev CC BY 4.0; https://commons.wikimedia.org/wiki/File:Shanghai,_China_skyline.jpg','fixedGPS_EN':[fixedE,fixedS],'headingTrueNorth':102.84992987377,'focalPrior_px':fprior,'notes':'vertical datum/crop and heading uncertain; tight EXIF heading fit failed at bounds. Relaxed heading +/-40 degrees with a soft 15-degree prior. Fixed horizontal coordinates; six pose anchors, two reserve landmarks. Manual rough marks, no exact survey.','variants':{}}
for name,P in [('prior',P0),('architecture',P1)]:
 def residual(q):
  e=(project(q,P)[:6]-target[:6]).ravel();y,yaw,pi,ro,ff,dx,dy,k=q
  return np.r_[e,(yaw-priorYaw)/(3. if a.tight_heading else 15.),(y-.5)/3.,(ff-1)*13,dx/35,dy/35,k/.04]
 lo=[-3,priorYaw-40,-16,-7,.80,-100,-100,-.08];hi=[9,priorYaw+40,28,7,1.20,100,100,.08]
 if a.tight_heading:lo=[-3,priorYaw-15,-16,-7,.80,-80,-80,-.08];hi=[7,priorYaw+15,28,7,1.20,80,80,.08]
 r=least_squares(residual,[0,priorYaw,7,0,1,0,0,0],bounds=(lo,hi),loss='soft_l1',max_nfev=1000)
 pred=project(r.x,P);err=np.linalg.norm(pred-target,axis=1);C,R,f,c,k=camera(r.x)
 rec={'cameraSourceENY':C.tolist(),'rotationWorldToCamera':R.tolist(),'focal':f,'centre':c.tolist(),'width':1200,'height':800,'radialUnapplied':k,'pose':r.x.tolist(),'anchorErrors':err[:6].tolist(),'reservedErrors':err[6:].tolist(),'marks':mark,'predicted':pred.tolist()}
 result['variants'][name]=rec;print(name,np.round(err,2),'held',np.round(err[6:],2), 'pose',np.round(r.x,3))
 im=Image.open(a.source).convert('RGB').resize((1200,800));d=ImageDraw.Draw(im)
 for key,p,guess in zip(keys,target,pred):
  x,y=p;u,v=guess;color='cyan' if key in anchors else 'yellow';d.ellipse((x-3,y-3,x+3,y+3),outline=color,width=2);d.line((x,y,u,v),fill='red',width=2);d.text((x+7,y),key,fill=color)
 im.save(a.out/f'{name}-day-mark-overlay.jpg',quality=94)
(a.out/'geotagged-day-audit.json').write_text(json.dumps(result,indent=2)+'\n')
