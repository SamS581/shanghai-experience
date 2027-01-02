"""Independent baseline/candidate GLB structure and source material gate."""
import argparse,hashlib,json,struct
from pathlib import Path
import numpy as np
p=argparse.ArgumentParser();p.add_argument('base',type=Path);p.add_argument('candidate',type=Path);a=p.parse_args()
def open_glb(p):
 m=np.memmap(p,mode='r',dtype='uint8');magic,version,size=struct.unpack_from('<III',m,0);assert magic==0x46546c67 and version==2 and size==p.stat().st_size
 l,typ=struct.unpack_from('<II',m,12);assert typ==0x4e4f534a
 j=json.loads(bytes(m[20:20+l]));bl,bt=struct.unpack_from('<II',m,20+l);assert bt==0x004e4942
 return j,m[28+l:28+l+bl]
x,A=open_glb(a.base);y,B=open_glb(a.candidate);assert np.array_equal(A,B[:len(A)])
assert len(x['meshes'])==len(y['meshes'])==246 and x['nodes']==y['nodes'] and x['scenes']==y['scenes']
assert x['accessors']==y['accessors'][:len(x['accessors'])] and x['bufferViews']==y['bufferViews'][:len(x['bufferViews'])]
tris=0;colors=[]
for old,new in zip(x['meshes'],y['meshes']):
 assert old['name']==new['name']
 q=old['primitives'][0];r=new['primitives'][0];assert q['indices']==r['indices'] and q['material']==r['material']
 assert all(r['attributes'][k]==v for k,v in q['attributes'].items())
 tris+=x['accessors'][q['indices']]['count']//3
 if 'COLOR_0' in r['attributes']:
  c=y['accessors'][r['attributes']['COLOR_0']];assert c['type']=='VEC4' and c['componentType']==5121 and c['normalized'] and c['count']==x['accessors'][q['attributes']['POSITION']]['count'];v=y['bufferViews'][c['bufferView']];z=B[v['byteOffset']:v['byteOffset']+v['byteLength']].reshape(-1,4);assert np.all(z[:,3]==255)
  id=y['materials'][r['material']]['extras']['nativeSourceMaterial'];colors.append(id)
assert tris==1552693 and set(colors)=={51,62,77,81,85,86}
roles={};emit=[];fixtures=[]
for m in y['materials']:
 z=m['extras'];id=z['nativeSourceMaterial'];assert not any(v>0 for v in m.get('emissiveFactor',[0,0,0]))
 if 'westGlassModel' in z:
  assert m['alphaMode']=='BLEND' and not z.get('fixture') and 'westNightEmission' not in z
  roles[id]=z['westGlassModel']
 if 'westNightEmission' in z:
  e=z['westNightEmission'];assert e['nightScale']<=1.3 and all(v>=0 for v in e['linearRGB']);emit.append(id)
  if z.get('fixture'):fixtures.append(id)
  else:assert max(e['linearRGB'])<=.30000001
assert set(roles)=={22,58,7,103,105,177,178,219,226,172,184}
assert set(fixtures)=={32,37,42,57,67,109,116,135,163,210}
assert set(emit)&set(roles)==set() and not any(i in emit for i in [30,176,186,227,230,187,120])
print(json.dumps({'nativeTriangles':tris,'meshes':len(y['meshes']),'geometrySourceBinaryIdentical':True,'existingAccessorAndBufferViewsIdentical':True,'graniteSourceMeshIDs':colors,'glassIDs':roles,'dayEmissionZeroAllNative':True,'emissionCount':len(emit),'actualFixtureIDs':fixtures,'newDraws':0,'actualPrimaryRenderVerified':False},indent=2))
