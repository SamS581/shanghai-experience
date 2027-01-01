#!/usr/bin/env python3
"""Act1 map audit. Input: frozen OSM JSON, Wikimedia manifest; output derived ODbL geometry, no imagery."""
import math,json,sys
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
p=root/'private'
raw=json.loads((p/'osm-way293434151.json').read_text())
area=json.loads((p/'osm-area.json').read_text())
w=next(x for x in raw['elements'] if x['type']=='way')
n={x['id']:x for x in raw['elements'] if x['type']=='node'}
n.update({x['id']:x for x in area['elements'] if x['type']=='node'})
origin=n[2970332718]
lat0,lon0=origin['lat'],origin['lon']
sx=111320*math.cos(math.radians(lat0)); sy=111132
def en(lat,lon): return [(lon-lon0)*sx,(lat-lat0)*sy]
def node(i): return en(n[i]['lat'],n[i]['lon'])
xy=np.array([node(i) for i in w['nodes']])
length=lambda a,b: float(np.linalg.norm(np.array(a)-b))
A=xy[:-1]; B=xy[1:]
polygon=abs(float(np.sum(A[:,0]*B[:,1]-A[:,1]*B[:,0])/2))
perimeter=float(np.linalg.norm(B-A,axis=1).sum())
west=np.array(node(2970332732))-node(2970332721)
east=np.array(node(2970332728))-node(2970332718)
theta=math.degrees(math.acos(np.dot(west,east)/(np.linalg.norm(west)*np.linalg.norm(east))))
prow=np.array([node(i) for i in [2970332718,2970332719,2970332720,2970332721]])
c=np.linalg.lstsq(np.c_[2*prow,np.ones(4)],np.sum(prow**2,axis=1),rcond=None)[0];r=math.sqrt(c[2]+np.dot(c[:2],c[:2]))
ways={x['id']:x for x in area['elements'] if x['type']=='way'}
ids=[47451483,11761212,50410905,657297357,85711357,1235082261]
routes=[]
for i in ids:
 o=ways[i];routes.append({'way':i,'tags':o['tags'],'en_m':[node(j) for j in o['nodes'] if j in n]})
cams=[]
for item in json.loads((p/'photo-register-private.json').read_text()):
 g=item['gpsExif']
 def deg(v):return v[0]+v[1]/60+v[2]/3600
 q={k:item[k] for k in ('title','page','license','licenseURL','date','sha256','actualWidth','actualHeight')}
 if '2' in g and '4' in g:
  la,lo=deg(g['2']),deg(g['4'])
  q.update({'lat_lon':[la,lo],'en_m':en(la,lo)})
 cams.append(q)
p5,p6,p7=[np.array(cams[i]['en_m']) for i in [5,6,7]]
result={'license':'© OpenStreetMap contributors ODbL 1.0; https://www.openstreetmap.org/copyright','sources':['https://api.openstreetmap.org/api/0.6/way/293434151/full.json','https://api.openstreetmap.org/api/0.6/map?bbox=121.4318,31.2049,121.4351,31.2076'],'origin_lat_lon':[lat0,lon0],'projection':'local approximate E/N using 111320*cos(origin_lat) and 111132 m/deg; no survey','building':{'osm_way':w['id'],'version':w['version'],'ring_en_m':xy.tolist(),'mapped_plan_area_m2':polygon,'perimeter_m':perimeter,'frontage_chords_m':{'wukang_stepped_edge':float(np.linalg.norm(west)),'huaihai':float(np.linalg.norm(east))},'mapped_acute_angle_deg':theta,'prow_circle_fit':{'radius_m':r,'center_en_m':c[:2].tolist(),'residual_m':(np.linalg.norm(prow-c[:2],axis=1)-r).tolist()}},'roads':routes,'junction':{'node':9768681083,'en_m':node(9768681083),'note':'traffic signals map point; no crosswalk lines or width evidence'},'plaza':{'area_m2_approx':500,'width_increase_m':3.6,'reported_previous_sidewalk_width_m':2,'derived_local_width_approx_m':5.6,'exact_polygon_unresolved':True},'map_tree_node':{'id':11524248567,'en_m':node(11524248567),'note':'east context only; not plaza trees'},'photo_candidates':cams,'same_date_baselines_m':{'05_to_06':length(p5,p6),'05_to_07':length(p5,p7),'06_to_07':length(p6,p7)},'warnings':['Map outlines are approximate plan bounds, not a survey of facade planes, sidewalks, curb lines, or street trees.','Photo GPS is a pose prior only; calibration still required.','No surveyed walkable route polygon or traffic-signal phase.']}
out=root/'docs'/'wukang-map-evidence.json';out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:result[k] for k in ['origin_lat_lon','building','same_date_baselines_m']},indent=2))
