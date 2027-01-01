"""Reproducible low-order photo pose audit, not a measured camera solve.
Original CC0 reference marks at 1200 px width. GPS EXIF says CELLID rather than
satellite fix; no precise geotag assumed. Physically constrain cameras to the
mapped water corridor and plausible elevation, EXIF focal as bounded prior.
Whole photo #4 excluded from geometry/appearance construction. Reserve its
Shanghai Tower/Jin Mao points from camera pose fit. Never use as photo texture.
"""
import json,math,numpy as np,argparse
from scipy.optimize import least_squares
from pathlib import Path
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--candidate',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
frame=json.loads((Path(__file__).parent.parent/'reference/bund-frame.json').read_text());rows=np.array(json.loads((Path(__file__).parent.parent/'reference/huangpu-fit-water-v63.json').read_text())['rows']);source=json.loads(a.candidate.read_text());ax={k:v['candidate'] for k,v in source['axes'].items()};old={k:v['prior'] for k,v in source['axes'].items()}
P0={'pearl_tip':[883.489,451.18373,-251.699], 'pearl_small':[883.489,339.5,-251.699], 'pearl_upper':[883.489,273.0,-251.699], 'pearl_lower':[883.489,95.19,-251.699],'shanghai_roof':[1449.26,639.62,453.85], 'swfc_roof':[1647.06,498.84,341.48], 'swfc_aperture':[1651.69,463.88,340.18], 'jinmao_tip':[1520.49,428.97,269.69]}
def transform(x,id,rot=0,hs=1,scale=1):
 ex,ey=x[0]-old[id][0],x[2]-old[id][1];r=math.radians(rot);p=ax[id]
 y=-4+(x[1]+4)*hs
 if id=='40778038':
  y=x[1] if x[1]<=294 else 294+(x[1]-294)*(346.5-294)/(339.5-294) if x[1]<=339.5 else 346.5+(x[1]-339.5)*(464-346.5)/(451.18373-339.5)
 return [p[0]+scale*(math.cos(r)*ex-math.sin(r)*ey),y,p[1]+scale*(math.sin(r)*ex+math.cos(r)*ey)]
P1={}
for k,x in P0.items():
 if k.startswith('pearl'):P1[k]=transform(x,'40778038',51.7)
 elif k.startswith('swfc'):P1[k]=transform(x,'10691100',27.4,492/(498.841405+4),58/59.4)
 elif k=='jinmao_tip':P1[k]=transform(x,'376075961',0,420.5/(428.97165+4))
 else:P1[k]=[ax['165792123'][0],620-4,ax['165792123'][1]]
V=[
 {'id':2,'h':749,'f':23/36*1200,'marks':{'pearl_tip':[410,76],'pearl_small':[399,174],'pearl_upper':[391,252],'pearl_lower':[368,472],'shanghai_roof':[983,188],'swfc_roof':[884,308],'swfc_aperture':[884,334],'jinmao_tip':[861,329]}},
 {'id':3,'h':736,'f':20/36*1200,'marks':{'pearl_tip':[835,67],'pearl_small':[848,167],'pearl_upper':[856,238],'pearl_lower':[883,463],'shanghai_roof':[724,316],'swfc_roof':[632,370],'swfc_aperture':[633,390],'jinmao_tip':[668,382]}},
 {'id':4,'h':673,'f':15/36*1200,'marks':{'pearl_tip':[942,91],'pearl_small':[961,165],'pearl_upper':[978,224],'pearl_lower':[1025,407],'shanghai_roof':[677,270],'swfc_roof':[602,315],'swfc_aperture':[603,337],'jinmao_tip':[644,331]}}
]
def camera(q,v):
 s,u,y,yaw,pitch,roll,fmul,dx,dy,k=q;e0=np.interp(s,rows[:,0],rows[:,1]);e1=np.interp(s,rows[:,0],rows[:,2]);C=np.array([e0+(e1-e0)*u,y,s]);ya,pi,ro=np.deg2rad([yaw,pitch,roll]);forward=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);right=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(forward,right)
 if down[1]>0:down=-down
 right,down=right*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-right*np.sin(ro)
 return C,np.stack([right,down,forward]),v['f']*fmul,np.array([600+dx,v['h']/2+dy]),k
