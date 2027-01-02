"""Derive a real-distance Nanjing arrival–Bund–Jinling road ferry walk.

Uses the prior pinned OSM source path topology and the native promenade's
measured-design shoreline envelope. Footway widths, grades, installations and
public access remain unsurveyed; route is a bounded development corridor.
No external API calls, no geographic shortening, no ferry teleport.
"""
import argparse,hashlib,json,math,bisect
from pathlib import Path
P=argparse.ArgumentParser();P.add_argument('connector',type=Path);P.add_argument('promenade',type=Path);P.add_argument('output',type=Path);a=P.parse_args()
SHA=['76f0d11bf97f6bdb112e5685dbef953456cef6bb8822f26e0dab12c9477aa154','1c833d3dfabbd7dab32324fc7147bc61e1cf0ed06cdfd940f5f9fc5f29e4bf02'];assert [hashlib.sha256(p.read_bytes()).hexdigest() for p in (a.connector,a.promenade)]==SHA
R=json.loads(Path('reference/metric-river.json').read_text()); C=json.loads(Path('reference/metric-context.json').read_text())['context'];F=json.loads(Path('reference/bund-frame.json').read_text());W=json.loads(a.connector.read_text());P=json.loads(a.promenade.read_text());reveal=F['stations']['reveal'];start=F['nanjingPedestrianEndEN'];pier=W['ways']['160033700']['en'];row=P['rowSections'];way=W['ways'];off=2.995712316;shore=[(e-off,s) for s,lo,e in row if reveal[1]+1e-5<s<=27];os=way['909213000'];aa=os['en'][5];bb=os['en'][6];k=(27-aa[1])/(bb[1]-aa[1]);join=(aa[0]+k*(bb[0]-aa[0]),27);south=os['en'][6:];outer=way['909084827'];i=outer['nodes'].index('8440881676');j=outer['nodes'].index('10050169347');terminal=way['914661627'];q=terminal['nodes'].index('10050169347');end=terminal['en'][:q][::-1];points=[start,reveal]+shore+[join]+south+outer['en'][i+1:j+1]+end
points=[tuple(p) for i,p in enumerate(points) if i==0 or math.dist(p,points[i-1])>1e-5]
# Endpoint is physically at the terminal map point on the edge of its area.
# Stop on the landward approach, not the water edge, pending a real boarding gate.
last=points[-1];previous=points[-2];unit=[(last[i]-previous[i])/math.dist(last,previous) for i in [0,1]];points[-1]=tuple(last[i]-1.25*unit[i] for i in [0,1]);assert math.dist(points[-1],last)>1

def inside(p,r):
 x,y=p;z=False
 for u,v in zip(r,r[1:]+r[:1]):
  if ((u[1]>y)!=(v[1]>y)) and x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]:z=not z
 return z

def bbox(r):return(min(v[0] for v in r),max(v[0] for v in r),min(v[1] for v in r),max(v[1] for v in r))
land=[(bbox(r[0]),r) for r in R['land']];boxes=[(bbox(c['ring']),c) for c in C if c['bank']=='west'];pb=bbox(pier)
def bounded(p,b):return b[0]<=p[0]<=b[1] and b[2]<=p[1]<=b[3]
def safe(p):
 if not ((bounded(p,pb) and inside(p,pier)) or any(bounded(p,b) and inside(p,r[0]) and not any(inside(p,h) for h in r[1:]) for b,r in land)):return False
 return not any(bounded(p,b) and inside(p,c['ring']) for b,c in boxes)
dist=[0.]
for u,v in zip(points,points[1:]):dist.append(dist[-1]+math.dist(u,v))
def interpolate(d):
 d=max(0,min(dist[-1],d));i=min(len(points)-2,max(0,bisect.bisect_right(dist,d)-1));t=(d-dist[i])/(dist[i+1]-dist[i]);return tuple(points[i][k]+t*(points[i+1][k]-points[i][k]) for k in (0,1))
def tangent(d):
 u,v=interpolate(max(0,d-.5)),interpolate(min(dist[-1],d+.5));length=math.dist(u,v);return tuple((v[k]-u[k])/length for k in (0,1))
# conservative round body footprint. Source paths don't specify walkable width;
# lateral freedom is capped at these proven-clear *map* bands, not an actual
# verification of all small fixtures. At arbitrary bends we include diagonal probes.
samples=[];n=math.ceil(dist[-1]/.4);fail=[]
for i in range(n+1):
 d=dist[-1]*i/n;e,s=interpolate(d);te,ts=tangent(d)
 # right in EN coordinates is (-ts,te). Keep at least 0.29m body margin.
 def good(off):
  x=e-ts*off;y=s+te*off
  return all(safe((x+math.cos(k*math.pi/4)*.29,y+math.sin(k*math.pi/4)*.29)) for k in range(8)) and safe((x,y))
 if not good(0):fail.append((d,e,s));l=r=0
 else:
  def bound(sign):
   val=0
   for w in [.2,.4,.6,.8,1.,1.15]:
    if not good(sign*w):break
    val=w
   return val
  l,r=bound(-1),bound(1)
 samples.append([round(d,5),l,r])
print('centerline',round(dist[-1],3),'m','samples',len(samples),'failed bodies',len(fail), 'first failures',fail[:8]);assert not fail,'Mapped body intersects shoreline or source footprint'
# Restrict neighboring sample widths to minimum for interpolation safety.
for i in range(len(samples)-1):
 for col in (1,2):samples[i][col]=min(samples[i][col],samples[i+1][col])
output={'schema':1,'origin':F['origin'],'license':'© OpenStreetMap contributors, Overture Maps Foundation — ODbL 1.0','sourceSHA256':{'connector':SHA[0],'promenade':SHA[1],'river':R['sourceSha256']},'wayIds':['909213000','909084827','914661627','160033700'],'pointsEN':[list(v) for v in points],'cumulativeM':dist,'lateralM':samples,'revealM':dist[1],'lengthM':dist[-1],'endMarginM':1.25,'pierRingEN':pier,'limits':['1:1 horizontal metres. North–south curved native shoreline foreground; source OSM footway centerline from S27 onward. The Nanjing-to-reveal segment and short join follow a measured mapped-clear apron, not an independently surveyed walkway centerline.','Land and mapped footprint envelope checks with 0.29m body radius. Elevations leveled to modeled ground datum; real grade, exact lateral width and public access not surveyed. No claim of ferry boarding support beyond route endpoint.','Walk is longer than authored 240m Act3; retain true geography instead of warping. Length is developmental route, not final tour timing.']}
a.output.write_text(json.dumps(output,separators=(',',':'))+'\n')
