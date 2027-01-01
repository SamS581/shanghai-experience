"""CPU calibration of independently geotagged skyline photos. Only native non-IFC landmark points fit poses; IFC target marks reserved. No image embedded."""
import argparse,json,math,hashlib
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--refs',required=True,type=Path);ap.add_argument('--anchors',required=True,type=Path);ap.add_argument('--native',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
J=json.loads(a.anchors.read_text());native=json.loads(a.native.read_text());P={x['name']:np.array(x['center'])[[0,2,1]] for x in J['pearlSegments']};
for key,n in [('swfc','SWFC blue silver glass'),('jinmao','Jin Mao stainless steel'),('shanghai','Shanghai Tower parametric curtain wall'),('mirae','Mirae curved glass upper trial'),('aurora','Aurora curved gold glass'),('citi','East corner silver glazing')]:P[key]=np.array(J['groups'][n]['topMedian'])[[0,2,1]]
# Approximate roof center across observable glass, not a sharp corner.
# Map center of Shanghai top differs from native maximum corner; use top point
# and reserve it; exact native top shape is an earlier approximate design.
D=[
 dict(name='day2026cc0',file='cc0-day-reference-only.jpg',sha='e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb',w=1500,h=667,gps=[31.241489,121.486131],f0=972,yaw0=78,marks={'tip':[472,50],'capsule':[468,182],'upper':[464,265],'lower':[455,469],'swfc':[846,302],'shanghai':[949,188],'mirae':[1004,405],'aurora':[1118,400],'citi':[1152,412]},role='train'),
 dict(name='day2024ccby',file='ccby-day2024-reference-only.jpg',sha='538e9384e2aacfc4c462005c0e876a6b06bf94fdce41c5ba8717f91c5bd38d6c',w=1500,h=1000,gps=[31.236828,121.487136],f0=1074,yaw0=77,marks={'tip':[268,151],'capsule':[266,296],'upper':[266,385],'lower':[265,606],'swfc':[993,359],'jinmao':[933,382],'shanghai':[1097,173],'mirae':[897,473],'aurora':[1041,450],'citi':[1134,463]},role='train'),
 dict(name='day2023ccby',file='ccby-day2023-reference-only.jpg',sha='d5678bfce9a00054d166109c7bc687c5c16dc1d774813afcd9a7c009f9231207',w=1500,h=719,gps=[31.242744,121.486636],f0=1000,yaw0=82,marks={'tip':[559,83],'capsule':[554,210],'upper':[551,288],'lower':[540,503],'swfc':[846,333],'shanghai':[951,223],'mirae':[1068,437],'aurora':[1188,433],'citi':[1223,457]},role='holdout'),
 dict(name='day2026poland',file='ccbypoland-day2026-reference-only.jpg',sha='36f521b0ebe1fa35e349daf6a9cc6621d665ccf233b1e8709e4c27233c3eb1ea',w=1333,h=1000,gps=[31.240433,121.486380],f0=930,yaw0=84,marks={'tip':[441,182],'capsule':[438,305],'upper':[436,378],'lower':[433,575],'swfc':[860,390],'shanghai':[959,267],'mirae':[987,487],'aurora':[1110,475],'citi':[1159,486]},role='holdout')]
# PEARL centre height estimates vary by native geometry; use source-derived
# original geometry, not target corrections. Low outlier risk because multiple
# landmarks have clear independent silhouette geometry.
TRAIN=['tip','capsule','upper','lower','swfc','mirae','aurora','citi']
# q=(yaw,pitch,roll,fmul,dx,dy,k,cy,geoE,geoS). Source intrinsics bounded;
# actual published EXIF crop unknown, geotag offsets conditional ±15m.
def camera(q,v):
 yaw,pi,ro,ff,dx,dy,k,Y,gx,gz=q;ya,pi,ro=np.deg2rad([yaw,pi,ro]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);rr=np.array([-np.cos(ya),0,np.sin(ya)]);dd=np.cross(fw,rr);dd=dd if dd[1]<0 else -dd;R=np.stack([rr*np.cos(ro)+dd*np.sin(ro),dd*np.cos(ro)-rr*np.sin(ro),fw]);lat,lon=v['gps'];C=np.array([(lon-121.48613)*111320*math.cos(math.radians(31.2397))+gx,Y,(31.2397-lat)*111125+gz]);return C,R,v['f0']*ff,np.array([v['w']/2+dx,v['h']/2+dy]),k
