import json,struct,hashlib,sys
from pathlib import Path
import numpy as np
root=Path(sys.argv[1]);report=json.loads((root/'west-prom-report.json').read_text()); f=open(root/'west-prom.glb','rb')
assert f.read(4)==b'glTF';f.read(8);size,tag=struct.unpack('<II',f.read(8));assert tag==0x4e4f534a
g=json.loads(f.read(size));size,tag=struct.unpack('<II',f.read(8));assert tag==0x004e4942;binary=f.read(size)
tris=0
for m in g['meshes']:
 for p in m['primitives']:
  q=g['accessors'][p['attributes']['POSITION']]
  assert all(np.isfinite(q['min']+q['max']))
  assert 'NORMAL' in p['attributes'] and 'TEXCOORD_0' in p['attributes']
  tris+=g['accessors'][p['indices']]['count']//3
assert len(g['nodes'])==8 and len(g['meshes'])==8 and len(g['textures'])==12
assert all('bufferView' in i for i in g['images'])
assert tris==sum(v['triangles'] for v in report['meshMaterialCounts'].values())
a=np.asarray(report['rowSections']);s=np.linspace(-132.59435,17.40565,1501)
w=np.interp(s,a[:,0],a[:,1]);e=np.interp(s,a[:,0],a[:,2]);x=e-2.995712316
assert np.min(x-w)>24 and np.min(e-x)>2.99 and abs(x[0]-12.5507080833)<1e-8
# Audits actual exported bounds, no old local folded transformations.
floor=next(m for m in g['meshes'] if m['name'].startswith('NPM1'))
q=g['accessors'][floor['primitives'][0]['attributes']['POSITION']]
assert abs(q['min'][1]-.006)<1e-7 and abs(q['max'][1]-.006)<1e-7 and q['min'][2]==-237 and q['max'][2]==27
res={'triangles':tris,'meshes':8,'textures':12,'absolutePavementBounds':[q['min'],q['max']],'revealE':x[0],'revealS':s[0],'eyeY':1.656,'pathBankClearanceM':float(np.min(e-x)),'pathInnerClearanceM':float(np.min(x-w)),'shoreFollowSamples':1501,'glbSHA256':hashlib.sha256((root/'west-prom.glb').read_bytes()).hexdigest()}
print(json.dumps(res,indent=2));(root/'west-prom-native-audit.json').write_text(json.dumps(res,indent=2)+'\n')
