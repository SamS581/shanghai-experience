#!/usr/bin/env python3
"""Texture-resolution-only skyline LOD. Exact geometry/material/UV/node data; single atlas changes."""
import argparse, copy, hashlib, io, json, pathlib, struct
from PIL import Image, ImageCms, ImageOps
import numpy as np
EXPECTED='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
ATLAS_IMAGE=3
def sha(data): return hashlib.sha256(data).hexdigest()
def align4(n): return (n+3)&~3
def read_glb(data):
 magic,version,total=struct.unpack_from('<4sII',data)
 assert magic==b'glTF' and version==2 and total==len(data)
 jlen,jtype=struct.unpack_from('<I4s',data,12);assert jtype==b'JSON'
 j=json.loads(data[20:20+jlen]);n,kind=struct.unpack_from('<I4s',data,20+jlen);assert kind==b'BIN\0'
 b=data[28+jlen:28+jlen+n];assert len(b)==n and 28+jlen+n==len(data)
 return j,b
def write_glb(j,b):
 js=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode()
 js+=b' '*(align4(len(js))-len(js)); b+=b'\0'*(align4(len(b))-len(b))
 return struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(b))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(b),b'BIN\0')+b
def payload(j,b,i):
 v=j['bufferViews'][i]
 e=v.get('extensions',{}).get('EXT_meshopt_compression')
 if e is not None:assert e['buffer']==0;start=e.get('byteOffset',0);return b[start:start+e['byteLength']]
 assert v['buffer']==0;start=v.get('byteOffset',0);return b[start:start+v['byteLength']]
def patch(j,b,new_atlas):
 result=copy.deepcopy(j)
 index=j['images'][ATLAS_IMAGE]['bufferView'];view=j['bufferViews'][index]
 assert j['images'][ATLAS_IMAGE]['mimeType']=='image/jpeg' and view['buffer']==0
 off=view.get('byteOffset',0);end=align4(off+view['byteLength'])
 replacement=new_atlas+b'\0'*(align4(len(new_atlas))-len(new_atlas));delta=len(replacement)-(end-off)
 assert off%4==0 and delta%4==0
 for i,v in enumerate(result['bufferViews']):
  if i==index:v['byteLength']=len(new_atlas);continue
  for x in [v,v.get('extensions',{}).get('EXT_meshopt_compression')]:
   if x is None or x['buffer']!=0:continue
   start=x.get('byteOffset',0);finish=start+x['byteLength']
   assert finish<=off or start>=end, (i,'overlaps atlas')
   if start>=end:x['byteOffset']=start+delta
 result['buffers'][0]['byteLength']+=delta
 newb=b[:off]+replacement+b[end:]
 # All non-atlas source payloads remain byte identical, including every compressed buffer.
 for i in range(len(j['bufferViews'])):
  if i!=index:assert payload(j,b,i)==payload(result,newb,i),i
 # Restore altered buffer offsets/lengths and compare entire glTF semantic tree.
 normalized=copy.deepcopy(result)
 normalized['bufferViews']=copy.deepcopy(j['bufferViews'])
 normalized['buffers']=copy.deepcopy(j['buffers'])
 assert normalized==j
 return result,newb
def main():
 ap=argparse.ArgumentParser();ap.add_argument('source',type=pathlib.Path);ap.add_argument('--out',type=pathlib.Path,required=True);ap.add_argument('--widths',nargs='+',type=int,default=[1536,2048,2560,3072]);ap.add_argument('--quality',type=int,default=94);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 data=a.source.read_bytes();assert sha(data)==EXPECTED,'Exact native source pin mismatch'
 j,b=read_glb(data);atlasView=j['images'][ATLAS_IMAGE]['bufferView'];raw=payload(j,b,atlasView);im=Image.open(io.BytesIO(raw));assert im.mode=='RGB' and im.getexif().get(274,1)==1 and im.size==(5712,4284);icc=im.info.get('icc_profile');assert icc
 (a.out/'skyline-atlas-full-exact.jpg').write_bytes(raw)
 primitives=[p for m in j['meshes'] for p in m['primitives']]
 report={'sourceSha256':sha(data),'sourceBytes':len(data),'sourceAtlas':{'imageIndex':ATLAS_IMAGE,'bufferView':atlasView,'dimensions':list(im.size),'bytes':len(raw),'sha256':sha(raw),'iccSha256':sha(icc),'iccProfile':ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(icc))).strip()},'sourcePrimitives':len(primitives),'sourceTriangles':sum(j['accessors'][p['indices']]['count']//3 for p in primitives),'sourcePositionsByPrimitive':sum(j['accessors'][p['attributes']['POSITION']]['count'] for p in primitives),'nonAtlasPayloadBytes':sum(len(payload(j,b,i)) for i in range(len(j['bufferViews'])) if i!=atlasView),'candidates':[]}
 # Color values remain in original encoded Display P3; same profile and aspect, no chart rotation/crop.
 for w in a.widths:
  assert w%4==0 and 0<w<im.width;h=w*3//4
  lo=im.resize((w,h),Image.Resampling.LANCZOS)
  out=io.BytesIO();lo.save(out,format='JPEG',quality=a.quality,subsampling=0,optimize=True,icc_profile=icc)
  lowbytes=out.getvalue();decoded=Image.open(io.BytesIO(lowbytes));assert decoded.size==(w,h) and decoded.info['icc_profile']==icc
  result,newb=patch(j,b,lowbytes);glb=write_glb(result,newb);checkj,checkb=read_glb(glb)
  assert checkj==result
  for i in range(len(j['bufferViews'])):
   if i!=atlasView:assert payload(j,b,i)==payload(checkj,checkb,i)
  p=a.out/f'skyline-atlas-lod-{w}.glb';p.write_bytes(glb)
  # Isolated JPEG encoding error versus same-size ideal resize, not renderer or perceptual quality proof.
  d=np.asarray(decoded,dtype=np.float32)-np.asarray(lo,dtype=np.float32)
  report['candidates'].append({'file':p.name,'sha256':sha(glb),'bytes':len(glb),'transferReductionBytes':len(data)-len(glb),'atlasDimensions':[w,h],'atlasBytes':len(lowbytes),'atlasSha256':sha(lowbytes),'iccExact':True,'exactOtherPayloads':len(j['bufferViews'])-1,'exactGeometry':True,'nativeAtlasMipRGBAEstimateBytes':int(w*h*4*4/3),'sameSizeEncodingMAE':float(np.abs(d).mean()),'sameSizeEncodingPSNR':float(20*np.log10(255/np.sqrt(np.mean(d*d))))})
 (a.out/'skyline-atlas-lod-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
if __name__=='__main__':main()
