"""Extract ODbL local layout coordinates. The XML sources are public OSM API extracts, not checked in."""
import argparse,xml.etree.ElementTree as ET,math,hashlib,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('west');p.add_argument('east');p.add_argument('output');a=p.parse_args()
N=111125.;E=111320.*math.cos(math.radians(31.23970));O=(31.23970,121.48613)
ids={'west':['160033700','914661627','10739790','1255099061'], 'east':['10639412','165245207','165245205','165246081','165246084','165246085','964420089','964420101','914661625','1167918418','1168223632','914661626','964420103','964420104','961322844','961322853','10639408']}
ret={'schema':1,'origin':O,'axis':'easting metres; southing metres','scale':[E,N],'license':'OpenStreetMap contributors ODbL 1.0','source':'https://api.openstreetmap.org/api/0.6/map','sourceBboxes':{'west':'121.48815,31.23395,121.48935,31.2353','east':'121.49795,31.2311,121.49965,31.23275'},'data':{}}
for bank,src in [('west',a.west),('east',a.east)]:
 data=Path(src).read_bytes();root=ET.fromstring(data);nd={n.get('id'):((float(n.get('lon'))-O[1])*E,(O[0]-float(n.get('lat')))*N) for n in root.findall('node')};b={'sha256':hashlib.sha256(data).hexdigest(),'ways':{},'nodes':{}}
 for w in root.findall('way'):
  if w.get('id') not in ids[bank]: continue
  b['ways'][w.get('id')]={'version':int(w.get('version')),'en':[[round(k,3) for k in nd[n.get('ref')]] for n in w.findall('nd')],'tags':{k.get('k'):k.get('v') for k in w.findall('tag')}}
 for n in root.findall('node'):
  if n.get('id') in ['530696825','530695728','8496653324','14353103001']:
   b['nodes'][n.get('id')]={'version':int(n.get('version')),'en':nd[n.get('id')],'tags':{k.get('k'):k.get('v') for k in n.findall('tag')}}
 ret['data'][bank]=b
 if bank=='east':
  river=root.find("way[@id='71118583']");poly=[nd[n.get('ref')] for n in river.findall('nd')];rows=[]
  for y in range(480,1001,4):
   hits=sorted(u[0]+(v[0]-u[0])*(y-u[1])/(v[1]-u[1]) for u,v in zip(poly,poly[1:]) if min(u[1],v[1])<=y<max(u[1],v[1]))
   if hits: rows.append([y,round(hits[0],3),round(hits[-1],3)])
  ret['shoreline']={'osmWay':71118583,'version':int(river.get('version')),'rows':rows,'method':'outermost east/west row intersections; small side basins not represented'}
Path(a.output).write_text(json.dumps(ret,ensure_ascii=False,indent=2)+'\n')
