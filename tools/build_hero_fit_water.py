"""Reproduce the expanded ODbL Huangpu navigable cross-section reference.
The fixed API response is version 63; don't silently use later geometry.
The source is public waterway map, not photo-derived geometry or safe-navigation data.
"""
import json,math,hashlib,sys
from pathlib import Path
src=Path(sys.argv[1]);out=Path(sys.argv[2]);data=src.read_bytes()
assert hashlib.sha256(data).hexdigest()=="641e0c2f31b12ddf8b4a701ad6de38ab1374b61785940ac549cd327b589bbf2a"
a=json.loads(data);w=next(e for e in a['elements'] if e['type']=='way');assert w['id']==71118583 and w['version']==63
nodes={e['id']:(e['lat'],e['lon']) for e in a['elements'] if e['type']=='node'};E=111320*math.cos(math.radians(31.2397));r=[((nodes[id][1]-121.48613)*E,(31.2397-nodes[id][0])*111125) for id in w['nodes']]
rows=[]
for s in range(-1340,2530,3):
 xs=sorted(a[0]+(b[0]-a[0])*(s-a[1])/(b[1]-a[1]) for a,b in zip(r,r[1:]) if (a[1]<=s<b[1]) or (b[1]<=s<a[1]))
 if len(xs)<2:continue
 assert len(xs)%2==0
 lo,hi=max(zip(xs[::2],xs[1::2]),key=lambda v:v[1]-v[0])
 if hi-lo>20:rows.append([s,round(lo,3),round(hi,3)])
out.write_text(json.dumps({'source':'OpenStreetMap contributors ODbL 1.0; https://www.openstreetmap.org/copyright','way':71118583,'version':63,'source_sha256':hashlib.sha256(data).hexdigest(),'coordinates':'same local WGS84-derived EN frame, widest water interval per cross-section','rows':rows},separators=(',',':'))+'\n')
print(len(rows),rows[0],rows[-1])
