#!/usr/bin/env python3
"""CPU proof of actual UASTC -> BC7 blocks decoded by Pillow DDS, source PNG canonical."""
import argparse,hashlib,io,json,struct,subprocess
from pathlib import Path
import numpy as np
from PIL import Image,ImageCms

KTX_PIN='a8781bad05f9624edbf910b7f258cd0a4ba7d3e63b49ecc0a0ab440bf6a0a245'
def sha(b):return hashlib.sha256(b).hexdigest()
def glb_images(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);D=b[28+n:]
 for im in j['images']:
  v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0)
  yield im['name'],D[o:o+v['byteLength']]
def read_bc7(path,level=0):
 b=path.read_bytes();assert b[:12]==b'\xabKTX 20\xbb\r\n\x1a\n'
 fmt,typ,w,h,z,layers,faces,levels,superc=struct.unpack_from('<9I',b,12)
 assert fmt in (145,146) and typ==1 and not z and layers==0 and faces==1 and superc==0
 assert level<levels
 o,s,u=struct.unpack_from('<QQQ',b,80+level*24);w=max(1,w>>level);h=max(1,h>>level)
 assert s==u==((w+3)//4)*((h+3)//4)*16
 fourcc=struct.unpack('<I',b'DX10')[0]
 header=[124,0x81007,h,w,s,0,1]+[0]*11+[32,4,fourcc,0,0,0,0,0]+[0x1000,0,0,0,0]
 assert len(header)==31
 dxgi=99 if fmt==146 else 98
 dds=b'DDS '+struct.pack('<31I',*header)+struct.pack('<5I',dxgi,3,0,1,0)+b[o:o+s]
 im=Image.open(io.BytesIO(dds));assert im.pixel_format=='BC7';im.load()
 return np.asarray(im.convert('RGBA')),fmt,levels
def metrics(src,out,role):
 x=np.asarray(src.convert('RGBA'),dtype=np.float32);y=out.astype(np.float32)
 assert x.shape==y.shape
 d=np.abs(x-y);vis=x[:,:,3]>=128
 result=dict(rgbaMAE=float(d.mean()),rgbMAE=float(d[:,:,:3].mean()),rgbP95Max=float(np.quantile(d[:,:,:3].max(axis=2),.95)),rgbVisibleMAE=float(d[:,:,:3][vis].mean()),alphaMAE=float(d[:,:,3].mean()),alphaP99=float(np.quantile(d[:,:,3],.99)),alphaCoverageSource=float(vis.mean()),alphaCoverageCandidate=float((y[:,:,3]>=128).mean()),alphaCutoutDisagreementFraction=float((vis!=(y[:,:,3]>=128)).mean()),decodedRGBAPixelsExact=bool(np.all(d==0)))
 if role=='normal':
  v=x[:,:,:3]/127.5-1;w=y[:,:,:3]/127.5-1
  v/=np.maximum(np.linalg.norm(v,axis=2,keepdims=True),1e-6);w/=np.maximum(np.linalg.norm(w,axis=2,keepdims=True),1e-6)
  angle=np.degrees(np.arccos(np.clip(np.sum(v*w,axis=2),-1,1)))
  result.update(normalAngleMAEDeg=float(angle.mean()),normalAngleP95Deg=float(np.quantile(angle,.95)),normalAngleP99Deg=float(np.quantile(angle,.99)))
 if role=='roughness':
  result['roughnessMAE']=float(d[:,:,1].mean()/255);result['roughnessP95']=float(np.quantile(d[:,:,1],.95)/255)
 return result
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--ktx-bin',type=Path,required=True);ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--quality',type=int,default=2);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 all_images=dict(glb_images(a.source/'civilian_a.glb'))
 # Representative skin, cutout hair, largest native normal and shared roughness. No scene selection.
 targets={'skin_young_asian_male.png':'color','hair_short02.png':'alpha','outfit_male_casualsuit02_normal.png':'normal','skin_roughness.png':'roughness'}
 report=[]
 for name,role in targets.items():
  b=all_images[name];im=Image.open(io.BytesIO(b));im.load();p=a.out/name;p.write_bytes(b);kt=a.out/(p.stem+'.ktx2');bc=a.out/(p.stem+'.bc7.ktx2')
  args=['--t2','--genmipmap','--upper_left_maps_to_s0t0','--assign_oetf','linear' if role in ('normal','roughness') else 'srgb','--encode','uastc','--uastc_quality',str(a.quality),'--zcmp','12','--threads','1']
  print('encoding',name,im.size,flush=True)
  subprocess.run([str(a.ktx_bin/'toktx'),*args,str(kt),str(p)],check=True,stdout=subprocess.DEVNULL)
  subprocess.run([str(a.ktx_bin/'ktx'),'transcode','--target','bc7',str(kt),str(bc)],check=True,stdout=subprocess.DEVNULL)
  q,fmt,levels=read_bc7(bc);m=metrics(im,q,role);Image.fromarray(q).save(a.out/(p.stem+'.bc7.png'))
  # Strict descriptive gate; mathematical per-pixel equivalence is never claimed for a lossy codec.
  acceptable=m['rgbVisibleMAE']<=2.5 and m['rgbP95Max']<=8 and m['alphaCutoutDisagreementFraction']<=.002 and m['alphaP99']<=8 and m.get('normalAngleP95Deg',0)<=2 and m.get('roughnessP95',0)<=.02
  native_rgba8_mips=sum(max(1,im.width>>i)*max(1,im.height>>i)*4 for i in range(levels))
  bc7_mips=sum(((max(1,im.width>>i)+3)//4)*((max(1,im.height>>i)+3)//4)*16 for i in range(levels))
  r=dict(source=name,sourceSha256=sha(b),sourceBytes=len(b),sourceSize=list(im.size),role=role,ktx2Bytes=kt.stat().st_size,ktx2Sha256=sha(kt.read_bytes()),bc7VkFormat=fmt,bc7MipCount=levels,bc7MipBytes=bc7_mips,nativeRGBA8MipEstimate=native_rgba8_mips,encodingOptions=args,metrics=m,passesCPUPilotThreshold=acceptable,selected=False,limitations='Actual BC7 block decoding; no shader UV/lighting/mip-sampling/framebuffer parity or physical VRAM measurement.')
  report.append(r);(a.out/'uastc-bc7-report.json').write_text(json.dumps(report,indent=2)+'\n');print(r,flush=True)
if __name__=='__main__':main()
