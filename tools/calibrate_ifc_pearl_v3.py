"""2011 Pearl Tower independent camera resection from base plan and lower facade lines only.
Upper IFC roof marks withheld from camera fit; crop intrinsics conditional, no sourced texture."""
import argparse,json,math,hashlib
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--refs',required=True,type=Path);ap.add_argument('--native',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
N=json.loads(a.native.read_text());towers={q['id']:q for q in N['towers']};source=a.refs/'ccby-pearl-ifc2011-reference-only.jpg';assert hashlib.sha256(source.read_bytes()).hexdigest()=='dbd7041012f763e31c9d1fb5eedb9031eb7e3b7d32808768046f58c01b1a82a9';W,H=646,1000;f0=1070.;C0=np.array([869.12576551,263.,-243.69307535])
# Base edge points; only where structure physically meets plaza, not crown.
# Map includes irregular chamfered footprint but base photo occlusions remain.
base={'423304682':[[100,776],[132,795],[158,809],[190,800],[225,788],[252,778],[267,771]],'164968674':[[382,797],[415,806],[459,818],[498,829],[522,813],[541,797],[555,781]]}
# Lower straight vertical edges, below all observed crown shaping. Each list
# is sampled along the same actual visible vertical façade corner. Closest
# matching native vertical line is chosen as a whole segment, never per point.
vertical={'423304682':[[[101,640],[103,500],[105,350]],[[158,765],[155,620],[151,450]],[[270,730],[270,600],[267,460]]], '164968674':[[[385,755],[393,600],[406,430]],[[499,790],[504,640],[513,470]],[[554,745],[561,595],[569,450]]]}
# 2011 circular Apple glass entrance at actual mapped coordinates,
# independent adjacent ground feature; height uncertainty of its roof is modeled.
apple=np.array([1031.6774074,4.,40.474074]);appleMark=np.array([324.,900.])
def cam(q):
 yaw,pi,ro,ff,dx,dy,k,gx,gy,gz=q;ya,pi,ro=np.deg2rad([yaw,pi,ro]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);rr=np.array([-np.cos(ya),0,np.sin(ya)]);dd=np.cross(fw,rr);dd=dd if dd[1]<0 else-dd;R=np.stack([rr*np.cos(ro)+dd*np.sin(ro),dd*np.cos(ro)-rr*np.sin(ro),fw]);return C0+np.array([gx,gy,gz]),R,f0*ff,np.array([W/2+dx,H/2+dy]),k
def proj(q,X):
 C,R,f,c,k=cam(q);M=(np.array(X)-C)@R.T;uv=M[:,:2]/M[:,2,None];return c+f*uv*(1+k*np.sum(uv**2,axis=1)[:,None])
def poly_dist(points,poly):
 A=np.array(poly);V=np.roll(A,-1,axis=0)-A;D=points[:,None,:]-A[None,:,:];t=np.clip(np.sum(D*V[None,:,:],axis=-1)/np.maximum(1e-8,np.sum(V*V,axis=-1))[None,:],0,1);closest=A[None,:,:]+t[:,:,None]*V[None,:,:];D=points[:,None,:]-closest;ii=np.argmin(np.sum(D*D,axis=-1),axis=1);return D[np.arange(len(points)),ii]
def lower_line_dist(q,t,pts):
 X=np.array([[e,-1.367,s]for e,s in t['ring']]);Y=X.copy();Y[:,1]=150.;A=proj(q,X);B=proj(q,Y);V=B-A;D=np.array(pts)[:,None,:]-A[None,:,:];u=np.sum(D*V[None,:,:],axis=-1)/np.maximum(1e-8,np.sum(V*V,axis=-1))[None,:];D=np.array(pts)[:,None,:]-(A[None,:,:]+u[:,:,None]*V[None,:,:]);ii=np.argmin(np.sum(D*D,axis=(0,2)));return D[:,ii],int(ii)
