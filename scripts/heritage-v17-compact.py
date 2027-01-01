"""Conservative proof texture tier: 1024 color/normal/opacity, 512 roughness.
Original WebP asset archive remains immutable. No adjustment of mesh, weights,
source animation/accessors, or color transform beyond alpha-aware downsampling.
For release prefer KTX2 hardware compression at full source detail, after visual QA.
"""
from pathlib import Path
import argparse,io,struct,json,hashlib
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--new',type=Path,required=True);ap.add_argument('--old',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest();stats=[]
for src in sorted(list(a.new.glob('*.glb'))+list(a.old.glob('*.glb'))):
 b=src.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:];out=bytearray();views={x['bufferView']:x for x in j['images']};imgstats=[];same=0
 for k,v in enumerate(j['bufferViews']):
  off=v.get('byteOffset',0);data=raw[off:off+v['byteLength']];original=data
  if k in views:
   name=views[k]['name'];p=Image.open(io.BytesIO(data));before=p.size;limit=512 if 'rough' in name else 1024
   if max(before)>limit:
    p.thumbnail((limit,limit),Image.Resampling.LANCZOS);bio=io.BytesIO();p.save(bio,format='WEBP',quality=96,method=4);data=bio.getvalue()
   imgstats.append({'name':name,'before':before,'after':p.size,'sourceSHA':sha(original),'compiledSHA':sha(data),'bytes':len(data)})
  else:same+=1
  while len(out)%4:out.append(0)
  v['byteOffset']=len(out);v['byteLength']=len(data);out.extend(data)
 while len(out)%4:out.append(0)
 j['buffers']=[{'byteLength':len(out)}];js=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*((-len(js))%4);glb=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out;(a.out/src.name).write_bytes(glb)
 # Assert actual logical binary accessor data unchanged, rather than only counts.
 orig=json.loads(b[20:20+n]);assert orig['accessors']==j['accessors'] and orig['animations']==j['animations'] and orig['skins']==j['skins'] and orig['meshes']==j['meshes']
 for i,v in enumerate(orig['bufferViews']):
  if i in views:continue
  q=j['bufferViews'][i];assert raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]==out[q['byteOffset']:q['byteOffset']+q['byteLength']]
 refs=sum(x['after'][0]*x['after'][1]*4*4/3 for x in imgstats);stats.append({'name':src.name,'sourceSHA256':sha(b),'sha256':sha(glb),'bytes':len(glb),'untouchedBufferViews':same,'images':imgstats,'estimatedRGBA8MipBytes':round(refs)});print(src.name,len(glb),round(refs/1048576,2),flush=True)
for name in ('ROCKETBOX-LICENSE.md','THIRD_PARTY_NOTICES.md'):(a.out/name).write_bytes((a.new/name).read_bytes())
(a.out/'compact-manifest.json').write_text(json.dumps({'models':stats,'estimatedTotalRGBA8MipBytes':sum(x['estimatedRGBA8MipBytes'] for x in stats),'limit':'Proof-tier only, normal/roughness/color maps downsampled; geometry and skin/animation buffers exact. No hardware texture format or actual GPU memory measured.'},indent=2))
