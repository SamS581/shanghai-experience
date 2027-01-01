"""CPU-only KTX2 compression candidates for the six existing native stone maps.
No source reconditioning or rescaling. Actual shader/UV orientation and
material fidelity must pass matched browser comparison before selection."""
import argparse, hashlib, json, pathlib, subprocess
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--ktx-bin',type=pathlib.Path,required=True);ap.add_argument('--out',type=pathlib.Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
pairs=[
 ('bank12-stone/stone.webp','bank12-color','color'),
 ('bank12-stone/normal.webp','bank12-normal','normal'),
 ('bank12-stone/rough.webp','bank12-rough','roughness'),
 ('heritage-v12-assets/bund-granite-diff.webp','bund-granite-color','color'),
 ('heritage-v12-assets/bund-granite-nor_gl.webp','bund-granite-normal','normal'),
 ('heritage-v12-assets/bund-granite-rough.webp','bund-granite-rough','roughness')]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
report=[]
for src,name,role in pairs:
 src=pathlib.Path(src);p=a.out/(name+'.png');kt=a.out/(name+'.ktx2');ext=a.out/(name+'-decoded.png')
 im=Image.open(src).convert('RGB');im.save(p)
 args=['--t2','--genmipmap','--lower_left_maps_to_s0t0','--assign_oetf','srgb' if role=='color' else 'linear','--threads','1']
 if role=='color':args+=['--encode','etc1s','--qlevel','255']
 elif role=='normal':args+=['--normal_mode','--input_swizzle','rgb1','--encode','uastc','--uastc_quality','2','--uastc_rdo_l','0.75','--zcmp','18']
 else:args+=['--encode','uastc','--uastc_quality','2','--uastc_rdo_l','0.75','--zcmp','18']
 subprocess.run([str(a.ktx_bin/'toktx'),*args,str(kt),str(p)],check=True,stdout=subprocess.DEVNULL)
 subprocess.run([str(a.ktx_bin/'ktx'),'extract','--transcode','rgba8','--level','0',str(kt),str(ext)],check=True,stdout=subprocess.DEVNULL)
 x=np.asarray(im,dtype=np.float32);y=np.asarray(Image.open(ext).convert('RGB'),dtype=np.float32)
 assert x.shape==y.shape
 # KTX extraction outputs raw rows; compare both and report orientation, not
 # incorrect UV behavior. The actual loader must prove the known bottom-up policy.
 e0=float(np.mean(np.abs(x-y)));e1=float(np.mean(np.abs(x-y[::-1])))
 if e1<e0:y=y[::-1]
 diff=np.abs(x-y);metrics={'rgbMAE':float(diff.mean()),'p95MaxChannel':float(np.quantile(diff.max(axis=2),.95)),'rowOrientation':'flipped comparison' if e1<e0 else 'direct comparison'}
 if role=='roughness':
  d=np.abs(x[:,:,1]-y[:,:,1])/255;metrics|={'roughnessGMAE':float(d.mean()),'roughnessGp95':float(np.quantile(d,.95))}
 if role=='normal':
  v=x/127.5-1;w=y/127.5-1;v/=np.maximum(np.linalg.norm(v,axis=2,keepdims=True),1e-6);w/=np.maximum(np.linalg.norm(w,axis=2,keepdims=True),1e-6)
  ang=np.degrees(np.arccos(np.clip((v*w).sum(axis=2),-1,1)));metrics|={'angleMeanDeg':float(ang.mean()),'angleP95Deg':float(np.quantile(ang,.95))}
 rec={'source':str(src),'sourceSha256':sha(src),'sourceBytes':src.stat().st_size,'candidate':kt.name,'candidateSha256':sha(kt),'candidateBytes':kt.stat().st_size,'size':list(im.size),'role':role,'encoding':args,'metrics':metrics}
 report.append(rec);(a.out/'cpu-codec-report.json').write_text(json.dumps(report,indent=2));print(name,src.stat().st_size,kt.stat().st_size,metrics,flush=True)
