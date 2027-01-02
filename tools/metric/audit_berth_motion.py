"""Independent actual water/pier-mask audit of the earlier mapped F05
rounded vessel footprint over its exact authored berth-clearance/chord path.
Not a marine navigation certification, surveyed mooring, or true trajectory.
"""
import argparse,json,math,hashlib,numpy as np
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('terminal',type=Path);p.add_argument('out',type=Path);a=p.parse_args();sha=hashlib.sha256(a.terminal.read_bytes()).hexdigest();assert sha=='aed66d31d4261f85834ba340b83bd44e605d14b1794521a6cf85332b6c5d923e'
R=Path('reference/metric-terminal-route.json');route=json.loads(R.read_text());W=json.loads(Path('reference/metric-river.json').read_text());t=json.loads(a.terminal.read_text());pierpolys=[w['en'] for b in t['data'].values() for w in b['ways'].values() if w['tags'].get('man_made')=='pier' and w['tags'].get('area')=='yes' and len(w['en'])>3]
b0,b1=route['berths']['west'],route['berths']['east'];wc,ec=np.array(b0['center']),np.array(b1['center']);wy,ey=b0['yaw'],b1['yaw'];ws=wc+21*np.array(b0['out']);es=ec+21*np.array(b1['out']);delta=es-ws;my=math.atan2(delta[0],delta[1]);
def smooth(t):return t*t*(3-2*t)
def pose(t):
 if t<.045:return wc+(ws-wc)*smooth(t/.045),wy
 if t>.955:return es+(ec-es)*smooth((t-.955)/.045),ey
 k=(t-.045)/.91;en=ws+(es-ws)*smooth(k);yaw=wy+(my-wy)*smooth(k/.095) if k<.095 else my+(ey-my)*smooth((k-.905)/.095) if k>.905 else my;return en,yaw
xy=np.array([(x,z) for z in np.linspace(-13.5,13.5,41) for x in np.linspace(-5.3,5.3,17) if math.hypot(max(0,abs(z)-(13.5-2.3)),max(0,abs(x)-(5.3-2.3)))<=2.3]);allpos=[]
for u in np.linspace(0,1,601):
 en,yaw=pose(u);co,si=math.cos(yaw),math.sin(yaw);r=np.array([[-co,-si],[si,-co]]);allpos.append(xy@r.T+en)
ps=np.concatenate(allpos)
def inside(p,r):
 r=np.array(r);x=p[:,0];y=p[:,1];out=np.zeros(len(x),dtype=bool)
 for a,b in zip(r,np.roll(r,-1,axis=0)):
  if a[1]==b[1]:continue
  q=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]);out^=q
 return out
def window(r):
 r=np.array(r);return np.where((ps[:,0]>=r[:,0].min())&(ps[:,0]<=r[:,0].max())&(ps[:,1]>=r[:,1].min())&(ps[:,1]<=r[:,1].max()))[0]
water=np.zeros(len(ps),bool)
for rings in W['water']:
 idx=window(rings[0]);hit=inside(ps[idx],rings[0]);
 for hole in rings[1:]:hit&=~inside(ps[idx],hole)
 water[idx]|=hit
pier=np.zeros(len(ps),bool)
for r in pierpolys:
 idx=window(r);pier[idx]|=inside(ps[idx],r)
result={'schema':1,'terminalSourceSHA256':sha,'terminalRouteSHA256':hashlib.sha256(R.read_bytes()).hexdigest(),'riverSourceSHA256':W['sourceSha256'],'timeSamples':601,'hullSamplesPerPose':len(xy),'totalSamples':len(ps),'waterOutside':int((~water).sum()),'pierOverlap':int(pier.sum()),'authoredCenterPathM':float(42+np.linalg.norm(delta)),'westBerthEN':wc.tolist(),'westClearEN':ws.tolist(),'eastClearEN':es.tolist(),'eastBerthEN':ec.tolist(),'yaw':[wy,my,ey],'durationAuthoredS':82,'limitations':'Exact earlier F05 modeled side-berth maneuver sampled against Overture water and OSM pier polygons. Not surveyed, not marine-engineering navigation, no claim of actual service trajectory.'};assert result['waterOutside']==result['pierOverlap']==0;assert len(ps)==388847
print(json.dumps(result,indent=2));a.out.write_text(json.dumps(result,indent=2)+'\n')
