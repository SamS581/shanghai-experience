#!/usr/bin/env python3
"""Actual native 4K source scan UASTC->BC7 proof. Texture-domain only, no identity operations."""
import argparse,copy,hashlib,importlib.util,io,json,struct,subprocess
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
spec=importlib.util.spec_from_file_location('v86bc7',Path(__file__).with_name('v86-native-uastc-bc7-study.py'));mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
def sha(x):return hashlib.sha256(x).hexdigest()
def decode(b):
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);D=b[28+n:];return j,D
def payload(j,d,i):
 v=j['bufferViews'][i];s=v['byteOffset'];return d[s:s+v['byteLength']]
def run(p,out,ktxbin):
 b=p.read_bytes();j,d=decode(b);imgview=j['images'][0]['bufferView'];img=payload(j,d,imgview);im=Image.open(io.BytesIO(img));im.load();assert im.mode=='RGB' and not im.info and im.size==(4096,4096)
 w,h=im.size
 a=j['accessors'][2];uv=np.frombuffer(payload(j,d,a['bufferView']),dtype='<f4').reshape(-1,2)
 ii=np.frombuffer(payload(j,d,j['accessors'][3]['bufferView']),dtype='<u4')
 mask=Image.new('1',im.size);draw=ImageDraw.Draw(mask)
 for f in uv[ii].reshape(-1,3,2):draw.polygon([(float(q[0]*w),float(q[1]*h)) for q in f],fill=1)
 mask=mask.convert('L').filter(ImageFilter.MaxFilter(5));used=np.asarray(mask)>0
 assert used.mean()>.10
 png=out/(p.stem+'.png');kt=out/(p.stem+'.ktx2');bc=out/(p.stem+'.bc7.ktx2');png.write_bytes(img)
 args=['--t2','--genmipmap','--upper_left_maps_to_s0t0','--assign_oetf','srgb','--encode','uastc','--uastc_quality','2','--zcmp','12','--threads','1']
 print('encoding',p.name,'used texel fraction',float(used.mean()),flush=True)
 subprocess.run([str(ktxbin/'toktx'),*args,str(kt),str(png)],check=True,stdout=subprocess.DEVNULL)
 subprocess.run([str(ktxbin/'ktx'),'transcode','--target','bc7',str(kt),str(bc)],check=True,stdout=subprocess.DEVNULL)
 q,fmt,levels=mod.read_bc7(bc);assert fmt==146
 x=np.asarray(im,dtype=np.int16);y=q[:,:,:3].astype(np.int16);delta=np.abs(x-y);u=delta[used]
 metrics={'fullRGBMAE':float(delta.mean()),'usedRGBMAE':float(u.mean()),'usedP95MaxChannel':float(np.quantile(u.max(axis=1),.95)),'usedP99MaxChannel':float(np.quantile(u.max(axis=1),.99)),'usedFractionAnyChannelOver8':float((u.max(axis=1)>8).mean()),'usedPSNR':float(20*np.log10(255/np.sqrt(np.mean(u.astype(np.float32)**2)))),'sourceOpaqueAlphaMAE':float(np.abs(255-q[:,:,3].astype(np.int16)).mean()),'sourceOpaqueAlphaBelow128':int((q[:,:,3]<128).sum()),'decodedRGBExact':bool((delta==0).all()),'uvUsedFraction':float(used.mean())}
 passCPU=metrics['usedRGBMAE']<=2.0 and metrics['usedP95MaxChannel']<=6 and metrics['usedP99MaxChannel']<=12 and metrics['sourceOpaqueAlphaBelow128']==0 and metrics['usedFractionAnyChannelOver8']<=.03
 result=dict(source=p.name,sourceSha256=sha(b),sourceBytes=len(b),sourceTextureSha256=sha(img),sourceTextureBytes=len(img),ktx2Bytes=kt.stat().st_size,ktx2Sha256=sha(kt.read_bytes()),ktx2Encoding=args,actualBC7Format=fmt,actualBC7MipCount=levels,bc7MipBlockBytes=sum(((max(1,w>>i)+3)//4)*((max(1,h>>i)+3)//4)*16 for i in range(levels)),rgba8MipEstimate=sum(max(1,w>>i)*max(1,h>>i)*4 for i in range(levels)),metrics=metrics,passesCPUPilotThreshold=passCPU,selected=False,limitations='Texture-domain actual BC7 decode, no source material/UV/shader/framebuffer or physical GPU-memory verification.')
 if passCPU:
  jj=copy.deepcopy(j);D=bytearray();tex=kt.read_bytes()
  for i,v in enumerate(jj['bufferViews']):
   D.extend(b'\0'*(-len(D)%4));raw=tex if i==imgview else payload(j,d,i);v['byteOffset']=len(D);v['byteLength']=len(raw);D.extend(raw)
  jj['buffers'][0]['byteLength']=len(D);jj['images'][0]['mimeType']='image/ktx2'
  for t in jj['textures']:t.setdefault('extensions',{})['KHR_texture_basisu']={'source':t.pop('source')}
  jj['extensionsUsed']=['KHR_texture_basisu'];jj['extensionsRequired']=['KHR_texture_basisu']
  J=json.dumps(jj,separators=(',',':')).encode();J+=b' '*(-len(J)%4);D.extend(b'\0'*(-len(D)%4));dest=struct.pack('<IIIII',0x46546c67,2,28+len(J)+len(D),len(J),0x4e4f534a)+J+struct.pack('<II',len(D),0x004e4942)+D
  k,e=decode(dest)
  for i in range(len(j['bufferViews'])):
   if i!=imgview:assert payload(j,d,i)==payload(k,e,i)
  for key in ('nodes','meshes','materials','accessors','scenes','scene'):assert j.get(key)==k.get(key)
  q=out/(p.stem+'.bc7-source.ktx2.glb');q.write_bytes(dest);result.update(candidate=q.name,candidateBytes=len(dest),candidateSHA256=sha(dest),geometryAndMaterialDeclarationsExact=True,nonImageBufferViewsExact=True)
 print(result,flush=True);return result
if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('--ktx-bin',type=Path,required=True);a.add_argument('--source',type=Path,required=True);a.add_argument('--out',type=Path,required=True);args=a.parse_args();args.out.mkdir(parents=True,exist_ok=True)
 reports=[]
 for p in sorted(args.source.glob('stationary_?.glb')):
  reports.append(run(p,args.out,args.ktx_bin));(args.out/'v90-hsrd-bc7-audit.json').write_text(json.dumps(reports,indent=2)+'\n')
 assert len(reports)==2
