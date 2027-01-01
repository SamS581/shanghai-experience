"""Conditional independent source-pose audit with waterline and vertical cues.
Do not use source color for fitting. The source #4 (CC0) and independent day
(C BY) are reserved for image/appearance validation. Horizontal camera position
unknown: bound it to the mapped water or west-bank observation corridor.
The visible shoreline waterline is NOT a surveyed horizon; soft angular cue
with several metres camera height above water. Vertical cues from physical
straight building edges, not the held-out landmark silhouette.
"""
from pathlib import Path
import numpy as np,json,argparse,math
from PIL import Image,ImageDraw
from scipy.optimize import least_squares
ap=argparse.ArgumentParser();ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--candidate',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
rows=np.array(json.loads(Path('reference/huangpu-fit-water-v63.json').read_text())['rows']);src=json.loads(a.candidate.read_text());ax={k:v['candidate'] for k,v in src['axes'].items()};old={k:v['prior'] for k,v in src['axes'].items()}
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
V=[
 {'id':4,'h':673,'f':15/36*1200,'file':a.sources/'pudong-20260417'/'Pudong skyline at night from Huangpu River 20260417 (4).jpg',
 'marks':{'pearl_tip':[942,91],'pearl_small':[961,165],'pearl_upper':[978,224],'pearl_lower':[1025,407],'swfc_roof':[602,315],'swfc_aperture':[603,337],'shanghai_roof':[677,270],'jinmao_tip':[644,331]},
 'waterline':[[20,520],[350,523],[600,526],[900,526],[1190,535]],'verticals':[[[184,333],[165,488]],[[248,343],[224,488]],[[833,360],[845,480]],[[861,362],[875,480]],[[735,366],[747,480]]],'reserve':['shanghai_roof','jinmao_tip']},
 {'id':5,'h':800,'f':24/36*1200,'file':a.sources/'day-reference'/'Shanghai-skyline-Pudong-Ernest-Jourdier-20250618.jpg',
 'marks':{'pearl_tip':[488,223],'pearl_small':[483,325],'pearl_upper':[481,384],'pearl_lower':[476,560],'swfc_roof':[702,420],'swfc_aperture':[702,433],'shanghai_roof':[787,331]},
 'waterline':[[25,656],[300,660],[600,665],[900,661],[1180,650]],'verticals':[[[183,565],[174,645]],[[657,466],[660,588]],[[680,467],[682,592]],[[756,558],[758,630]],[[815,556],[817,634]]],'reserve':['shanghai_roof']}
]
# Source frame +E, up, +south. C.e bounded from west bank minus 25m to
# 98% of river width; real observer height relative to water remains positive.
def camera(q,v):
 s,u,y,yaw,pitch,roll,fmul,dx,dy,k=q;e0=np.interp(s,rows[:,0],rows[:,1])-25;e1=np.interp(s,rows[:,0],rows[:,2]);C=np.array([e0+(e1-e0)*u,y,s]);ya,pi,ro=np.deg2rad([yaw,pitch,roll]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);r=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(fw,r)
 if down[1]>0:down=-down
 r,down=r*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-r*np.sin(ro)
 return C,np.stack([r,down,fw]),v['f']*fmul,np.array([600+dx,v['h']/2+dy]),k
def project(q,v,P,keys):
 C,R,f,c,k=camera(q,v);Q=(np.array([P[j] for j in keys])-C)@R.T;zz=np.maximum(Q[:,2],1e-4);uv=Q[:,:2]/zz[:,None];r2=np.sum(uv**2,axis=1);return uv*(1+k*r2[:,None])*f+c
def rays(q,v,coords):
 C,R,f,c,k=camera(q,v);d=(np.array(coords)-c)/f;u=d.copy()
 for _ in range(7):u=d/(1+k*np.sum(u*u,axis=1)[:,None])
 D=np.column_stack([u,np.ones(len(u))])@R;D/=np.linalg.norm(D,axis=1)[:,None]
 return D
