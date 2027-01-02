"""Generate PHB2 exact source span pins from existing native append-hook audit.
Regular family only; preserve four special bays + turret/upper order.
"""
import argparse,json,math
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('audit',type=Path);ap.add_argument('out',type=Path);args=ap.parse_args();a=json.loads(args.audit.read_text());e=json.loads(Path('reference/palace-engineering-v76.json').read_text());ph1=json.loads(Path('reference/palace-hero-bay-v1.json').read_text())
L=e['mappedStraightLengthM'];xs=(np.array(e['upperBayCentersPx'])-37)*L/395;bounds=np.r_[0,(xs[:-1]+xs[1:])/2,L];runs=[[0,5],[8,9],[12,13]];regs=[i for l,r in runs for i in range(l,r+1)];inside=[float(bounds[i]) for l,r in runs for i in range(l+1,r+1)];cuts=[[float(max(bounds[l],.22)),float(min(bounds[r+1],L-.22))] for l,r in runs]
m={q['globalIndex']:q for q in a['components']};selected={};families=[]
def mark(q,kind):
 i=q['globalIndex'];assert i not in selected and q['meshIndex'] in [25,26];selected[i]=[q['meshIndex'],q['start'],q['count'],q['positionSHA256'],q['normalSHA256'],kind,i]
for i in regs:
 x=float(xs[i]);sill=[q for q in m.values() if q['meshIndex']==26 and q['count']==96 and abs((q['lo'][0]+q['hi'][0])/2-x)<.002 and 6<q['lo'][1]<16 and abs(q['hi'][0]-q['lo'][0]-2.31)<.003];assert len(sill)==3,(i,len(sill));sill=sorted(sill,key=lambda q:q['lo'][1]);pediment=i%3!=2
 for j,q in enumerate(sill):
  start=q['globalIndex'];group=[m[k] for k in range(start,start+14)];assert [p['meshIndex'] for p in group]==[26,25,*([26]*5),25,*([26]*5),26];assert [p['count']//3 for p in group]==[32,20,*([100]*5),20,*([100]*5),12]
  for p in group:mark(p,'regular-return')
  if j==0 and pediment:
   peds=[m[k] for k in range(start+14,start+22)];assert all(p['meshIndex']==25 for p in peds) and [p['count']//3 for p in peds]==[12,800,*([24]*6)]
   for p in peds:mark(p,'regular-pediment')
 families.append({'bay':i,'center':x,'pediment':pediment,'sillComponentIds':[q['globalIndex'] for q in sill]})
for x in inside:
 pier=[];brackets=[]
 for q in m.values():
  if q['meshIndex'] not in [25,26]:continue
  l,r=np.array(q['lo']),np.array(q['hi']);wid=r[0]-l[0];mid=(l+r)/2
  if abs(mid[0]-x)>.002 or wid>.7:continue
  if 6.2<l[1]<18.64 and r[1]<18.65 and l[2]<-.015 and r[2]<.34 and q['count']==36:pier.append(q)
  if l[2]>.13 and r[2]<.55 and 9.9<l[1]<14.55 and r[1]<14.6 and q['count']==36:brackets.append(q)
 assert len(pier)==27,(x,len(pier));assert len(brackets)==4,(x,len(brackets))
 for q in pier:mark(q,'lower-boundary-pier')
 for q in brackets:mark(q,'lower-boundary-bracket')
bands=[]
for i in [10373,10374,10375,10406,10407,10408]:
 q=m[i];assert q['meshIndex']==26 and q['count']==36;bands.append({'component':i,'span':[q['meshIndex'],q['start'],q['count'],q['positionSHA256'],q['normalSHA256'],'old-strip',i],'exactBounds':[q['lo'],q['hi']]})
j={'schema':1,'id':'PHB2','sourceRoot':ph1['baseRoot'],'sourcePHB1':'16d509c2443b139a0fe95e8bbe2c9a8c71d51663','sourcePhotos':[ph1['sourceN11'],ph1['sourceN14']],'frame':a['frame'],'matchingRegularBays':regs,'specialsPreserved':[6,7,10,11],'regularRuns':runs,'clipIntervals':cuts,'internalRegularPierAxes':inside,'families':families,'boundedAuthoring':ph1['boundedAuthoring'],'wholeRemove':list(selected.values()),'clipOldBands':bands,'spanFields':['meshIndex','startVertex','vertexCount','sourcePositionSHA256','sourceNormalSHA256','kind','sourceComponentId'],'limits':'Source N11 directly resolves first three lower-window typologies, N14 oblique corroborates repeated regular family. Keep native pattern of seven regular pediments; source arch shape and bounded symmetric low relief authored from observed direct N11, not exact ornament survey. Preserve distinct special bays and turret; match exact old strip end cross-sections at run boundaries. No new V85 receiver UV.'}
args.out.write_text(json.dumps(j,separators=(',',':'))+'\n');print(json.dumps({'regularBays':regs,'runs':cuts,'selectedComponents':len(selected),'removedTriangles':sum(q[2]//3 for q in selected.values()),'sourceClippedTriangles':sum(q['span'][2]//3 for q in bands),'specialBays':j['specialsPreserved'],'pediments':sum(q['pediment'] for q in families)}))
