#!/usr/bin/env python3
"""Source-linked public-route geometry audit, OSM XML snapshots; no scene changes."""
import xml.etree.ElementTree as ET,math,heapq,json,hashlib
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
files=[root/'private/osm-area.xml',root/'private/osm-ring.xml']
n={};ws={}
for src in files:
 r=ET.parse(src).getroot()
 for o in r.findall('node'):
  i=o.get('id')
  if i in n:assert (o.get('lat'),o.get('lon'))==(n[i].get('lat'),n[i].get('lon')),i
  n[i]=o
 for o in r.findall('way'):
  i=o.get('id')
  if i in ws:assert [x.get('ref')for x in o.findall('nd')]==[x.get('ref')for x in ws[i].findall('nd')],i
  ws[i]=o
origin=(31.2355,121.5010);sx=111320*math.cos(math.radians(origin[0]));sy=111132
def p(i):
 a=n[i];return [(float(a.get('lon'))-origin[1])*sx,(float(a.get('lat'))-origin[0])*sy]
def tags(o):return {t.get('k'):t.get('v') for t in o.findall('tag')}
def ids(w):return [x.get('ref') for x in w.findall('nd') if x.get('ref') in n]
def length(a):return sum(math.dist(p(x),p(y)) for x,y in zip(a,a[1:]))
selected=['48876367','104439072','520629581','166547298','328910842','961638147','450174833','961638131','961638132','961638134','188703981','1300193604','961634159']
def route_between(start,end,way_ids):
 a={}
 for i in way_ids:
  v=ids(ws[i])
  assert tags(ws[i]).get('highway') in ('footway','pedestrian','steps','path')
  for x,y in zip(v,v[1:]):
   d=math.dist(p(x),p(y))
   a.setdefault(x,[]).append((y,d,i));a.setdefault(y,[]).append((x,d,i))
 D={start:0};prev={};q=[(0,start)]
 while q:
  d,x=heapq.heappop(q)
  if d>D[x]:continue
  if x==end:break
  for y,w,i in a.get(x,[]):
   if d+w<D.get(y,1e30):D[y]=d+w;prev[y]=(x,i);heapq.heappush(q,(d+w,y))
 ns=[end];ways=[];x=end
 while x!=start:
  x,i=prev[x];ns.append(x);ways.append(i)
 return ns[::-1],ways[::-1],D[end]
ns,ww,L=route_between('1785693343','8895321579',selected)
sectors=[]
for k,i in enumerate(ww):
 d=math.dist(p(ns[k]),p(ns[k+1]))
 if sectors and sectors[-1]['way']==i:
  sectors[-1]['end_node']=ns[k+1];sectors[-1]['length_m']+=d
 else: sectors.append({'way':i,'start_node':ns[k],'end_node':ns[k+1],'length_m':d,'tags':tags(ws[i])})
waylist=selected+['166125936','104441053','961638140','961638149','520629580','165792123','967281057','967281058','10691100','376075961','1573432465']
ways={}
for i in waylist:
 w=ws[i];v=ids(w);ps=[p(j)for j in v];q={'version':int(w.get('version')),'tags':tags(w),'node_ids':v,'en_m':ps,'length_m':length(v)}
 if v[0]==v[-1]:q['area_m2']=abs(sum(x[0]*y[1]-x[1]*y[0]for x,y in zip(ps,ps[1:]))/2)
 ways[i]=q
ring=np.array(ways['48876367']['en_m'][:-1]);c=np.linalg.lstsq(np.c_[2*ring,np.ones(len(ring))],np.sum(ring*ring,axis=1),rcond=None)[0];rr=math.sqrt(c[2]+np.dot(c[:2],c[:2]));res=np.linalg.norm(ring-c[:2],axis=1)-rr
point=np.array(p(ns[-1]));poly=np.array(ways['967281057']['en_m'])
dists=[]
for x,y in zip(poly[:-1],poly[1:]):
 t=np.clip(np.dot(point-x,y-x)/np.dot(y-x,y-x),0,1);dists.append(np.linalg.norm(point-(x+t*(y-x))))
data={'license':'© OpenStreetMap contributors ODbL 1.0; https://www.openstreetmap.org/copyright','sources':[{'url':'https://api.openstreetmap.org/api/0.6/map?bbox=121.497,31.232,121.509,31.240','sha256':hashlib.sha256(files[0].read_bytes()).hexdigest()},{'url':'https://api.openstreetmap.org/api/0.6/map?bbox=121.4936,31.237,121.4985,31.242','sha256':hashlib.sha256(files[1].read_bytes()).hexdigest()}],'origin_lat_lon':origin,'coordinate_note':'approx E/N metric local, no survey','ways':ways,'ring_fit':{'center_en_m':c[:2].tolist(),'radius_m':rr,'diameter_m':2*rr,'max_centerline_radial_residual_m':float(np.max(np.abs(res)))},'mapped_public_candidate':{'node_ids':ns,'en_m':[p(i)for i in ns],'segments':sectors,'length_m':L,'closest_end_to_podium_outline_m':min(dists),'unresolved_final_connection':True,'note':'No direct sightseeing entrance, B2 plan or exact grade mapped. This route includes conditional IFC indoor passage and stairs. Stop at mapped near-podium sidewalk. Present bridge layer tags do not establish true elevation.'},'observatory_map_point':{'id':4339617605,'tags':tags(n['4339617605']),'en_m':p('4339617605'),'note':'OSM describes B1 entrance but places viewpoint node inside tower footprint, not actual NW ground door.'},'official_dimensions':{'ring_diameter_m':117.5,'width_m':9.7,'length_m':368.95,'underclearance_m_min':5.7,'century_corridor_length_m':543,'century_corridor_standard_width_m':9,'century_corridor_underclearance_m_reported':[5,5.5],'floor118_elevation_m':546,'tower_height_m':632,'floor118_area_m2_lower_bound':1000}}
out=root/'lujiazui-map-evidence.json';out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('RING',data['ring_fit'],'length',ways['48876367']['length_m'],'route',L,'end gap',min(dists))
for q in sectors:print(q['way'],q['length_m'],q['tags'])
print('540-565 shell map envelope area',ways['1573432465']['area_m2'])
