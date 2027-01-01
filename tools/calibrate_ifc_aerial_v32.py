"""Independent elevated Shanghai Tower photo camera fit. IFC tower pixels excluded from fit. Source shoreline and native Pearl features; preserve held-out independent marks."""
import argparse,json,math,hashlib
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from PIL import Image,ImageOps,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--refs',required=True,type=Path);ap.add_argument('--anchors',required=True,type=Path);ap.add_argument('--native',required=True,type=Path);ap.add_argument('--water',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
J=json.loads(a.anchors.read_text());native=json.loads(a.native.read_text());rows=np.array(json.loads(a.water.read_text())['rows']);P={x['name']:np.array(x['center'])[[0,2,1]] for x in J['pearlSegments']};
for key,n in [('mirae','Mirae curved glass upper trial'),('aurora','Aurora curved gold glass')]:P[key]=np.array(J['groups'][n]['topMedian'])[[0,2,1]]
# Use actual roof polygon centroid (not a single top-edge vertex) as the non-IFC roof anchor. Native Mirae exact radius ring and map area centroid for Aurora.
P['mirae']=np.array([910.18761126,178.53046313745,280.05760187]);P['aurora']=np.array([869.69244015,183.49478699987,351.56935646]);
source=a.refs/'ccby-aerial-shanghai2016-reference-only.jpg';assert hashlib.sha256(source.read_bytes()).hexdigest()=='6cea24f0e67ba9a9d10fcc68c5fc90daf13c7637b7171b752742e43111821cde'
# EXIF orientation3 must be applied (image upside down otherwise).
W,H=1333,1000;mark={'tip':[1167,270],'capsule':[1157,436],'upper':[1150,531],'lower':[1135,748],'mirae':[537,879],'aurora':[340,890]};train=['tip','capsule','upper','lower','mirae','aurora'];
# Actual west stone waterfront waterline from independent photo; omit ferry boats and confluence.
shore=np.array([[45,755],[100,727],[150,700],[200,677],[250,657],[300,642],[350,624],[400,611],[450,598],[500,585],[550,573],[600,564],[650,554],[700,548],[750,543]])
tr=shore[::2];reserved=shore[1::2]; R=rows[(rows[:,0]>-530)&(rows[:,0]<1500)];west=np.column_stack([R[:,1],np.full(len(R),-5.6),R[:,0]])
# This local frame uses E,Y,S; actual true heading 320.81768 means yaw -140.81768.
lat,lon=31.235939,121.501128;CX=(lon-121.48613)*111320*math.cos(math.radians(31.2397));CZ=(31.2397-lat)*111125
f0=29/43.2666153*math.hypot(W,H)
def camera(q):
 yaw,pi,ro,ff,dx,dy,k,Y,gx,gz=q;ya,pi,ro=np.deg2rad([yaw,pi,ro]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);rr=np.array([-np.cos(ya),0,np.sin(ya)]);dd=np.cross(fw,rr);dd=dd if dd[1]<0 else -dd;R=np.stack([rr*np.cos(ro)+dd*np.sin(ro),dd*np.cos(ro)-rr*np.sin(ro),fw]);return np.array([CX+gx,Y,CZ+gz]),R,f0*ff,np.array([W/2+dx,H/2+dy]),k
def proj(q,X):
 C,R,f,c,k=camera(q);M=(np.array(X)-C)@R.T;uv=M[:,:2]/M[:,2,None];return c+f*uv*(1+k*np.sum(uv**2,axis=1)[:,None])
def dist_to_poly(q,points):
 Q=proj(q,west);A=Q[:-1];V=np.diff(Q,axis=0);D=(points[:,None,:]-A[None,:,:]);t=np.clip(np.sum(D*V[None,:,:],axis=-1)/np.maximum(1e-8,np.sum(V*V,axis=-1))[None,:],0,1);closest=A[None,:,:]+t[:,:,None]*V[None,:,:];d=points[:,None,:]-closest;ii=np.argmin(np.sum(d*d,axis=-1),axis=1);return d[np.arange(len(points)),ii]
