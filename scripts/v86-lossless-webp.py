#!/usr/bin/env python3
"""Optional EXT_texture_webp reduction with exact decoded RGBA+ICC and non-image bytes. Never replaces source GLB."""
import copy, hashlib, io, json, struct, sys
from pathlib import Path
from PIL import Image, features

def sha(x): return hashlib.sha256(x).hexdigest()
def decode_glb(b):
 magic,version,length,n,jtype=struct.unpack_from('<IIIII',b,0)
 assert (magic,version,length,jtype)==(0x46546c67,2,len(b),0x4e4f534a)
 j=json.loads(b[20:20+n]);size,typ=struct.unpack_from('<II',b,20+n);assert typ==0x004e4942
 D=b[28+n:28+n+size];assert len(D)==size and len(b)==28+n+size
 assert len(j['buffers'])==1 and not j['buffers'][0].get('uri')
 return j,D
def payload(j,d,i):
 v=j['bufferViews'][i];s=v.get('byteOffset',0);assert v['buffer']==0 and 0<=s<s+v['byteLength']<=len(d)
 return d[s:s+v['byteLength']]
def encode_glb(j,d):
 a=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
 a+=b' '*(-len(a)%4);d+=b'\0'*(-len(d)%4)
 return struct.pack('<IIIII',0x46546c67,2,28+len(a)+len(d),len(a),0x4e4f534a)+a+struct.pack('<II',len(d),0x004e4942)+d
def run(path,out):
 original=path.read_bytes();j,d=decode_glb(original);new=copy.deepcopy(j)
 image_ids={a['bufferView'] for a in j['images']}
 assert len(image_ids)==len(j['images']) and not image_ids.intersection(a.get('bufferView') for a in j['accessors'])
 assert not any(v.get('extensions') for v in j['bufferViews'])
 replacements={};records=[]
 for i,im in enumerate(j['images']):
  assert im['mimeType']=='image/png' and 'uri' not in im
  data=payload(j,d,im['bufferView']);src=Image.open(io.BytesIO(data));src.load()
  assert src.mode in ('RGB','RGBA')
  # DPI and interlacing do not affect decoded pixels. Preserve native ICC exactly.
  # Keep PNG if another color/transparency description cannot be carried exactly.
  keep=bool(set(src.info)-{'dpi','interlace','icc_profile','author'})
  options=dict(format='WEBP',lossless=True,quality=100,method=6,exact=True)
  profile=src.info.get('icc_profile')
  if profile:options['icc_profile']=profile
  target=io.BytesIO()
  if not keep:
   src.save(target,**options);w=target.getvalue();q=Image.open(io.BytesIO(w));q.load()
   exact=q.size==src.size and q.convert('RGBA').tobytes()==src.convert('RGBA').tobytes() and q.info.get('icc_profile')==profile
   if exact and len(w)<len(data):
    replacements[im['bufferView']]=w
    new['images'][i]['mimeType']='image/webp'
    for t in new['textures']:
     if t.get('source')==i:
      t.setdefault('extensions',{})['EXT_texture_webp']={'source':i};del t['source']
    records.append(dict(name=im.get('name'),source_bytes=len(data),webp_bytes=len(w),rgba_sha256=sha(src.convert('RGBA').tobytes()),icc_sha256=sha(profile) if profile else None,exact_decoded_rgba=True,source_description_keys=list(src.info)))
    print(path.name,im.get('name'),len(data),'=>',len(w),flush=True);continue
  records.append(dict(name=im.get('name'),source_bytes=len(data),webp_bytes=None,kept_original=True,source_description_keys=list(src.info)))
  print(path.name,im.get('name'),'original retained',flush=True)
 assert replacements
 for key in ('extensionsUsed','extensionsRequired'):
  new.setdefault(key,[]).append('EXT_texture_webp')
 # Repack every view at 4-byte alignment; preserve all non-image view payloads exactly.
 D=bytearray()
 for i,v in enumerate(new['bufferViews']):
  D.extend(b'\0'*(-len(D)%4));raw=replacements.get(i,payload(j,d,i));v['byteOffset']=len(D);v['byteLength']=len(raw);D.extend(raw)
 new['buffers'][0]['byteLength']=len(D);b=encode_glb(new,bytes(D));k,D2=decode_glb(b)
 assert len(b)<len(original)
 for i in range(len(j['bufferViews'])):
  if i not in replacements:assert payload(j,d,i)==payload(k,D2,i)
 for key in ('meshes','skins','nodes','animations','accessors','materials','scenes','scene'):
  assert j.get(key)==k.get(key),key
 for i in replacements:
  q=Image.open(io.BytesIO(payload(k,D2,i)));s=Image.open(io.BytesIO(payload(j,d,i)))
  assert q.convert('RGBA').tobytes()==s.convert('RGBA').tobytes() and q.info.get('icc_profile')==s.info.get('icc_profile')
 dest=out/(path.stem+'.lossless-webp.glb');dest.write_bytes(b)
 return dict(source=path.name,sourceSha256=sha(original),sourceBytes=len(original),file=dest.name,bytes=len(b),sha256=sha(b),saving=1-len(b)/len(original),unchangedAllNonImageBufferViews=True,unchangedGeometryAnimationSkinMaterialDeclarations=True,sourceTextures=records,visualParity='not browser tested; optional only')
if __name__=='__main__':
 assert features.check('webp')
 src,out=map(Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
 report=[run(p,out) for p in sorted(src.glob('civilian_?.glb'))];assert len(report)==2
 (out/'lossless-webp-audit.json').write_text(json.dumps(report,indent=2)+'\n')
 print([(r['source'],r['sourceBytes'],r['bytes'],r['saving']) for r in report],flush=True)
