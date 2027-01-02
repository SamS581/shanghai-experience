"""Exact medium native geometry, original source texture mip derivative.
No source photo/skin recoloring, no geometry simplification. CPU analytic
linear filtering and lossless WebP storage; actual GPU visual gate pending.
Run from repo root: python scripts/v74-texture-tier.py [512 256]
"""
import os,sys,io,struct,json,hashlib,time
from pathlib import Path
import numpy as np
from PIL import Image
pins=json.load(open('v79-extra-source-pins.json'))
tiers=[int(x) for x in sys.argv[1:]] or [512,256]
assert set(tiers)<={512,256}
def sha(b):return hashlib.sha256(b).hexdigest()
def get_glb(b):
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);assert b[24+n:28+n]==b'BIN\0'
 return j,b[28+n:28+n+struct.unpack_from('<I',b,20+n)[0]]
def make_glb(j,buf):
 raw=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();raw+=b' '*((-len(raw))%4);buf+=b'\0'*((-len(buf))%4)
 return struct.pack('<4sII',b'glTF',2,12+8+len(raw)+8+len(buf))+struct.pack('<I4s',len(raw),b'JSON')+raw+struct.pack('<I4s',len(buf),b'BIN\0')+buf
def lin(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def enc(x):return np.where(x<=.0031308,12.92*x,1.055*np.maximum(x,0)**(1/2.4)-.055)
def role_map(j):
 tex={}
 for m in j['materials']:
  for k,p in [('baseColorTexture',m.get('pbrMetallicRoughness',{}).get('baseColorTexture')),('metallicRoughnessTexture',m.get('pbrMetallicRoughness',{}).get('metallicRoughnessTexture')),('normalTexture',m.get('normalTexture')),('occlusionTexture',m.get('occlusionTexture')),('emissiveTexture',m.get('emissiveTexture'))]:
   if p is None:continue
   v=j['textures'][p['index']]['extensions']['EXT_texture_webp']['source'];tex.setdefault(v,set()).add('srgb' if k in ['baseColorTexture','emissiveTexture'] else 'linear')
 assert all(len(v)==1 for v in tex.values())
 return {k:next(iter(v)) for k,v in tex.items()}
def mip(im,tier,role):
 w,h=im.size;k=max(1,max(w,h)//tier);assert w%k==0 and h%k==0 and k in [1,2,4]
 a=np.asarray(im).astype(np.float32)/255.;alpha=a.shape[-1]==4
 a0=a.copy()
 if role=='srgb':a[:,:,:3]=lin(a[:,:,:3])
 m=a.reshape(h//k,k,w//k,k,a.shape[-1]).mean(axis=(1,3))
 if role=='srgb':m[:,:,:3]=enc(m[:,:,:3])
 # Straight source alpha is independently averaged, matching a source RGBA
 # texel footprint and preserving BLEND semantics, not inventing a hard mask.
 q=np.rint(np.clip(m,0,1)*255.).astype(np.uint8)
 dst=Image.fromarray(q,im.mode);out=io.BytesIO();dst.save(out,'WEBP',lossless=True,method=4,exact=True);raw=out.getvalue();dec=np.asarray(Image.open(io.BytesIO(raw)).convert(im.mode));assert np.array_equal(dec,q)
 err=np.abs(dec.astype(float)-m*255.)
 report={'sourceSize':[w,h],'size':[w//k,h//k],'role':role,'mode':im.mode,'sourceAlpha':bool(alpha),'maxQuantization':float(err.max()),'meanQuantization':float(err.mean()),'losslessStoragePixels':True}
 if alpha:
  report['alphaMeanSource']=float(a0[:,:,3].mean());report['alphaMeanMip']=float(dec[:,:,3].mean()/255.);report['alphaMeanDifference']=abs(report['alphaMeanSource']-report['alphaMeanMip'])
  report['alphaCoverageSourceAtHalf']=float((a0[:,:,3]>=.5).mean());report['alphaCoverageMipAtHalf']=float((dec[:,:,3]>=128).mean())
 return raw,report

outpins={'schema':1,'derivative':'exact V74 source medium geometry; analytic mip texels only; explicit reversible optional tier','source':'v79-extra-source-pins.json','tiers':{}}
proof={'tiers':{},'limits':'Source original WebP decoded, source base color sRGB linear-light box average; normal/roughness independent linear components; source straight alpha averaged with no mask. Lossless output storage after quantization. No actual browser render or hardware VRAM measurement.'}
for tier in tiers:
 target=Path(f'v79-extra-mip{tier}-assets');target.mkdir(exist_ok=True);outpins['tiers'][str(tier)]={};proof['tiers'][str(tier)]=[]
 for id,p in pins['models'].items():
  original=Path(p['path']).read_bytes();assert len(original)==p['bytes'] and sha(original)==p['sha256']
  j,bin=get_glb(original);roles=role_map(j);imViews={im['bufferView']:i for i,im in enumerate(j['images'])};assert len(imViews)==len(j['images'])
  assert not any(a.get('bufferView') in imViews for a in j['accessors'])
  buf=bytearray();views=[];ims=[]
  def repack(v,raw):
   assert v.get('buffer',0)==0;buf.extend(b'\0'*((-len(buf))%4));v['byteOffset']=len(buf);v['byteLength']=len(raw);buf.extend(raw)
  for i,v in enumerate(j['bufferViews']):
   if i in imViews:
    idx=imViews[i];o=v.get('byteOffset',0);raw=bin[o:o+v['byteLength']];im=Image.open(io.BytesIO(raw));im.load();assert im.mode in ['RGB','RGBA']
    replacement,report=mip(im,tier,roles[idx]);repack(v,replacement)
    ims.append({'image':j['images'][idx].get('name'),'originalSHA256':sha(raw),'sha256':sha(replacement),'sourceBytes':len(raw),'bytes':len(replacement),**report})
   elif v.get('buffer',0)==0:
    o=v.get('byteOffset',0);raw=bin[o:o+v['byteLength']];repack(v,raw);views.append([i,'base',sha(raw),len(raw)])
   ext=v.get('extensions',{}).get('EXT_meshopt_compression')
   if ext:
    o=ext.get('byteOffset',0);raw=bin[o:o+ext['byteLength']];repack(ext,raw);views.append([i,'meshopt',sha(raw),len(raw)])
  buf.extend(b'\0'*((-len(buf))%4));j['buffers'][0]['byteLength']=len(buf)
  new=make_glb(j,bytes(buf));name=f'{id}.mip{tier}.glb';(target/name).write_bytes(new);nj,nb=get_glb(new)
  for i,kind,h,n in views:
   v=nj['bufferViews'][i] if kind=='base' else nj['bufferViews'][i]['extensions']['EXT_meshopt_compression'];o=v.get('byteOffset',0);assert v['byteLength']==n and sha(nb[o:o+n])==h
  # The source material/sampler/texture semantics, nodes, skins, meshes and
  # accessors are exact JSON equality. Only binary view offsets/size change.
  oj,_=get_glb(original)
  for key in ['asset','materials','samplers','textures','images','nodes','skins','meshes','accessors','scenes','extensionsUsed','extensionsRequired']:assert oj.get(key)==nj.get(key),key
  q={'path':str(target/name),'bytes':len(new),'sha256':sha(new),'sourceSHA256':p['sha256'],'triangles':p['triangles'],'gender':p['gender'],'tier':tier,'sourceBytes':p['bytes'],'verifiedNonImageViews':len(views)}
  outpins['tiers'][str(tier)][id]=q;proof['tiers'][str(tier)].append({'id':id,**q,'images':ims,'nonImageBytes':sum(v[-1] for v in views)})
  print(tier,id,len(original),len(new),len(views),flush=True)
 for n in ['CREDITS.md','LICENSE-ROCKETBOX.md','LICENSE-CONVERSION.md']:(target/n).write_bytes(Path('v79-extra-native-assets',n).read_bytes())
 json.dump(outpins,open('v79-extra-texture-tier-pins.json','w'),indent=2);json.dump(proof,open('v79-extra-texture-tier-proof.json','w'),indent=2)
