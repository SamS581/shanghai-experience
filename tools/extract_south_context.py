"""Bounded OSM southern land context. Requires Shapely 2.2.0, Node for exact connector-band samples."""
import argparse,xml.etree.ElementTree as ET,math,hashlib,json,subprocess
from pathlib import Path
from shapely.geometry import Polygon,LineString,Point,box,mapping
from shapely.ops import unary_union
from shapely import make_valid
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('out');a=p.parse_args()
O=(31.23970,121.48613);N=111125.;E=111320.*math.cos(math.radians(O[0]));data=Path(a.source).read_bytes();r=ET.fromstring(data)
nd={n.get('id'):((float(n.get('lon'))-O[1])*E,(O[0]-float(n.get('lat')))*N) for n in r.findall('node')}
def tags(w):return {k.get('k'):k.get('v') for k in w.findall('tag')}
def coords(w):return [nd[n.get('ref')] for n in w.findall('nd')]
def poly(w):
 v=coords(w)
 return make_valid(Polygon(v)) if len(v)>3 and v[0]==v[-1] else Polygon()
def rounded(v):
 if isinstance(v,(list,tuple)):return [rounded(x) for x in v]
 return round(v,5) if isinstance(v,float) else v
def polygons(g):
 if g.is_empty:return []
 if g.geom_type=='Polygon':return [rounded([list(g.exterior.coords),*[list(x.coords) for x in g.interiors]])] if g.area>.05 else []
 if hasattr(g,'geoms'):return sum((polygons(x) for x in g.geoms),[])
 return []
def safeunion(a):return unary_union(a) if a else Polygon()
shore=coords(r.find("way[@id='71118583']"))
shoreRows=[]
for s in range(270,1181,2):
 hits=sorted(u[0]+(v[0]-u[0])*(s-u[1])/(v[1]-u[1]) for u,v in zip(shore,shore[1:]) if min(u[1],v[1])<=s<max(u[1],v[1]))
 if hits:shoreRows.append([hits[0],s])
assert shoreRows[0][1]==270 and shoreRows[-1][1]==1180
# Explicitly reserve original deck/rail plus terminal approach and hall.
rows=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {connectorBand} from './connector-route.js'; console.log(JSON.stringify(Array.from({length:162},(_,i)=>{let s=270+2*i;let b=connectorBand(s);return [b.west-.10,s]})))" ]))
clipline=rows+[[220.5,592],[220.5,625]]+[[e-12,s] for e,s in shoreRows if s>=628]
landclip=make_valid(Polygon([[-350,270],*clipline,[-350,1180],[-350,270]]))
domain=make_valid(Polygon([[-350,270],*shoreRows,[-350,1180],[-350,270]]))
# Root V14 existing fallback land sheet ends at S720. Add only its southern continuation.
extension=domain.intersection(box(-350,720,800,1180))
excluded={'440730276','178410323','178410325'}
root=json.load(open('reference/bund-frame.json'))
rootids={x['id'] for x in root['context'] if x['bank']=='west'}
building=[];allpolys=[];footprint=[]
for w in r.findall('way'):
 id=w.get('id');t=tags(w)
 if 'building' not in t or t['building'] in ('roof','construction','shed') :continue
 g=poly(w)
 if g.is_empty:continue
 if g.bounds[1]<270 or g.bounds[3]>1180 or g.area<14 or not domain.covers(g):continue
 # In particular no newly invented replacement over terminal / reserved deck.
 if not landclip.buffer(.01).covers(g):continue
 if id in excluded:continue
 # Maintain exact original ring (no clipped or moved building footprint).
 if g.geom_type!='Polygon' or g.interiors:continue
 levels=t.get('building:levels')
 info={k:v for k,v in t.items() if k in ['name','name:en','height','building:levels','building','roof:shape']}
 building.append({'id':id,'version':int(w.get('version')),'en':rounded(coords(w)),'tags':info})
 footprint.append(g)
# Avoid mapping ground through protected buildings, including exact preserved F03B heritage.
for w in r.findall('way'):
 if 'building' in tags(w):
  g=poly(w)
  if not g.is_empty and g.intersects(domain):allpolys.append(g)