def project(q,v,coords,keys):
 C,R,f,c,k=camera(q,v);Q=(np.array([coords[j] for j in keys])-C)@R.T;z=np.maximum(Q[:,2],1e-4);uv=Q[:,:2]/z[:,None];r2=np.sum(uv**2,axis=1);return uv*(1+k*r2[:,None])*f+c
lo=[float(rows[0,0])+.1,.03,-3.0,20,-25,-14,.70,-65,-55,-.12]
hi=[720,.97,8,175,40,14,1.35,65,55,.12]
def fit(v,coords,keys,starts):
 def res(q):
  e=(project(q,v,coords,keys)-np.array([v['marks'][k] for k in keys])).ravel()
  # EXIF focal and principal point are approximate after phone crop/distortion.
  priors=np.array([(q[6]-1)*12,q[7]/15,q[8]/15,q[9]/.03,q[2]/5,q[5]/4])
  return np.r_[e,priors]
 sols=[least_squares(res,p,bounds=(lo,hi),loss='soft_l1',max_nfev=700,x_scale='jac') for p in starts]
 return min(sols,key=lambda r:r.cost)
report={'scope':'manual 1200px marks; source #4 reserve; both variants use identical physical constraints; no whole-photo projection','variants':{}}
for variant,P in [('prior',P0),('architecture',P1)]:
 values=[]
 for v in V:
  keys=list(v['marks']);evalkeys=['shanghai_roof','jinmao_tip'] if v['id']==4 else []
  anchor=[k for k in keys if k not in evalkeys]
  starts=[[s,u,1,yaw,9,0,1,0,0,0] for s in ([-380,-100,170,420] if v['id']==2 else [-1250,-1080,-900,-740,-500]) for u in [.30,.65,.90] for yaw in ([60,100,140] if v['id']==2 else [35,90,135,170])]
  r=fit(v,P,anchor,starts);pred=project(r.x,v,P,keys);errors=np.linalg.norm(pred-np.array([v['marks'][k] for k in keys]),axis=1)
  loo=[]
  if not evalkeys:
   for k in keys:
    z=fit(v,P,[j for j in keys if j!=k],[r.x]);loo.append(float(np.linalg.norm(project(z.x,v,P,[k])[0]-v['marks'][k])))
  C,R,f,centre,k=camera(r.x,v)
  result={'view':v['id'],'camera_elevation_sourceENY':C.tolist(),'camera_fit':r.x.tolist(),'focal_px':f,'centre':centre.tolist(),'radial_k':k,'marks':v['marks'],'predicted':pred.tolist(),'errors_px':errors.tolist(),'train_median_px':float(np.median([errors[keys.index(k)] for k in anchor])),'holdout_keys':evalkeys,'holdout_px':[float(errors[keys.index(k)]) for k in evalkeys],'loo_px':loo}
  values.append(result);print(variant,v['id'],'C',np.round(C,1),'f',round(f,1),'fit',np.round(errors,1),'held',result['holdout_px'],'LOO median',np.median(loo) if loo else None,flush=True)
  path=a.sources/f"Pudong skyline at night from Huangpu River 20260417 ({v['id']}).jpg";img=Image.open(path).convert('RGB');img.thumbnail((1200,1200));d=ImageDraw.Draw(img)
  for key,actual,guess in zip(keys,v['marks'].values(),pred):
   x,y=actual;u,w=guess;d.ellipse((x-4,y-4,x+4,y+4),outline='yellow',width=2);d.line([(x,y),(u,w)],fill='red',width=2);d.ellipse((u-3,w-3,u+3,w+3),fill='red');d.text((x+5,y),key,fill='yellow')
  img.save(a.out/f'{variant}-view{v["id"]}-mark-overlay.jpg',quality=92)
 report['variants'][variant]=values
(a.out/'pose-audit.json').write_text(json.dumps(report,indent=2))
