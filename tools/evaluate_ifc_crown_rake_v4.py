"""Diagnostic source-relative silhouette fit; NO camera qualification or geometry selection."""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser()
for name in ['poses','native','refs','out']:p.add_argument('--'+name,required=True,type=Path)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
P=json.loads(a.poses.read_text());N=json.loads(a.native.read_text())
assert all(not v['qualified'] for v in P['views'])
# Direct manual roof-only silhouette marks. Avoid adjacent skyscrapers and rooftop equipment.
# pixel coordinates at the same frozen audit resolution; roof shape only, not a camera fix.
marks={
'day2026cc0':{'north':[[739,355],[746,356],[754,358],[762,361],[770,365]],'south':[[800,363],[808,361],[816,358]]},
'day2024ccby':{'north':[[681,450],[687,450],[693,451],[699,451]],'south':[[717,442],[725,438],[735,435],[745,431],[753,429],[761,430],[769,432]]},
'day2023ccby':{'north':[[779,388],[789,386],[798,388],[808,392],[817,396]],'south':[[862,389],[872,387],[882,385],[892,384]]},
'day2026poland':{'north':[[725,454],[735,452],[745,454],[755,457],[765,462]],'south':[[785,454],[795,450],[805,448],[815,446],[825,444]]}}
towers={'south':N['towers'][0],'north':N['towers'][1]};assert [towers[k]['mappedHeight'] for k in ['south','north']]==[249.9,259.9]
# Exact native upper perimeter vertices, NOT rounded OSM input coordinates.
def ring(t):
 H=t['grouped']['Distant unobserved bays']['yMax'];points=np.unique([[v[0],v[1]] for x in t['triangles'] for v in x['vertices'] if abs(v[2]-H)<1e-5],axis=0)
 return np.array([points[np.argmin(np.linalg.norm(points-m,axis=1))] for m in t['ring']]),H
def roof(t,which,drop):
 xy,H=ring(t);w=(xy[:,1]-xy[:,1].min())/(xy[:,1].max()-xy[:,1].min());w=w if which=='north' else 1-w
 return np.c_[xy[:,0],H-drop*w,xy[:,1]]
def project(v,X):
 m=(X-np.array(v['cameraCenter_EYS']))@np.array(v['rotationWorldToCamera']).T; u=m[:,:2]/m[:,2,None]
 return np.array(v['principalPoint'])+v['focalPx']*u*(1+v['radialK1']*(u*u).sum(1)[:,None])
def profile(pp,x):
 edges=[]
 for u,w in zip(pp,np.roll(pp,-1,axis=0)):
  if min(u[0],w[0])<=x<=max(u[0],w[0]) and abs(u[0]-w[0])>1e-6:edges.append(u[1]+(w[1]-u[1])*(x-u[0])/(w[0]-u[0]))
 return min(edges) if edges else np.nan
def measure(v,k,d):
 pp=project(v,roof(towers[k],k,d));obs=np.array(marks[v['name']][k]);x,y=obs.T
 base=np.array([profile(project(v,roof(towers[k],k,0)),j) for j in x]);q=np.array([profile(pp,j) for j in x]);valid=np.isfinite(base)&np.isfinite(q)
 if not valid.all():return {'valid':int(valid.sum()),'total':len(x),'qualifiedFixedCoverage':False}
 b=base-y;c=q-y;return {'valid':len(x),'total':len(x),'qualifiedFixedCoverage':True,'absoluteBaselinePx':float(np.mean(abs(b))),'absoluteCandidatePx':float(np.mean(abs(c))),'shapeBaselinePx':float(np.mean(abs(b-np.median(b)))),'shapeCandidatePx':float(np.mean(abs(c-np.median(c)))),'baselineY':base.tolist(),'candidateY':q.tolist()}
# Floor cadence and cached primary architect elevation text permit only bounded sensitivity.
# Grid search is diagnostic; conditional poses were rejected by source-disjoint gate.
bounds={'north':(6,18),'south':(4,16)}; selected={};results={};coverage={}
for k,(lo,hi) in bounds.items():
 candidates=[];coverage[k]={}
 for d in np.arange(lo,hi+.01,.5):
  m=[measure(v,k,d) for v in P['views'] if v['role']=='train']
  coverage[k][str(d)]=[{'view':v['name'],'valid':x['valid'],'total':x['total']} for v,x in zip([v for v in P['views'] if v['role']=='train'],m)]
  if all(x['qualifiedFixedCoverage'] for x in m):candidates.append((np.mean([x['shapeCandidatePx'] for x in m]),float(d)))
 if not candidates: selected[k]=None;continue
 selected[k]=min(candidates)[1]
for v in P['views']:
 assert hashlib.sha256((a.refs/v['file']).read_bytes()).hexdigest()==v['sha']
 im=Image.open(a.refs/v['file']).convert('RGB').resize((v['w'],v['h']));d=ImageDraw.Draw(im);res={}
 for k,t in towers.items():
  g=selected[k];b=project(v,roof(t,k,0));d.line([tuple(x) for x in b]+[tuple(b[0])],fill='lime',width=2)
  if g is not None:
   q=project(v,roof(t,k,g));d.line([tuple(x) for x in q]+[tuple(q[0])],fill='magenta',width=2);res[k]=measure(v,k,g)
  else:res[k]={'qualifiedFixedCoverage':False,'reason':'no fixed-coverage train fit'}
  for x,y in marks[v['name']][k]:d.ellipse((x-2,y-2,x+2,y+2),outline='yellow',width=1)
 im.save(a.out/(v['name']+'-shape-diagnostic-private.jpg'),quality=92);results[v['name']]={'role':v['role'],'towers':res}
(a.out/'shape-diagnostic.json').write_text(json.dumps({'qualifiedCameraCount':0,'status':'REJECTED_FOR_SELECTION','reason':'No source-disjoint camera meets frozen thresholds; never claim triangulation or select candidate. Fixed coverage roof-shape sensitivity only.','sourceNativeHash':N['sourceHash'],'manualMarks':marks,'inferredDropBoundsM':bounds,'conditionalTrainBestDropM':selected,'trainFixedCoverageSweep':coverage,'results':results},indent=2)+'\n')
print(json.dumps({'selected':selected,'results':results},indent=2))
