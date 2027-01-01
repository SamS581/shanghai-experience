"""Reproducible ODbL centerline and footprint-bounded east-extension study.
Input exact OSM API way 177993351 v15/full.json and root map extraction.
Widths are conservative plan-space building setbacks, not surveyed curbs.
"""
import argparse,json,math,hashlib
from pathlib import Path
from calibrate_bund import project
def norm(a,b):return math.hypot(a[0]-b[0],a[1]-b[1])
def cross(a,b):return a[0]*b[1]-a[1]*b[0]
def sub(a,b):return [a[0]-b[0],a[1]-b[1]]
def add(a,b,t=1):return [a[0]+b[0]*t,a[1]+b[1]*t]
def intersections(p,d,ring):
 out=[]
 for a,b in zip(ring,ring[1:]+ring[:1]):
  v=sub(b,a);den=cross(d,v)
  if abs(den)<1e-8:continue
  t=cross(sub(a,p),v)/den;u=cross(sub(a,p),d)/den
  if -1e-8<=u<=1+1e-8:out.append(t)
 return out
ap=argparse.ArgumentParser();ap.add_argument('osm',type=Path);ap.add_argument('frame',type=Path);ap.add_argument('output',type=Path);a=ap.parse_args()
raw=a.osm.read_bytes();data=json.loads(raw);frame=json.loads(a.frame.read_text());way=next(x for x in data['elements'] if x['type']=='way');assert way['id']==177993351 and way['version']==15 and way['tags']['highway']=='pedestrian' and way['tags']['surface']=='paving_stones'
node={x['id']:x for x in data['elements'] if x['type']=='node'};pts=[project(node[i]['lat'],node[i]['lon']) for i in way['nodes']]
assert norm(pts[0],frame['nanjingPedestrianEndEN'])<1e-6
dist=[0]
for p,q in zip(pts,pts[1:]):dist.append(dist[-1]+norm(p,q))
buildings=[b for b in frame['context'] if b['bank']=='west']
def sample(d):
 k=next(i for i in range(len(dist)-1) if dist[i]<=d<=dist[i+1]+1e-8)
 p,q=pts[k:k+2];l=dist[k+1]-dist[k];t=(d-dist[k])/l;u=[(q[0]-p[0])/l,(q[1]-p[1])/l];return add(p,u,t*l),u
# Route approaching from west (80m selected arc) to exact former way endpoint.
# Derive safe clear paving band using first building face in either direction.
rows=[]
for i in range(161):
 d=i*.5;p,u=sample(d);n=[-u[1],u[0]]
 hits=[]
 for b in buildings:
  for t in intersections(p,n,b['ring']):
   if abs(t)<=90:hits.append((t,b['id']))
 left=min((h for h in hits if h[0]>0),default=(90,None));right=max((h for h in hits if h[0]<0),default=(-90,None))
 rows.append({'arc':d,'center':p,'normal':n,'limits':[right[0],left[0]],'boundaryIds':[right[1],left[1]]})
assert min(-r['limits'][0] for r in rows)>2 and min(r['limits'][1] for r in rows)>2
# See gap/retreat near curb, don't derive arbitrary widths for open junctions.
print('length',dist[-1],'end',pts[0],'start80',rows[-1]['center'])
print('width range',min(r['limits'][1]-r['limits'][0] for r in rows),max(r['limits'][1]-r['limits'][0] for r in rows))
print('min sides',min(-r['limits'][0] for r in rows),min(r['limits'][1] for r in rows))
for r in rows[::20]:print(r)
out={'schema':'nanjing-east-approach-plan-v1','source':'OpenStreetMap contributors ODbL 1.0; way 177993351 v15 2025-09-01; https://api.openstreetmap.org/api/0.6/way/177993351/full.json','sourceSHA256':hashlib.sha256(raw).hexdigest(),'wayLengthM':dist[-1],'selectedArcM':80,'wayNodes':[[i,*pts[k]] for k,i in enumerate(way['nodes'])],'rows':rows,'limits':'Building-footprint ray widths in common EN frame. Not curb/paving/lamp survey; 90 m default if no mapped wall. Numeric source foundation only.'}
a.output.write_text(json.dumps(out,indent=2)+'\n')
