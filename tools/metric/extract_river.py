"""Deterministic ODbL river/land surface source extraction; local Parquet only.
Requires DuckDB spatial extension. Source is the pinned 2026-12-16.0 Overture
water subset (no external requests performed by this script).
"""
import argparse,hashlib,json
from pathlib import Path
import duckdb
P=argparse.ArgumentParser(); P.add_argument('source',type=Path); P.add_argument('output',type=Path); a=P.parse_args()
SHA='ec8ae00e72c351977e49cc23305ea6319c963ef50193c6998a487abf26ce6508'
assert hashlib.sha256(a.source.read_bytes()).hexdigest()==SHA,'Unexpected source archive'
lat,lon=31.2397,121.48613; ex,sy=95179.16953127626,111125.
# Full mapped water extent resolves both shorelines and the south ferry chord.
bounds=[-900,-1080,2600,1400]
x0,s0,x1,s1=bounds; w,s,e,n=lon+x0/ex,lat-s1/sy,lon+x1/ex,lat-s0/sy
c=duckdb.connect();c.execute('LOAD spatial')
source=str(a.source.resolve()).replace("'","''")
rows=c.sql(f"SELECT id, sources FROM read_parquet('{source}') WHERE class='river' AND ST_Dimension(geometry)=2 AND ST_Intersects(geometry,ST_MakeEnvelope({w},{s},{e},{n})) ORDER BY id").fetchall()
assert rows
q=f"WITH extent AS (SELECT ST_MakeEnvelope({w},{s},{e},{n}) g), r AS (SELECT ST_Intersection(ST_Union_Agg(geometry),(SELECT g FROM extent)) g FROM read_parquet('{source}') WHERE class='river' AND ST_Dimension(geometry)=2 AND ST_Intersects(geometry,(SELECT g FROM extent))) SELECT ST_AsGeoJSON(r.g), ST_AsGeoJSON(ST_Difference(extent.g,r.g)),ST_IsValid(r.g),ST_Area(r.g),ST_Area(extent.g) FROM extent,r"
water,land,valid,wa,ta=c.sql(q).fetchone(); assert valid and 0<wa<ta

def polys(g):
    g=json.loads(g); kind=g['type']; coords=g.get('coordinates')
    if kind=='GeometryCollection': return [v for part in g['geometries'] for v in polys(json.dumps(part)) if v]
    if kind=='Polygon': coords=[coords]
    elif kind!='MultiPolygon': return []
    return [[[[round((x-lon)*ex,5),round((lat-y)*sy,5)] for x,y,*_ in ring[:-1]] for ring in p] for p in coords]
output={'schema':1,'origin':[lat,lon],'scale':[ex,sy],'boundsEN':bounds,'sourceSha256':SHA,'sourceRelease':'2026-12-16.0','sourceLicense':'© OpenStreetMap contributors, Overture Maps Foundation — ODbL 1.0','sourceIds':[i for i,_ in rows],'areaM2':{'water':wa*ex*sy,'land':(ta-wa)*ex*sy},'water':polys(water),'land':polys(land),'limitations':['Exact geographic polygon boundaries; water height -2.4m and land height 0m are inferred, not surveyed.','Clipped at source window; outside context not represented.']}
assert output['water'] and output['land'];a.output.parent.mkdir(exist_ok=True,parents=True);a.output.write_text(json.dumps(output,separators=(',',':'),ensure_ascii=False)+'\n')
print('source features',len(rows),'water area m²',output['areaM2']['water'],'land',output['areaM2']['land'],'rings',sum(map(len,output['water'])),sum(map(len,output['land'])))
