"""Reproject source-qualified lantern centers from calibrated east-facing panoramas.

Only numeric morphology and registration statistics enter runtime. CP168 source
was a previous modified panorama, not an original unaltered image. This fit
uses clear lamp head pixels, excludes mask-obscured edges; D is partial fit
and A is a single-ray inference. Geographic lateral/height alignment is not
transferred to the current authored map deck or navigation boundary.
"""
import json,argparse,numpy as np
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('poses',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
C={v['id']:np.array(v['pose']['cameraLocalM']) for v in json.loads(a.poses.read_text())['views']}
data={
'B':[('1656266088674759',[1067,366,1113,424],'fit'),('1923943142310508',[524,371,566,427],'fit'),('1619003929977744',[755,365,797,423],'holdout'),('1631186428690159',[229,373,269,431],'holdout')],
'C':[('1711232787134265',[930,376,965,425],'fit'),('1813114223314332',[190,374,228,426],'fit'),('1888609395834269',[697,375,732,424],'holdout')],
'D':[('1813114223314332',[1164,377,1200,424],'fitpartial'),('1665430238660150',[797,368,841,429],'fit'),('1224135073272502',[1015,374,1055,430],'holdout')]}
fc=700.;cx=600.;cy=410.
fit={}
for name,rows in data.items():
 A=[];B=[];obs=[]
 for id,box,role in rows:
  x=(box[0]+box[2])/2;y=(box[1]+box[3])/2
  if role=='fitpartial':x=1190. # center estimate from crop; flagged separately
  obs.append(dict(id=id,role=role,box=box,center=[x,y],cameraXYZ=C[id].tolist()))
  if not role.startswith('fit'):continue
  d=np.array([1,(cy-y)/fc,(x-cx)/fc]);d/=np.linalg.norm(d);P=np.eye(3)-np.outer(d,d);A.append(P);B.append(P@C[id])
 q=np.linalg.lstsq(np.vstack(A),np.hstack(B),rcond=None)[0];sizes=[]
 for o in obs:
  d=q-C[o['id']];px=np.array([cx+fc*d[2]/d[0],cy-fc*d[1]/d[0]]);p=np.array(o['center']);o['reprojectionErrorPx']=float(np.linalg.norm(px-p));o['projectedCenter']=px.tolist()
  size=(np.array(o['box'][2:])-np.array(o['box'][:2]))/fc*d[0]
  o['apparentWidthHeightM']=size.tolist()
  if o['role']=='fit':sizes.append(size)
 fit[name]=dict(centerESY=[float(q[0]),float(q[2]),float(q[1])],sourceRole='two fit + reserved views' if name!='D' else 'partial clipped fit plus one full fit and one reserved view',observations=obs,meanFitSizeM=np.mean(sizes,axis=0).tolist())
# A has one clear source view only; infer from B-C-D fitted center trend and
# observed ray. It is not labelled independently triangulated.
s=np.array([fit[n]['centerESY'][1] for n in 'BCD']);e=np.array([fit[n]['centerESY'][0] for n in 'BCD']);coef=np.polyfit(s,e,1);ca=C['1148021491293071'];u=(222-cx)/fc;sa=(ca[2]+u*(coef[1]-ca[0]))/(1-u*coef[0]);ea=np.polyval(coef,sa)
fit['A']=dict(centerESY=[float(ea),float(sa),float(ca[1]+(cy-400.5)*(ea-ca[0])/fc)],sourceRole='single ray inferred along fitted centerline; no holdout',observations=[dict(id='1148021491293071',role='inference',center=[222,400.5],cameraXYZ=ca.tolist())])
out={'source':'andreymaznyak / Mapillary CC BY-SA 4.0 Nov 20 2026, previous modified photo derivative from exact prior CP168 7779f081e4645951c10266661a2bc94a26ea6607; inherited original global holdouts excluded. These local holdouts were newly reserved for independent fit only.','dayMorphology':'Balon Greyjoy, 20191112 Bund walkway-2.jpg, Wikimedia Commons CC0 1.0, downloaded original SHA256 c20e63b0e746bb2f97b80fad434b79f5a85e06d2d2cd4fe874ffb1ee668f937c; source URL https://commons.wikimedia.org/wiki/File:20191112_Bund_walkway-2.jpg','rectifiedCamera':{'width':1200,'height':820,'focalPx':700,'direction':'east, horizontal'},'lanterns':fit,'limits':'A single view inferred; B/C independent fit+reserved holdouts, D partial clipped fit. Geographic east coordinate and absolute vertical datum of old promenade not applied to current authored deck; only longitudinal center positions and measured relative approximate lamp envelope used locally. Glow spreads apparent width; use daylight morphology for cap, frame and pole. No exact pier dimensions inferred.'}
a.out.write_text(json.dumps(out,indent=2)+'\n')