lo=[10,-48,-8,.75,-200,-200,-.06,-22,-12,-22];hi=[60,-5,8,1.35,200,200,.06,22,12,22]
def fit(use_holdout=False):
 def res(q):
  e=[]
  for id,t in towers.items():
   X=[[x,-1.367,s]for x,s in t['ring']];B=proj(q,X);e.extend(poly_dist(np.array(base[id]) if use_holdout else np.array(base[id])[::2],B).ravel());
   for seg in vertical[id]:d,i=lower_line_dist(q,t,seg if use_holdout else seg[:2]);e.extend(d.ravel()*.8)
  e.extend((proj(q,[apple])[0]-appleMark)*.7);e.extend([(q[0]-30)/10,(q[1]+24)/15,q[2]/2,(q[3]-1)*12,q[4]/70,q[5]/70,q[6]/.035,q[7]/10,q[8]/6,q[9]/10]);return np.array(e)
 starts=[[yaw,pitch,0,1,0,0,0,0,0,0] for yaw in [24,30,36]for pitch in [-15,-22,-30]];r=min([least_squares(res,x,bounds=(lo,hi),loss='soft_l1',max_nfev=700) for x in starts],key=lambda r:r.cost);return r.x
q=fit();C,R,f,c,k=cam(q);rec={'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'source':'Zigomar CC BY-SA3.0, 2011 Pearl Tower source cropped 35% horizontal,25% vertical; no geographic camera measurement. Conditional resection constrained within Pearl observation sphere and 263m platform height.', 'camera_C_EYS':C.tolist(),'rotationWorldToCamera':R.tolist(),'focalPx':f,'centre':c.tolist(),'radialK1':k,'params':q.tolist(),'boundsHit':[i for i,(l,h)in enumerate(zip(lo,hi))if min(q[i]-l,h-q[i])<.001*(h-l)],'appleErrorPx':float(np.linalg.norm(proj(q,[apple])[0]-appleMark)),'towers':{}}
im=Image.open(source).convert('RGB').resize((W,H));d=ImageDraw.Draw(im)
for id,t in towers.items():
 X=np.array([[e,-1.367,s]for e,s in t['ring']]);B=proj(q,X);H0=t['grouped']['Distant unobserved bays']['yMax'];T=X.copy();T[:,1]=H0;G=proj(q,T);be=np.linalg.norm(poly_dist(np.array(base[id]),B),axis=1);ve=[];inds=[]
 for seg in vertical[id]:er,i=lower_line_dist(q,t,seg);ve.append(np.linalg.norm(er,axis=1).tolist());inds.append(i)
 rec['towers'][id]={'baseMarks':base[id],'baseTrainErrorsPx':be[::2].tolist(),'baseReservedErrorsPx':be[1::2].tolist(),'lowerVerticalErrorsPx':ve,'matchingNativeCornerIndices':inds}
 d.line([tuple(x)for x in B]+[tuple(B[0])],fill='lime',width=2);d.line([tuple(x)for x in G]+[tuple(G[0])],fill='lime',width=2)
 for i in inds:d.line([tuple(B[i]),tuple(G[i])],fill='cyan',width=1)
 for x,y in base[id]:d.ellipse((x-2,y-2,x+2,y+2),outline='yellow',width=2)
 for seg in vertical[id]:d.line([tuple(x)for x in seg],fill='magenta',width=2)
 # Actual visible crown profile source measured after pose fit; no crown mark in objective.
 rec['towers'][id]['roofMarks']=([[113,87],[145,85],[190,90],[233,93],[250,104],[261,115],[260,124],[232,133],[189,130],[145,125],[112,112]] if id=='423304682' else [[420,121],[437,112],[487,104],[537,106],[580,115],[590,125],[587,143],[569,151],[516,157],[468,153],[444,143],[420,132]])
 roof=rec['towers'][id]['roofMarks'];d.line([tuple(x)for x in roof]+[tuple(roof[0])],fill='magenta',width=2)
rec['qualified']=bool(not rec['boundsHit'] and rec['appleErrorPx']<=8 and all(np.median(t['baseReservedErrorsPx'])<=5 and max(t['baseReservedErrorsPx'])<=10 and max(x[-1] for x in t['lowerVerticalErrorsPx'])<=8 for t in rec['towers'].values()))
print(json.dumps(rec,indent=2));(a.out/'pearl-pose-v3.json').write_text(json.dumps(rec,indent=2)+'\n');im.save(a.out/'pearl-native-fit-private.jpg',quality=93)
