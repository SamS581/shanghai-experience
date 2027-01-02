"""Deterministic source-massing visibility field, not a measured lightmap.
Uses native OSM-derived metric footprint envelopes from exact reviewed data.
No external photos or changing navigation. Output raw RGBA8 GPU-linear data.
"""
from pathlib import Path
import argparse,hashlib,json,math
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
P=a.root/'reference';N=96;M=448;X0=-13.;X1=13.;Y0=0.;Y1=112.;FLOOR=-0.1119999960064888;RAYMAX=240.;SKY_DIRECTIONS=48
files=['bund-frame.json','nanjing-east-approach-v1.json','nanjing-inland-context-v1.json','nanjing-hotel-approach-hn1.json','nanjing-west-facades-v1.json','nanjing-south-facades-v1.json']
raw={f:(P/f).read_bytes() for f in files};src={f:json.loads(v) for f,v in raw.items()};b=src[files[0]];n=src[files[1]];i=src[files[2]];h=src[files[3]];w=src[files[4]];s=src[files[5]]
R=list(n['rows'])+[r for r in i['rows'] if r['arc']>80.0001];arc=np.array([r['arc'] for r in R]);assert len(n['rows'])==161 and abs(arc[160]-80)<1e-6
x=X0+(np.arange(N)+.5)*(X1-X0)/N;y=Y0+(np.arange(M)+.5)*(Y1-Y0)/M;xx,yy=np.meshgrid(x,y);C=np.array([r['center'] for r in R]);U=np.array([r['normal'] for r in R]);px=np.interp(yy.ravel(),arc,C[:,0])+xx.ravel()*np.interp(yy.ravel(),arc,U[:,0]);py=np.interp(yy.ravel(),arc,C[:,1])+xx.ravel()*np.interp(yy.ravel(),arc,U[:,1]);
# Prioritize the exact native context ring. Local source-registered massing
# overrides retain the same map footprint; no claim that roof detail is survey.
B={str(q['id']):dict(q) for q in b['context'] if q['bank']=='west'}
for q in i['buildings']:
 k=str(q['id']);
 if k not in B:B[k]=dict(q,heightSource='inland source interpreted massing')
for q in w['buildings']:
 k=str(q['id']);
 if k in B:B[k]['height']=q['interpretedHeight'];B[k]['heightSource']='west source interpreted massing'
for k in ('peace','palace'):
 q=h[k];B[str(q['id'])]['height']=q['heightM'];B[str(q['id'])]['heightSource']='HN1 source façade height'
# Restrict to buildings whose nearest bbox distance to the native receiver
# rectangle is <= ray max; long-range sky block beyond 240m omitted.
left,right,top,bottom=px.min()-RAYMAX,px.max()+RAYMAX,py.min()-RAYMAX,py.max()+RAYMAX
edges=[];buildings=[]
for k,q in sorted(B.items()):
 ring=np.array(q['ring'],float);H=float(q['height'])-FLOOR
 if len(ring)<3 or H<=0 or ring[:,0].max()<left or ring[:,0].min()>right or ring[:,1].max()<top or ring[:,1].min()>bottom:continue
 # Restrict hugely distant / high but no dimensions fabricated.
 buildings.append({'id':k,'heightM':q['height'],'heightSource':q.get('heightSource','interpreted'),'vertices':len(ring)})
 for A,Z in zip(ring,np.roll(ring,-1,axis=0)):
  e=Z-A
  if np.linalg.norm(e)>1e-7:edges.append((A[0],A[1],e[0],e[1],H))
# Intersect exact map polygon edges in the horizontal plane. The closest
# positive entry ray supplies the greatest roof slope for an extruded wall;
# max over all buildings avoids double-counting overlaps.
def horizon(deg):
 a=math.radians(deg);dx=math.sin(a);dy=-math.cos(a);hz=np.zeros_like(px)
 for ax,ay,ex,ey,H in edges:
  det=dx*ey-dy*ex
  if abs(det)<1e-10:continue
  qx=ax-px;qy=ay-py;t=(qx*ey-qy*ex)/det;u=(qx*dy-qy*dx)/det
  ok=(t>1e-6)&(t<=RAYMAX)&(u>=-1e-8)&(u<=1.00000001)
  v=np.zeros_like(t);np.divide(H,t,out=v,where=ok);np.maximum(hz,v,out=hz)
 return hz
sky=np.zeros_like(px)
for j in range(SKY_DIRECTIONS):
 hz=horizon((j+.5)*360/SKY_DIRECTIONS);sky+=1/(1+hz*hz)/SKY_DIRECTIONS
# Actual V49 authored day directional light (az260, el16); 5 deterministic
# disk samples at +/-0.25 degrees. No below-horizon fake sun attenuation.
sun=np.zeros_like(px)
SUN_OFFSETS=[(0.,0.),(.25,0.),(-.25,0.),(0.,.25),(0.,-.25)]
for da,de in SUN_OFFSETS:
 sun+=(horizon(260+da)<=math.tan(math.radians(16+de)))/len(SUN_OFFSETS)
# Field is defined in native source arc and lateral metres. Keep exact
# 0-80m domain; only continuation 80-112 uses the same authored map grade
# approximation. Far continuation fades to original behavior in shader.
arr=np.zeros((M,N,4),np.uint8);arr[:,:,0]=np.round(sun.reshape(M,N)*255).astype(np.uint8);arr[:,:,1]=np.round(sky.reshape(M,N)*255).astype(np.uint8);arr[:,:,2]=0;arr[:,:,3]=255
out=a.out/'visibility.rgba8';out.write_bytes(arr.tobytes());sha=hashlib.sha256(out.read_bytes()).hexdigest()
valid=(yy.ravel()<80)&(xx.ravel()>-8)&(xx.ravel()<6)
report={'schema':1,'dimensions':[N,M],'byteLength':out.stat().st_size,'sha256':sha,'boundsM':[X0,X1,Y0,Y1],'gradeY':FLOOR,'rayMaxM':RAYMAX,'skyAzimuths':SKY_DIRECTIONS,'sunAzimuthEl':[260,16],'sunOffsetsDegrees':SUN_OFFSETS,'sourcePins':{f:hashlib.sha256(v).hexdigest() for f,v in raw.items()},'buildings':buildings,'edgeCount':len(edges),'nativeReceiverSampleMask':'arc 0-80; l -8 to +6m, within conservative central strip','sampleCount':int(valid.sum()),'sunFraction':float(sun[valid].mean()),'skyViewQuantiles':np.quantile(sky[valid],[0,.05,.25,.5,.75,.95,1]).tolist(),'limits':'Exact source map footprints, approximate native/inland massing envelope heights not exact roof silhouettes or survey. Source direct light at authored az/el only. Cosine-weighted isotropic sky visibility from horizontal horizon integral, no environment radiance reconstruction. Arc 80-112 constant grade approximation fades to unmodified material. No dynamic occluders, no cast shadows on buildings, no measured photometry.'}
(a.out/'visibility.json').write_text(json.dumps(report,indent=2)+'\n');print({k:v for k,v in report.items()if k not in ('buildings','sourcePins')})
