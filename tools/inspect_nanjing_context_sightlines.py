"""Find candidate opaque context footprints along a fixed geographic eye-height view.
Horizontal ray intersection is a planning diagnosis only; it does not prove
that a facade is visible through actual higher/lower web geometry.
"""
import argparse,json,math
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--frame',type=Path,default=Path('reference/bund-frame.json'))
p.add_argument('--camera',type=float,nargs=2,default=(-118.06163622111475,-128.04055570477962))
p.add_argument('--bearings',type=float,nargs='+',default=list(range(225,301,5)))
p.add_argument('--max-distance',type=float,default=600)
a=p.parse_args()
data=json.loads(a.frame.read_text())
def cross(a,b):return a[0]*b[1]-a[1]*b[0]
def sub(a,b):return (a[0]-b[0],a[1]-b[1])
def intersect(origin,direction,ring):
    hits=[]
    for op,end in zip(ring,ring[1:]+ring[:1]):
        segment=sub(end,op);rel=sub(op,origin);denom=cross(direction,segment)
        if abs(denom)<1e-10:continue
        t=cross(rel,segment)/denom
        u=cross(rel,direction)/denom
        if t>=-1e-9 and -1e-9<=u<=1+1e-9:hits.append(max(0,t))
    return min(hits) if hits else None
for deg in a.bearings:
    r=math.radians(deg); direction=(math.sin(r),-math.cos(r))
    hits=[]
    for b in data['context']:
        if b['bank']!='west' or len(b['ring'])<3:continue
        d=intersect(a.camera,direction,b['ring'])
        if d is not None and d<=a.max_distance:
            hits.append({'distanceM':round(d,2),'id':b['id'],'name':b.get('name',''),'mappedHeightM':b.get('height')})
    print(json.dumps({'heading':deg,'firstHits':sorted(hits,key=lambda h:h['distanceM'])[:4]},ensure_ascii=False))
