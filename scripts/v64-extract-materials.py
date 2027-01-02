"""Private in-process material diagnostic; only hashes/metrics are committed."""
import sys,json,struct,io,os
from PIL import Image
src,out=sys.argv[1:]
b=open(src,'rb').read();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:]
meta=[];offset=0
with open(out,'wb') as f:
 for m in j['materials']:
  p=m.get('pbrMetallicRoughness',{});base=p.get('baseColorTexture');rec={'name':m.get('name',''),'alphaMode':m.get('alphaMode','OPAQUE'),'alphaCutoff':m.get('alphaCutoff',.5),'factor':p.get('baseColorFactor',[1,1,1,1]),'width':1,'height':1,'offset':offset,'wrapS':10497,'wrapT':10497}
  if base:
   tex=j['textures'][base['index']];view=j['bufferViews'][j['images'][tex.get('source',tex.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]['bufferView']]
   im=Image.open(io.BytesIO(raw[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']])).convert('RGBA')
   rec['nativeWidth'],rec['nativeHeight']=im.size
   im.thumbnail((256,256),Image.Resampling.LANCZOS)
   rec['width'],rec['height']=im.size
   sampler=j.get('samplers',[{}])[tex.get('sampler',0)];rec['wrapS']=sampler.get('wrapS',10497);rec['wrapT']=sampler.get('wrapT',10497)
   data=im.tobytes()
  else:data=b'\xff\xff\xff\xff'
  f.write(data);offset+=len(data);meta.append(rec)
print(json.dumps(meta))
