"""Actual same-pose framebuffer comparison and render contact sheet."""
import argparse,json,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--proof',required=True,type=Path);p.add_argument('--out',required=True,type=Path);a=p.parse_args();d=a.proof
r=json.loads((d/'report.json').read_text());v=r['variants'];assert r['revision']=='188' and r['decoderSingleton'] and not any(r['browser'][k] for k in ['errors','failed','external'])
b=v['jpeg'];assert b['triangles']==255894 and b['meshes']==107 and len(b['sourceMaterialNames'])==13
for name in ['uastc','etc1s']:
 x=v[name];assert x['meshes']==b['meshes'] and x['triangles']==b['triangles'] and x['materialCount']==b['materialCount'] and x['sourceMaterialNames']==b['sourceMaterialNames'] and x['views']==b['views']
 assert x['texture']['isCompressedTexture'] and len(x['texture']['mipmaps'])==13 and x['texture']['width']==5712 and x['texture']['height']==4284 and x['texture']['colorSpace']=='srgb' and not x['texture']['flipY']
out={}
sheet=Image.new('RGB',(3*580,4*382),'#181e25');draw=ImageDraw.Draw(sheet)
for j,mode in enumerate(['day','night','grazing','crop']):
 base=np.asarray(Image.open(d/f'jpeg-{mode}.png').convert('RGB')).astype('int16');out[mode]={}
 for i,codec in enumerate(['jpeg','uastc','etc1s']):
  img=Image.open(d/f'{codec}-{mode}.png').convert('RGB');sheet.paste(img.resize((580,362),Image.Resampling.LANCZOS),(i*580,j*382+20));draw.text((i*580+8,j*382+4),codec.upper()+' / '+mode,fill='white')
  if codec=='jpeg':continue
  q=np.asarray(img).astype('int16');diff=np.abs(base-q);out[mode][codec]={'rgbMAECode':float(diff.mean()),'rgbPSNRdB':float(10*np.log10(255**2/(np.square(diff.astype('int32')).mean()+1e-20))),'pixelFractionMaxChannelAbove8':float((diff.max(-1)>8).mean()),'p99ChannelError':float(np.percentile(diff,99)),'maximumChannelError':int(diff.max())}
sheet.save(d/'actual-codec-comparison.jpg',quality=94)
r['actualFramebufferComparison']=out;r['actualGPUCompressedMipPayloadReductionVsEstimatedOriginalRGBA']=1-v['uastc']['texture']['uploadedCompressedPayloadBytes']/130503688
r['recommendation']='UASTC q2 optional preferred high-fidelity streamed artifact; ETC1S q255 loses visible fine source and night detail; both select BC7 on this tested runtime. No integrated/root default selection. SwiftShader proof not hardware FPS or measured VRAM residence.'
a.out.write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(out,indent=2))
