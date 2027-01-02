"""Bound the off-berth ferry preview, not a berth/schedule reconstruction."""
import argparse,hashlib,json,math
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('terminal',type=Path);p.add_argument('output',type=Path);a=p.parse_args();sha=hashlib.sha256(a.terminal.read_bytes()).hexdigest();assert sha=='aed66d31d4261f85834ba340b83bd44e605d14b1794521a6cf85332b6c5d923e'
F=json.loads(Path('reference/bund-frame.json').read_text());W=json.loads(Path('reference/metric-river.json').read_text());terminal=json.loads(a.terminal.read_text());west=F['piers']['jinling']['en'];east=F['piers']['dongchang']['en'];d=math.dist(west,east);u=((east[0]-west[0])/d,(east[1]-west[1])/d);per=(-u[1],u[0]);pierpolys=[w['en'] for b in terminal['data'].values() for w in b['ways'].values() if w['tags'].get('man_made')=='pier' and w['tags'].get('area')=='yes' and len(w['en'])>3]
def inside(p,r):
 x,y=p;z=False
 for u,v in zip(r,r[1:]+r[:1]):
  if ((u[1]>y)!=(v[1]>y)) and x<(v[0]-u[0])*(y-u[1])/(v[1]-u[1])+u[0]:z=not z
 return z
def onwater(p):return any(inside(p,x[0]) and not any(inside(p,h) for h in x[1:]) for x in W['water']) and not any(inside(p,r) for r in pierpolys)
# Off-berth insets avoid both banks and mapped piers for a 27x10.6m hull
# conservatively extended .3m each side. Not a real approach/turn/dock.
w,e=28,38;bad=[];n=math.ceil((d-w-e+27.6)/.5)
for i in range(n+1):
 at=w-13.8+(d-w-e+27.6)*i/n
 for x in [-5.6,-4,-2,0,2,4,5.6]:
  g=(west[0]+u[0]*at+per[0]*x,west[1]+u[1]*at+per[1]*x)
  if not onwater(g):bad.append((at,x))
assert not bad
output={'schema':1,'terminalSourceSHA256':sha,'riverSourceSHA256':W['sourceSha256'],'sourceLicense':'© OpenStreetMap contributors, Overture Maps Foundation — ODbL 1.0','terminalChordM':d,'bearingDeg':math.degrees(math.atan2(u[0],-u[1]))%360,'terminalEN':[west,east],'startInsetM':w,'endInsetM':e,'previewLengthM':d-w-e,'previewDurationS':82,'sweptSampleCount':(n+1)*7,'sweepIntersections':0,'conservativeHull':[27.6,11.2],'reportedVesselLocal':{'widthM':10.6,'lengthM':27,'upperY':0,'lowerY':-2.72,'waterY':-3.52,'forward':'-Z','starboard':'+X','gateX':[ -5.22,5.22 ],'gateZ':0,'safeUpperRingX':[[-4.9,-4.12],[4.12,4.9]],'safeUpperRingZ':[-8,8]},'waterWorldY':-2.4,'deckWorldY':1.12,'sourceAssetSHA256':'08220a4b8e937840bc7cfc1b0a236a6a0b7740410d8cdf879f39390c71e6c215','limits':['Source-map polygon sampling, not marine-engineering navigation or actual ferry maneuvering. Vessel previews on safe off-berth chord, not a real dock/boarding connection.','True terminal-to-terminal chord 967.44m, preview 901.44m between offset stations; time compressed 82s, real trip ~10 min. No fabricated operational hours.','Real paired stairs/upper landing and exact berth grade not surveyed; upper ring supported native geometry only.']}
a.output.write_text(json.dumps(output,indent=2)+'\n');print(output['previewLengthM'],output['sweptSampleCount'],output['sweepIntersections'])
