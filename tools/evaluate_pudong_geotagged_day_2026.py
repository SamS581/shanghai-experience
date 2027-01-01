"""Independent 2026 geotagged daylight geometry audit. CC0
DvTor8303, Pudong Skyline from The Bund 20260417.jpg. Reference only, not embedded.
Image has real GPS position, but no verified heading, and edited crop and vertical datum unknown.
Fix horizontal geotag; fit pose using Pearl/SWFC; reserve Shanghai/Jin Mao.
"""
from pathlib import Path
import json,hashlib,numpy as np,math,argparse
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--candidate',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--tight-heading',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=='e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb'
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
mark={'pearl_tip':[472,50],'pearl_small':[468,181],'pearl_upper':[464,265],'pearl_lower':[455,469],'swfc_roof':[846,303],'swfc_aperture':[843,323],'shanghai_roof':[949,188],'jinmao_tip':[834,330]}
keys=list(mark);anchors=keys[:6];target=np.array(list(mark.values()))
fixedE=(121.486131-121.48613)*111320*math.cos(math.radians(31.2397));fixedS=(31.2397-31.241489)*111125
# Only a broad prior for the edited 8192 by 3645 wide phone frame.
priorYaw=90
fprior=850
def camera(q):
 y,yaw,pitch,roll,fmul,dx,dy,k=q;ya,pi,ro=np.deg2rad([yaw,pitch,roll]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);r=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(fw,r)
 if down[1]>0:down=-down
 r,down=r*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-r*np.sin(ro)
 return np.array([fixedE,y,fixedS]),np.stack([r,down,fw]),fprior*fmul,np.array([750+dx,334+dy]),k
def project(q,P):
 C,R,f,c,k=camera(q);p=(np.array([P[key] for key in keys])-C)@R.T;uv=p[:,:2]/p[:,2,None];return uv*(1+k*np.sum(uv**2,axis=1)[:,None])*f+c
result={'source':'DvTor8303 CC0; https://commons.wikimedia.org/wiki/File:Pudong_Skyline_from_The_Bund_20260417.jpg','fixedGPS_EN':[fixedE,fixedS],'headingTrueNorth':None,'focalPrior_px':fprior,'notes':'Vertical datum/crop and heading unknown. Fixed horizontal coordinates; six anchors, two reserve landmarks. Manual rough marks (Jin Mao partly occluded), no exact survey.','variants':{}}
for name,P in [('prior',P0),('architecture',P1)]:
 def residual(q):
  e=(project(q,P)[:6]-target[:6]).ravel();y,yaw,pi,ro,ff,dx,dy,k=q
  return np.r_[e,(yaw-priorYaw)/(3. if a.tight_heading else 15.),(y-.5)/3.,(ff-1)*13,dx/120,dy/90,k/.05]
 lo=[-3,priorYaw-40,-16,-7,.65,-250,-150,-.12];hi=[9,priorYaw+40,28,7,1.45,250,150,.12]
 if a.tight_heading:lo=[-3,priorYaw-15,-16,-7,.80,-80,-80,-.08];hi=[7,priorYaw+15,28,7,1.20,80,80,.08]
 r=least_squares(residual,[0,priorYaw,7,0,1,0,0,0],bounds=(lo,hi),loss='soft_l1',max_nfev=1000)
 pred=project(r.x,P);err=np.linalg.norm(pred-target,axis=1);C,R,f,c,k=camera(r.x)
 rec={'cameraSourceENY':C.tolist(),'rotationWorldToCamera':R.tolist(),'focal':f,'centre':c.tolist(),'width':1500,'height':668,'radialUnapplied':k,'pose':r.x.tolist(),'anchorErrors':err[:6].tolist(),'reservedErrors':err[6:].tolist(),'marks':mark,'predicted':pred.tolist()}
 result['variants'][name]=rec;print(name,np.round(err,2),'held',np.round(err[6:],2), 'pose',np.round(r.x,3))
 im=Image.open(a.source).convert('RGB').resize((1500,668));d=ImageDraw.Draw(im)
 for key,p,guess in zip(keys,target,pred):
  x,y=p;u,v=guess;color='cyan' if key in anchors else 'yellow';d.ellipse((x-3,y-3,x+3,y+3),outline=color,width=2);d.line((x,y,u,v),fill='red',width=2);d.text((x+7,y),key,fill=color)
 im.save(a.out/f'{name}-day-mark-overlay.jpg',quality=94)
(a.out/'geotagged-day-audit.json').write_text(json.dumps(result,indent=2)+'\n')
