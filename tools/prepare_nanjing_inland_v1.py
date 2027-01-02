"""Generate exact private-source WGS84 map-derived middle Nanjing review data.
Shapely 2.1.2 pinned; no photograph pixels or guessed private coordinates.
"""
import argparse,json,math,hashlib
from pathlib import Path
from shapely import constrained_delaunay_triangles
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.validation import make_valid
N=111125.;E=111320.*math.cos(math.radians(31.2397));ORIGIN=(31.2397,121.48613)
SOURCE_SHA='34d72d87cbbcca91abb174d525bb8bd2bbb826e54dbe8130ddcf84f082787de4'
HERO={
 1196709516:dict(kind='central',levels=5,height=23.0,facade=[0,1,2,3,4,5],notes='2017 current renovated street photo shows one modern pale top level over historic three bands and street retail. OSM levels8 conflict; 5 visible bands, total height provisional.'),
 1156620261:dict(kind='meilun',levels=6,height=25.3,facade=[1,2,3,4,5,6],notes='Municipal source six storeys. Source photos show rusticated stone, arched mezzanine, central two-story loggia with three prominent columns, pale modern roof background.'),
 380339993:dict(kind='cian',levels=4,height=19.2,facade=[5,6,7,8,0],notes='OSM four mapped storeys; photo shows ground plus three main stories with dormer attic. Grey brick, pale horizontal belts and deep dormer forms; height provisional.'),
 380339997:dict(kind='cichang',levels=4,height=16.8,facade=[4,5,6,7],notes='Mapped 4 levels; municipal source 1911 brick timber residence. 2022 photo red brick, pale full-height piers and arched retail corner. Visible street has lower paler attic, roof geometry approximate.'),
}
BACKGROUND=[320908499,1156620263,1196823094,1196823095,1196823096,1196823098,380339916,378107150]
RESERVED=[1196676110,380339984,378107236,380339852,378107140]
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def coords(g):return [[float(x),float(y)] for x,y in g.coords]
def main():
 a=argparse.ArgumentParser();a.add_argument('source',type=Path);a.add_argument('output',type=Path);a.add_argument('--root',type=Path,default=Path('.'));x=a.parse_args()
 assert digest(x.source)==SOURCE_SHA
 raw=json.loads(x.source.read_text());nodes={e['id']:e for e in raw['elements'] if e['type']=='node'};ways={e['id']:e for e in raw['elements'] if e['type']=='way'}
 def project(k):
  q=nodes[k];return [(q['lon']-ORIGIN[1])*E,(ORIGIN[0]-q['lat'])*N]
 def ring(w):return [project(k) for k in w['nodes']]
 root=json.loads((x.root/'reference/bund-frame.json').read_text());native=json.loads((x.root/'reference/nanjing-east-approach-v1.json').read_text());orig={str(b['id']):Polygon(b['ring']) for b in root['context'] if b['bank']=='west'}
 # Source map road is contiguous at the shared node; keep exact original near path.
 a1=ways[177993351];a2=ways[226657316];assert a1['nodes'][-1]==a2['nodes'][0]
 path=LineString(ring(a1)+ring(a2)[1:]);assert path.distance(Point(native['rows'][-1]['center']))<1e-5
 allpoly={}
 for id,w in ways.items():
  t=w.get('tags',{});b=t.get('building')
  if not b or b in ['no','roof','construction'] or 'building:part' in t or w['nodes'][0]!=w['nodes'][-1]:continue
  if not all(k in nodes for k in w['nodes']):continue
  p=Polygon(ring(w));if0=p.is_valid
  if not if0 or p.area<10:continue
  allpoly[id]=p
 records=[]
 for id in list(HERO)+BACKGROUND:
  w=ways[id];p=allpoly[id];t=w['tags']
  overlaps=[(k,float(p.intersection(q).area)) for k,q in orig.items() if p.intersection(q).area>1e-3]
  overlaps+= [(str(q['id']),float(p.intersection(allpoly[q['id']]).area)) for q in records if p.intersection(allpoly[q['id']]).area>1e-3]
  overlaps+= [(str(k),float(p.intersection(allpoly[k]).area)) for k in RESERVED if k in allpoly and p.intersection(allpoly[k]).area>1e-3]
  if overlaps:
   if id in HERO:raise ValueError((id,overlaps))
   print('exclude overlapping background',id,overlaps);continue
  if id in HERO:info=HERO[id]
  else:
   lev=int(t.get('building:levels','0'));assert lev>0
   info=dict(kind='background',levels=lev,height=lev*3.65,facade=[],notes='Actual mapped footprint and level tag, nominal height only; distant low-detail massing, no identity-specific facade claim.')
  r=ring(w)[:-1];assert len(r)==len(p.exterior.coords)-1
  inset=p.buffer(-1.65 if id==380339993 else -1.05,join_style=2)
  record=dict(id=id,name=t.get('name',''),version=w['version'],sourceTags=t,ring=r,areaM2=p.area,streetDistanceM=p.distance(path),insetRoof=coords(inset.exterior)[:-1] if inset.geom_type=='Polygon' and not inset.is_empty else [],**info)
  records.append(record)
 # Ground strip: source-nearest no facade intersection; maintain exact V40 source seam.
 all_union=unary_union(list(allpoly.values())+list(orig.values()))
 near=native['rows'][-1];begin=path.project(Point(near['center']));assert abs(begin-80.)<1e-4
 def intersection_distance(p,line):
  h=p.intersection(line)
  return None if h.is_empty else Point(line.coords[0]).distance(h)
 # Identify crossing centreline arc locations, tagged lanes only provide provisional width.
 cross=[]
 for w in ways.values():
  t=w.get('tags',{})
  if t.get('highway') not in ['primary','secondary','tertiary','residential','unclassified'] or not all(k in nodes for k in w['nodes']):continue
  line=LineString(ring(w));inter=line.intersection(path)
  if inter.geom_type!='Point':continue
  arc=path.project(inter)
  if arc<begin-5 or arc>path.length:continue
  lanes=t.get('lanes','')
  try:half=min(7,max(2.7,int(lanes)*1.6))
  except:half=3.0
  cross.append({'id':w['id'],'name':t.get('name',''),'arc':arc,'halfWidthM':half,'lanes':lanes})
 # Union parallel directional crossings that lie close. Render only actual intersections as asphalt gaps.
 def in_cross(arc):return any(abs(arc-x['arc'])<=x['halfWidthM'] for x in cross)
 rows=[]
 def row(arc):
  p=path.interpolate(arc);p0=path.interpolate(max(0,arc-.25));p1=path.interpolate(min(path.length,arc+.25))
  dx=p1.x-p0.x;dy=p1.y-p0.y;length=math.hypot(dx,dy);normal=(dy/length,-dx/length)
  # Native normal points north at westbound path, exact same as V40.
  normal=(-normal[0],-normal[1]) if normal[1]>0 else normal
  center=(p.x,p.y);limits=[]
  for sign,cap in [(-1,13.2),(1,11.5)]:
   line=LineString([center,(p.x+sign*normal[0]*cap,p.y+sign*normal[1]*cap)])
   d=intersection_distance(all_union,line);limits.append(sign*max(.5,min(cap,(d-.35) if d is not None else cap)))
  if arc==begin:normal=tuple(near['normal']);limits=[max(-11.5,near['limits'][0]+.85),min(8.7,near['limits'][1]-.85)];center=tuple(near['center'])
  return {'arc':arc,'center':list(center),'normal':list(normal),'limits':limits}
 # Steps split at intersections so actual crosswalk geometry is disjoint.
 arclist=sorted(set([begin,path.length]+[min(path.length,begin+i*2.) for i in range(1,math.ceil((path.length-begin)/2.))]+[max(begin,min(path.length,c['arc']+s*c['halfWidthM'])) for c in cross for s in (-1,1)]))
 for arc in arclist:rows.append(row(arc))
 triangles=[];coverage=0;overlap=0
 # Clip against measured map buildings; geometry does not overrun original city extents.
 buffered=all_union.buffer(.12,join_style=2)
 def point(r,l):return [r['center'][i]+r['normal'][i]*l for i in range(2)]
 for i,(r,s) in enumerate(zip(rows,rows[1:])):
  q=Polygon([point(r,r['limits'][0]),point(s,s['limits'][0]),point(s,s['limits'][1]),point(r,r['limits'][1])])
  if not q.is_valid:q=make_valid(q)
  q=q.difference(buffered)
  if q.is_empty:continue
  collection=constrained_delaunay_triangles(q)
  for t in collection.geoms:
   if t.geom_type!='Polygon' or t.area<1e-6:continue
   assert t.intersection(all_union).area<1e-7
   coverage+=t.area;ps=[]
   for e,z in list(t.exterior.coords)[:3]:
    pos=Point(e,z);arc=path.project(pos);c=path.interpolate(arc);sgn=1 if (z<c.y) else -1;l=sgn*pos.distance(c)
    # First seam vertices use precisely native lateral coordinate.
    if abs(arc-begin)<.01:l=(e-r['center'][0])*r['normal'][0]+(z-r['center'][1])*r['normal'][1]
    ps.append([e,z,arc,l])
   triangles.append({'points':ps,'crossing':in_cross((r['arc']+s['arc'])/2)})
 result={'schema':1,'mapSource':'OpenStreetMap contributors ODbL 1.0; https://api.openstreetmap.org/api/0.6/map.json?bbox=121.4775,31.2380,121.4856,31.2412','sourceSHA256':SOURCE_SHA,'origin':list(ORIGIN),'sourceWayIds':[177993351,226657316],'nativeSourceArcM':begin,'mappedContextArcM':path.length,'newGroundAreaM2':coverage,'groundTriangles':len(triangles),'groundCrossings':cross,'rows':rows,'triangles':triangles,'buildings':records,'reservedAgentIds':RESERVED,'limits':'Mapped exact way footprints/no overlap; inferred facade heights, roof shapes, paving width and crossings; no gameplay or surveyed heights; context only.'}
 x.output.write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
 print('buildings',[(q['id'],q['kind'],round(q['areaM2'],1)) for q in records]);print('path',begin,path.length,'rows',len(rows),'triangles',len(triangles),'area',coverage,'cross',cross)
if __name__=='__main__':main()
