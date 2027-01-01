#!/usr/bin/env python3
"""Read OSM 0.6 map XML, produce derived local route geometry (ODbL). No production geometry."""
import sys,json,math,xml.etree.ElementTree as ET,hashlib
from pathlib import Path
src=Path(sys.argv[1]); r=ET.fromstring(src.read_bytes());n={o.get('id'):o for o in r.findall('node')};ws={o.get('id'):o for o in r.findall('way')}
origin=(31.22865,121.48742);sx=111320*math.cos(math.radians(origin[0]));sy=111132
def p(i):
 a=n[i];return [(float(a.get('lon'))-origin[1])*sx,(float(a.get('lat'))-origin[0])*sy]
def tags(o):return {t.get('k'):t.get('v') for t in o.findall('tag')}
def ids(w):return [x.get('ref') for x in w.findall('nd') if x.get('ref') in n]
def length(ps):return sum(math.dist(a,b) for a,b in zip(ps,ps[1:]))
ways={}
for i in ['62072384','341360159','62072388','228035340','428199195','40036584','760475729','364030148','428199190','760475728','553893877','238219435','62072391','553893875','428179933']:
 w=ws[i];nodes=ids(w);ps=[p(j) for j in nodes];q={'version':int(w.get('version')),'tags':tags(w),'node_ids':nodes,'en_m':ps,'length_m':length(ps)}
 if nodes[0]==nodes[-1]: q['area_m2']=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ps,ps[1:]))/2)
 ways[i]=q
route=[('553893877',True),('62072384',False),('760475729',True),('364030148',True),('428199190',True),('760475728',True)]
seq=[]
for i,rev in route:
 q=ways[i];a=q['node_ids'][::-1] if rev else q['node_ids']
 if i=='364030148':a=a[:2]
 if seq:assert a[0]==seq[-1],(i,seq[-1],a[0])
 seq+=a if not seq else a[1:]
assert '4324718123' not in seq,'ticketed gate wrongly included'
data={'source':'https://api.openstreetmap.org/api/0.6/map?bbox=121.4858,31.2277,121.4893,31.2305','license':'© OpenStreetMap contributors ODbL 1.0; https://www.openstreetmap.org/copyright','source_sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'origin_lat_lon':origin,'projection':'approx metric local east/north, no survey','ways':ways,'gates':{i:{'tags':tags(n[i]),'en_m':p(i)} for i in ['4324718123','1316623504']},'candidate_public_route':{'way_ids':[i for i,_ in route],'node_ids':seq,'en_m':[p(i)for i in seq],'length_m':length([p(i)for i in seq]),'warning':'Mapped graph continuity only; no verified deck grade, clear width, open hours, or precise curb/gate geometry. Seasonal event admission may apply. Stops before interior garden.'}}
out=Path(__file__).with_name('yuyuan-map-evidence.json');out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n');print(data['candidate_public_route']['length_m'])