def fit(v,P,keys):
 def res(q):
  C,R,f,c,k=camera(q,v)
  e=(project(q,v,P,keys)-np.array([v['marks'][k] for k in keys])).ravel()
  # Shoreline waterline below the true horizon by uncertain observer-height/
  # distance. Range approximates a distant bank, not a hard surveyed horizon.
  d=rays(q,v,v['waterline']);w=(d[:,1]+(C[1]+5.6)/650.)*f
  vertical=[]
  for seg in v['verticals']:
   d1,d2=rays(q,v,seg);n=np.cross(d1,d2);n=n/max(1e-6,np.linalg.norm(n));vertical.append(n[1]*f*.35)
  prior=np.array([(q[6]-1)*12,q[7]/20,q[8]/20,q[9]/.035,(q[2]+1)/4,q[5]/2])
  return np.r_[e,w*.62,vertical,prior]
 lo=[float(rows[0,0])+1,.01,-4,20,-7,-5,.74,-70,-70,-.09];hi=[1100,.98,8,175,35,5,1.3,70,70,.09]
 starts=[[s,u,0,yaw,12,0,1,0,0,0] for s in [-1200,-850,-500,-200,180,480] for u in [.08,.44,.8] for yaw in [45,80,115,145]]
 sols=[least_squares(res,p,bounds=(lo,hi),loss='soft_l1',max_nfev=300,x_scale='jac') for p in starts]
 return min(sols,key=lambda r:r.cost)
out={'scope':'manual source waterline and straight-line priors, source4 and independent 2025 day5; reserve points omitted; camera conditional not calibrated','variants':{}}
for name,P in [('prior',P0),('architecture',P1)]:
 out['variants'][name]=[]
 for v in V:
  keys=list(v['marks']);anchors=[k for k in keys if k not in v['reserve']];r=fit(v,P,anchors);pred=project(r.x,v,P,keys);actual=np.array([v['marks'][k] for k in keys]);err=np.linalg.norm(pred-actual,axis=1);C,R,f,c,k=camera(r.x,v)
  D=rays(r.x,v,v['waterline']);waterResidual=(D[:,1]+(C[1]+5.6)/650.)*f
  rec={'view':v['id'],'cameraSourceENY':C.tolist(),'rotationWorldToCamera':R.tolist(),'focal':f,'centre':c.tolist(),'width':1200,'height':v['h'],'radialUnapplied':k,'pose':r.x.tolist(),'anchorErrors':[float(err[keys.index(k)]) for k in anchors],'reservedErrors':[float(err[keys.index(k)]) for k in v['reserve']],'waterlineResidualPx':waterResidual.tolist(),'marks':v['marks'],'predicted':pred.tolist()}
  out['variants'][name].append(rec);print(name,v['id'],'C',np.round(C,1),'roll',round(r.x[5],2),'pitch',round(r.x[4],2),'f',round(f,1),'anchor',np.round(rec['anchorErrors'],2),'reserve',np.round(rec['reservedErrors'],2),'water',np.round(waterResidual,1),flush=True)
  im=Image.open(v['file']).convert('RGB').resize((1200,v['h']));d=ImageDraw.Draw(im)
  for key,act,guess in zip(keys,actual,pred):
   x,y=act;u,b=guess;col='yellow' if key in v['reserve'] else 'cyan';d.ellipse((x-3,y-3,x+3,y+3),outline=col,width=2);d.line((x,y,u,b),fill='red',width=2);d.text((x+4,y),key,fill=col)
  for seg in v['verticals']:d.line([tuple(x) for x in seg],fill='green',width=2)
  d.line([tuple(x) for x in v['waterline']],fill='white',width=2);im.save(a.out/f'{name}-source{v["id"]}-level-pose.jpg',quality=93)
(a.out/'level-pose-audit.json').write_text(json.dumps(out,indent=2)+'\n')
