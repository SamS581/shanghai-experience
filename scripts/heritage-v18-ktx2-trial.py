"""One renderer-independent GPU texture codec trial; original GLB remains intact.
Pinned official Basis Universal v3.0.0, UASTC LDR 4x4 KTX2 for Khronos glTF
KHR_texture_basisu. Keep original mip/color role and hair alpha semantics.
No external tool download here. Validate official encoder SHA by operator.
"""
from pathlib import Path
import argparse,struct,json,hashlib,copy,io,subprocess,tempfile
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--basisu',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True);binary=a.basisu.resolve();sha=lambda b:hashlib.sha256(b).hexdigest()
b=a.source.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:];roles={}
def role(t,k):
 tx=j['textures'][t['index']];i=tx['extensions']['EXT_texture_webp']['source'];prev=roles.get(i);assert prev is None or prev==k;roles[i]=k
for mat in j['materials']:
 p=mat.get('pbrMetallicRoughness',{});
 if 'baseColorTexture' in p:role(p['baseColorTexture'],'srgb')
 if 'metallicRoughnessTexture' in p:role(p['metallicRoughnessTexture'],'linear')
 if 'normalTexture' in mat:role(mat['normalTexture'],'normal')
assert set(roles)==set(range(len(j['images'])));views={x['bufferView']:i for i,x in enumerate(j['images'])};out=bytearray();stats=[]
with tempfile.TemporaryDirectory(dir=a.out) as temp:
 work=Path(temp)
 for k,v in enumerate(j['bufferViews']):
  off=v.get('byteOffset',0);data=raw[off:off+v['byteLength']];original=data
  if k in views:
   i=views[k];im=j['images'][i];role_name=roles[i];color=Image.open(io.BytesIO(data)).convert('RGBA');alpha=np.asarray(color)[:,:,3];has_alpha=bool((alpha<255).any());path=work/f'texture-{i}.png';color.save(path);dest=work/f'texture-{i}.ktx2';cmd=[str(binary),'-ktx2','-uastc','-uastc_level','2','-mipmap','-no_multithreading', '-srgb' if role_name=='srgb' else '-linear','-force_alpha' if has_alpha else '-no_alpha','-output_file',str(dest),str(path)];
   if role_name=='normal':cmd.insert(1,'-normal_map')
   run=subprocess.run(cmd,cwd=work,capture_output=True,text=True);assert run.returncode==0,(run.stdout[-2000:],run.stderr[-2000:]);data=dest.read_bytes();assert data[:12]==b'\xabKTX 20\xbb\r\n\x1a\n';fmt,ts,w,h,depth,layers,faces,levels,superc,dfdo,dfdl=struct.unpack_from('<11I',data,12);model,prim,transfer,flags=struct.unpack_from('<4B',data,dfdo+12);assert (w,h)==color.size and levels==max(w,h).bit_length() and transfer==(2 if role_name=='srgb' else 1);valid=subprocess.run([str(binary),'-validate',str(dest)],cwd=work,capture_output=True,text=True);assert valid.returncode==0,(valid.stdout[-1000:],valid.stderr[-1000:]);
   stats.append({'name':im.get('name'),'role':role_name,'alphaOriginal':has_alpha,'alphaCoverage42':float((alpha>=round(.42*255)).mean()),'dimensions':[w,h],'mipLevels':levels,'dfdModel':model,'dfdTransfer':transfer,'supercompression':superc,'sourceBytes':len(original),'ktx2Bytes':len(data),'sourceSHA256':sha(original),'ktx2SHA256':sha(data),'officialValidate':True,'estimatedNativeBC7MipBytes':sum(max(1,(max(1,w>>l)+3)//4)*max(1,(max(1,h>>l)+3)//4)*16 for l in range(levels))});im['mimeType']='image/ktx2';print(im.get('name'),role_name,color.size,'alpha',has_alpha,'KTX2',len(data),'transfer',transfer,flush=True)
  while len(out)%4:out.append(0)
  v['byteOffset']=len(out);v['byteLength']=len(data);out.extend(data)
for tx in j['textures']:tx['extensions']={'KHR_texture_basisu':tx['extensions']['EXT_texture_webp']}
j['extensionsUsed']=['KHR_texture_basisu' if s=='EXT_texture_webp' else s for s in j.get('extensionsUsed',[])];j['extensionsRequired']=list(set(['KHR_texture_basisu']+[s for s in j.get('extensionsRequired',[]) if s!='EXT_texture_webp']))
orig=json.loads(b[20:20+n]);assert orig['accessors']==j['accessors'] and orig['animations']==j['animations'] and orig['skins']==j['skins'] and orig['meshes']==j['meshes'];nonimage=0
for k,v in enumerate(orig['bufferViews']):
 if k in views:continue
 q=j['bufferViews'][k];assert raw[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]==out[q['byteOffset']:q['byteOffset']+q['byteLength']];nonimage+=1
while len(out)%4:out.append(0)
j['buffers']=[{'byteLength':len(out)}];js=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();js+=b' '*((-len(js))%4);glb=struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(out))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(out),b'BIN\0')+out;(a.out/a.source.name).write_bytes(glb)
(a.out/'ktx2-trial-manifest.json').write_text(json.dumps({'model':a.source.name,'sourceSHA256':sha(b),'ktx2GLBSHA256':sha(glb),'basisuRelease':'v3.0.0','basisuBinarySHA256':sha(binary.read_bytes()),'sourceBytes':len(b),'ktx2GLBBytes':len(glb),'exactNonImageBufferViews':nonimage,'estimatedNativeBC7MipBytes':sum(x['estimatedNativeBC7MipBytes'] for x in stats),'maps':stats,'limits':'Official encoder validate accepted KTX2 blocks, sRGB/linear DFD tags and dimensions/mips checked. No actual browser decode, GPU residency, or visual quality claim; hardware may transcode to BC7/ASTC/ETC2 or RGBA fallback.'},indent=2))
