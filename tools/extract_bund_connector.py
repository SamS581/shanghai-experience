"""Generate bounded connector source register from public OSM API XML (ODbL).
No route elevation/width is surveyed or inferred from the map; only plan coordinates.
"""
import argparse,xml.etree.ElementTree as ET,math,hashlib,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('out');a=p.parse_args()
O=(31.23970,121.48613);N=111125.;E=111320.*math.cos(math.radians(O[0]));data=Path(a.source).read_bytes();r=ET.fromstring(data)
nd={n.get('id'):{'v':int(n.get('version')),'en':[(float(n.get('lon'))-O[1])*E,(O[0]-float(n.get('lat')))*N]} for n in r.findall('node')}
def get(w):return {k.get('k'):k.get('v') for k in w.findall('tag')}
ids=['909213000','909084827','914661627','178412507','440730276','40301368','448931482','1298040469','1201643770','1255099056','178487027','178487028','1327579143','1255099061','1298335699','1323097581','761403174','745201533','1154862075','1154862076','10739790','160033700']
out={'schema':1,'origin':O,'axis':'easting metres; southing metres','scale':[E,N],'bbox':'121.48565,31.23390,121.48960,31.24155','license':'OpenStreetMap contributors ODbL 1.0','source':'https://api.openstreetmap.org/api/0.6/map','sourceSha256':hashlib.sha256(data).hexdigest(),'ways':{},'buildingContext':[]}
for w in r.findall('way'):
 id=w.get('id');nodes=[n.get('ref') for n in w.findall('nd')];coords=[nd[n]['en'] for n in nodes];t=get(w)
 if id in ids:out['ways'][id]={'version':int(w.get('version')),'nodes':nodes,'en':coords,'tags':t}
 if t.get('building') and min(x[0] for x in coords)>-230 and max(x[0] for x in coords)<300 and min(x[1] for x in coords)>-120 and max(x[1] for x in coords)<655:
  out['buildingContext'].append({'id':id,'version':int(w.get('version')),'en':coords,'tags':{k:v for k,v in t.items() if k in ['name','name:en','building','building:levels','height','roof:shape']}})
river=r.find("way[@id='71118583']");poly=[nd[n.get('ref')]['en'] for n in river.findall('nd')];rows=[]
for s in range(-150,681,2):
 hits=sorted(u[0]+(v[0]-u[0])*(s-u[1])/(v[1]-u[1]) for u,v in zip(poly,poly[1:]) if min(u[1],v[1])<=s<max(u[1],v[1]))
 if hits:rows.append([s,hits[0],hits[-1]])
out['shore']={'way':71118583,'version':int(river.get('version')),'rows':rows,'method':'outermost intersection; does not encode sub-grade piers, inner basins, vertical revetment or tide'}
out['nodeConnections']={n:nd[n] for n in ['8440881676','10050169347','8440881680','530696825']}
Path(a.out).write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