def proj(q,v,X):
 C,R,f,c,k=camera(q,v);M=(np.array(X)-C)@R.T;uv=M[:,:2]/M[:,2,None];return c+f*uv*(1+k*np.sum(uv**2,axis=1)[:,None])
def fit(v,keys):
 X=np.array([P[k] for k in keys]);Y=np.array([v['marks'][k] for k in keys]);weights=np.array([1. if k in ['tip','capsule','upper','lower'] else .75 for k in keys]);
 def res(q):
  e=(proj(q,v,X)-Y)*weights[:,None];return np.r_[e.ravel(),(q[0]-v['yaw0'])/15,q[2]/2,(q[3]-1)*12,q[4]/80,q[5]/60,q[6]/.045,(q[7]-3)/4,q[8]/12,q[9]/12]
 lo=[v['yaw0']-30,-20,-6,.70,-180,-100,-.10,-3,-15,-15];hi=[v['yaw0']+30,30,6,1.35,180,100,.10,12,15,15]; starts=[[v['yaw0']+k,5,0,1,0,0,0,3,0,0] for k in [-8,0,8]];r=min([least_squares(res,x,bounds=(lo,hi),loss='soft_l1',max_nfev=700) for x in starts],key=lambda r:r.cost);return r.x,lo,hi
res=[]
for v in D:
 assert hashlib.sha256((a.refs/v['file']).read_bytes()).hexdigest()==v['sha'];keys=[k for k in TRAIN if k in v['marks']];q,lo,hi=fit(v,keys);allk=list(v['marks']);pred=proj(q,v,[P[k] for k in allk]);err=np.linalg.norm(pred-np.array([v['marks'][k] for k in allk]),axis=1);E={k:float(e) for k,e in zip(allk,err)};loo={}
 for k in ['swfc','mirae','aurora','citi']:
  if k not in keys:continue
  q2,_,_=fit(v,[m for m in keys if m!=k]);loo[k]=float(np.linalg.norm(proj(q2,v,[P[k]])[0]-v['marks'][k]))
 C,R,f,c,k=camera(q,v);bound=[i for i,(l,h) in enumerate(zip(lo,hi)) if min(q[i]-l,h-q[i])<.001*(h-l)];qual=bool(np.median([E[k] for k in keys])<=2.5 and max([E[k] for k in keys])<=6 and np.median(list(loo.values()))<=5 and max(loo.values())<=10 and not bound);rec={**v,'nonIFCAnchorErrorsPx':E,'reservedKeys':[k for k in allk if k not in keys],'leaveOneNonIFCBuildingOutPx':loo,'params':q.tolist(),'boundsHit':bound,'cameraCenter_EYS':C.tolist(),'rotationWorldToCamera':R.tolist(),'focalPx':f,'principalPoint':c.tolist(),'radialK1':k,'qualified':qual}
 # Native flat roof geometry projection only, no target roof adjustment yet.
 im=Image.open(a.refs/v['file']).convert('RGB').resize((v['w'],v['h']));d=ImageDraw.Draw(im)
 for i,m in enumerate(allk):
  x,y=v['marks'][m];u,w=pred[i];col='cyan' if m in keys else 'yellow';d.ellipse((x-3,y-3,x+3,y+3),outline=col,width=2);d.line((x,y,u,w),fill='red',width=2);d.text((x+4,y),m,fill=col)
 for t in native['towers']:
  H=t['grouped']['Distant unobserved bays']['yMax'];pts=proj(q,v,[[e,H,s] for e,s in t['ring']]);d.line([tuple(x) for x in pts]+[tuple(pts[0])],fill='lime',width=2)
 im.save(a.out/(v['name']+'-native-pose-private.jpg'),quality=92);print(v['name'],np.round(q,2),E,loo,'bound',bound,'QUAL',qual,flush=True);res.append(rec)
(a.out/'pose-calibration-v2.json').write_text(json.dumps({'sourceNativeHash':J['sourceHash'],'anchors_EYS':{k:x.tolist() for k,x in P.items()},'threshold':'train median≤2.5px,max≤6px; leave-one-building-out median≤5,max≤10; no fit bound; source independent reserve still reported','views':res},indent=2)+'\n')
