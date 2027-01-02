"""Static exact source, metric & rights hygiene checks for two already compiled GLBs."""
import sys,json,hashlib,struct,math
from pathlib import Path
hero,ctx,source=map(Path,sys.argv[1:4])
def glb(path):
 b=path.read_bytes();magic,v,n=struct.unpack_from('<4sII',b);assert magic==b'glTF' and v==2 and n==len(b)
 l,t=struct.unpack_from('<II',b,12);assert t==0x4e4f534a;d=json.loads(b[20:20+l]);assert all(not x.get('uri') for k in ('images','buffers') for x in d.get(k,[]));return d
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
h=glb(hero/'Pudong-phase2-hero.glb');c=glb(ctx/'Pudong-phase2-east-context.glb');hr=json.loads((hero/'pudong-hero-report.json').read_text());cr=json.loads((ctx/'pudong-east-context-report.json').read_text());ex=json.loads((ctx/'pudong-east-context-exclusions.json').read_text())
assert len(h['meshes'])==20 and len(h['images'])==10
assert len(c['meshes'])==244 and len(c['images'])==16
assert all(x.get('name','').startswith(('swfc-','jinmao-','shanghai-','pearl-')) for x in h['images'])
assert all(x.get('name','').startswith(('context-','convention-globe-')) for x in c['images'])
assert sorted(ex['rootProxySuppressIDs'])==sorted(cr['rootProxySuppressIDs'])
ids={x['id'] for x in json.loads(source.read_text())['context'] if x['bank']=='east'}
assert set(ex['rootProxySuppressIDs'])==ids and not set(ex['remainingRootEastProxyIDs'])
assert set(ex['rootProxySuppressIDs']).isdisjoint({'10691100','40778038','165792123','376075961'})
assert max(r['maxOutsideM'] for r in cr['solidReplacements'])<.46
for role,H in [('swfc',492),('pearl',468),('shanghai',632),('jinmao',420.5)]:
 assert abs(hr['heroes'][role]['finalBoundsENZ'][1][2]-H)<.1
assert hr['heroes']['shanghai']['crownCalibration']['preservedAllXY']
assert hr['heroes']['shanghai']['appliedDeltaENZ']==[0,0,4]
print(json.dumps({'heroSha256':sha(hero/'Pudong-phase2-hero.glb'),'contextSha256':sha(ctx/'Pudong-phase2-east-context.glb'),'heroMeshNodes':len(h['meshes']),'contextMeshes':len(c['meshes']),'authoredOnlyImages':26,'removedEastProxyIDs':len(ids),'westProxyIDsUnaffected':True,'maxSourceSolidFootprintOutsideM':max(r['maxOutsideM'] for r in cr['solidReplacements']),'publishedHeightsPass':True,'browserVerification':'parent primary integrated entry separately; this static audit does not replace visual proof'},indent=2))