footprints=safeunion(allpolys)
roads=[];sidewalk=[];roadSource=[];plant=[];plantSource=[];trees=[];treeSource=[];pathSource=[];lineData=[]
for w in r.findall('way'):
 id=w.get('id');t=tags(w);v=coords(w);h=t.get('highway');L=LineString(v) if len(v)>1 else None
 if L is None or not L.intersects(landclip):continue
 if h and (t.get('tunnel') not in ['yes','building_passage','culvert']) and (t.get('bridge')!='yes') and float(t.get('layer','0') or 0)>=0:
  if h in ['primary','secondary','tertiary','residential','service','unclassified','living_street','primary_link','secondary_link','tertiary_link','trunk','trunk_link']:
   try:n=int(t.get('lanes','0'))
   except:n=0
   if not n:n=2 if h not in ['service','living_street'] else 1
   width=n*3.1+(1.0 if h in ['primary','secondary','trunk'] else .5)
   g=L.buffer(width/2,quad_segs=3,cap_style='flat').intersection(landclip)
   if g.area<1:continue
   roads.append(g);sidewalk.append(L.buffer(width/2+(2.5 if h in ['primary','secondary','tertiary'] else 1.15),quad_segs=3,cap_style='flat').intersection(landclip))
   roadSource.append({'id':id,'version':int(w.get('version')),'name':t.get('name',''),'highway':h,'lanes':t.get('lanes'),'authoredWidth':width})
   # mark segments only on actual main roads and not intersections (clipped below)
   if n>=2 and h in ['primary','secondary','tertiary']:
    lineData.append((id,L,width,n))
  elif h in ['footway','pedestrian','path','cycleway'] and id not in ['909213000','909084827','914661627']:
   wth=1.8 if h=='footway' else 3.2 if h=='pedestrian' else 1.4
   g=L.buffer(wth/2,quad_segs=3,cap_style='flat').intersection(landclip)
   if g.area>1:sidewalk.append(g);pathSource.append({'id':id,'version':int(w.get('version')),'widthAuthored':wth})
 if t.get('natural')=='tree_row':
  for d in range(3,int(L.length),8):
   q=L.interpolate(d)
   if landclip.covers(q) and footprints.distance(q)>2:trees.append([q.x,q.y]);treeSource.append(id)
 if t.get('landuse') in ['forest','grass','flowerbed','meadow'] or t.get('leisure') in ['park','garden']:
  g=poly(w).intersection(landclip)
  if g.area>2:plant.append(g);plantSource.append({'id':id,'version':int(w.get('version')),'type':t.get('landuse',t.get('leisure'))})
road=safeunion(roads).difference(footprints.buffer(.06));sidewalk=safeunion(sidewalk).difference(road).difference(footprints.buffer(.06));park=safeunion(plant).difference(road).difference(sidewalk).difference(footprints)
# Marking lines must lie on only one mapped road and within native roadway; discard intersections.
mark=[]
for id,L,width,n in lineData:
 for d in range(8,int(L.length)-3,11):
  A=L.interpolate(d);B=L.interpolate(d+2.6);line=LineString([A,B]);mid=line.interpolate(.5,normalized=True)
  if not road.buffer(-.5).covers(line) or sum(1 for _,other,w,_ in lineData if other.distance(mid)<w/2+.5)>1:continue
  # Centerline marking only as a constrained authored visual detail.
  mark.append(rounded([[A.x,A.y],[B.x,B.y]]))
# Inferred roadside trees are placed only on safe non-road/non-sidewalk
# residual land. Inspect direct municipal 2025 street photo for the real
# continuous planted boulevard, not exact tree position or species.
residual=landclip.difference(road).difference(sidewalk).difference(park).difference(footprints.buffer(.10))
safeVerge=residual.buffer(-.85)
for id,L,width,n in lineData:
 if width<8.5:continue
 for d in range(13,int(L.length)-3,19):
  A=L.interpolate(d);B=L.interpolate(d+.5);u=(B.x-A.x,B.y-A.y);mag=math.hypot(*u)
  if mag<1e-5:continue
  for sign in [-1,1]:
   pnt=Point(A.x-sign*u[1]/mag*(width/2+3.75),A.y+sign*u[0]/mag*(width/2+3.75))
   if pnt.y>270 and pnt.y<860 and safeVerge.covers(pnt) and all(math.hypot(pnt.x-x,pnt.y-y)>7 for x,y in trees):
    trees.append([pnt.x,pnt.y]);treeSource.append('inferred boulevard verge')
# Mapped park interior canopy positions are authored spacing, constrained to park and outside roads/structures.
parkCore=park.buffer(-2.2);roadCore=road.buffer(1.3)
for i in range(-340,750,13):
 for j in range(275,1180,13):
  q=Point(i+.8*math.sin(j),j+1.4*math.cos(i))
  if parkCore.covers(q) and not roadCore.covers(q):trees.append([q.x,q.y]);treeSource.append('inferred park canopy')
# Add planted strip ONLY in space between eastern arterial road and connector, never on a native floor.
# Mapped tree rows remain primary; extra landscaping elsewhere is not asserted.
out={'schema':1,'origin':O,'scale':[E,N],'bbox':'121.4819,31.2288,121.4925,31.2374','source':'https://api.openstreetmap.org/api/0.6/map','sourceSha256':hashlib.sha256(data).hexdigest(),'license':'OpenStreetMap contributors ODbL 1.0','startS':270,'endS':1180,'reservedEastLimit':rounded(clipline),'shore':rounded(shoreRows),'buildings':building,'rootExcludedIds':sorted({b['id'] for b in building}&rootids),'preservedIds':sorted(excluded),'surfaces':{'road':polygons(road),'sidewalk':polygons(sidewalk),'park':polygons(park),'extension':polygons(extension),'urbanFill':polygons(residual)},'area':{'road':road.area,'sidewalk':sidewalk.area,'park':park.area,'extension':extension.area,'urbanFill':residual.area},'roadSource':roadSource,'pathSource':pathSource,'plantSource':plantSource,'markings':mark,'trees':rounded(trees),'treeSource':treeSource,'limits':'Footprints exact fresh map; lanes/sidewalks, grades, building elevations except explicit source overrides, finishes and planting ancillary detail modeled. Underground roads not surfaced. Only S>=270 and landward of protected corridor.'}
Path(a.out).write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
print({k:v for k,v in [('nBuild',len(building)),('rootExclude',out['rootExcludedIds']),('nRoad',len(roadSource)),('nTrees',len(trees)),('areas',out['area'])]})