def solve(keys,shorePts):
 def res(q):
  e=(proj(q,[P[k] for k in keys])-np.array([mark[k] for k in keys])).ravel();s=dist_to_poly(q,shorePts).ravel();return np.r_[e,s*.75,(q[0]+140.81768)/4,q[2]/2,(q[3]-1)*12,q[4]/40,q[5]/40,q[6]/.035,(q[7]-556)/8,q[8]/8,q[9]/8]
 lo=[-160,-65,-8,.75,-150,-150,-.08,540,-15,-15];hi=[-110,-8,8,1.3,150,150,.08,570,15,15]; starts=[[-141,pi,0,1,0,0,0,556,0,0] for pi in [-20,-30,-40]];r=min([least_squares(res,x,bounds=(lo,hi),loss='soft_l1',max_nfev=1000) for x in starts],key=lambda r:r.cost);return r.x,lo,hi
q,lo,hi=solve(train,tr);C,R,f,c,k=camera(q);pred=proj(q,[P[k] for k in mark]);err={n:float(e) for n,e in zip(mark,np.linalg.norm(pred-np.array(list(mark.values())),axis=1))};trerr=np.linalg.norm(dist_to_poly(q,tr),axis=1);rerr=np.linalg.norm(dist_to_poly(q,reserved),axis=1);bound=[i for i,(l,h) in enumerate(zip(lo,hi)) if min(q[i]-l,h-q[i])<.001*(h-l)];loo={}
for n in train:
 q2,_,_=solve([x for x in train if x!=n],tr);loo[n]=float(np.linalg.norm(proj(q2,[P[n]])[0]-mark[n]))
# Crop source roof boundaries at measured high-res source coordinates, not fit inputs.
# South visible outer edge: x~815 to925, y~770 to805. North polygon 1030..1152,y~790..875.
roofMarks={'164968674':[[822,770],[861,772],[899,776],[924,785],[926,795],[911,803],[881,805],[851,801],[831,792]],'423304682':[[1031,818],[1055,801],[1092,792],[1128,811],[1143,835],[1151,855],[1120,865],[1083,877],[1052,859],[1035,839]]}
qual=bool(np.median([err[x] for x in train])<=3 and max([err[x] for x in train])<=7 and np.median(rerr)<=7 and max(rerr)<=12 and max(loo.values())<=10 and not bound)
rec={'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'source':'Cotopaxi5897 CC BY-SA4.0, Shanghai Tower 2016, GPS altitude 562.72m, heading320.81768, horizontal positioning error10m, focal29mm equivalent; image EXIF orientation3 corrected','camera_C_EYS':C.tolist(),'rotationWorldToCamera':R.tolist(),'focalPx':f,'centre':c.tolist(),'radialK1':k,'params':q.tolist(),'boundsHit':bound,'nonIFCAnchorErrorsPx':err,'leaveOneNonIFCAnchorOutPx':loo,'waterlineTrainingErrorsPx':trerr.tolist(),'waterlineReservedErrorsPx':rerr.tolist(),'qualified':qual,'sourceRoofMarks':roofMarks,'note':'No IFC marks are used in camera fit, actual Y/geometry conditional; Mirae and Aurora actual roof-centre points are independent non-IFC additional fit anchors.'}
print(json.dumps(rec,indent=2));(a.out/'aerial-pose-v32.json').write_text(json.dumps(rec,indent=2)+'\n')
im=ImageOps.exif_transpose(Image.open(source)).convert('RGB').resize((W,H));d=ImageDraw.Draw(im)
for i,(n,(x,y)) in enumerate(mark.items()):
 u,w=pred[i];col='cyan' if n in train else 'yellow';d.ellipse((x-3,y-3,x+3,y+3),outline=col,width=2);d.line((x,y,u,w),fill='red',width=2);d.text((x+4,y),n,fill=col)
Q=proj(q,west);d.line([tuple(x) for x in Q],fill='cyan',width=2)
for x,y in shore:d.ellipse((x-2,y-2,x+2,y+2),outline='yellow',width=2)
for t in native['towers']:
 Ht=t['grouped']['Distant unobserved bays']['yMax'];pts=proj(q,[[e,Ht,s] for e,s in t['ring']]);d.line([tuple(x) for x in pts]+[tuple(pts[0])],fill='lime',width=2);Rk=roofMarks[t['id']];d.line([tuple(x) for x in Rk]+[tuple(Rk[0])],fill='magenta',width=2)
im.save(a.out/'aerial-native-fit-v32-private.jpg',quality=93)
