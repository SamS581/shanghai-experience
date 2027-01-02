#!/usr/bin/env python3
"""Offline HDR diagnostic only; keep raw EXR. OIDN color-only and approximate
albedo/normal guide A/B. Do not select inferred detail or alter scene assets."""
import argparse,hashlib,json,subprocess
from pathlib import Path
import numpy as np
import OpenEXR
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def write_pfm(path,a):
 h,w,d=a.shape
 if d!=3 or not np.isfinite(a).all():raise ValueError('Expected finite RGB float pass')
 with path.open('wb') as f:
  f.write(f'PF\n{w} {h}\n-1.0\n'.encode());f.write(np.flipud(a).astype('<f4').tobytes())
def read_pfm(path):
 with path.open('rb') as f:
  if f.readline().strip()!=b'PF':raise ValueError('Expected RGB PFM')
  w,h=map(int,f.readline().split());s=float(f.readline())
  if s!=-1:raise ValueError('Expected little endian OIDN float PFM')
  a=np.flipud(np.frombuffer(f.read(),dtype='<f4').reshape(h,w,3)).copy()
  if not np.isfinite(a).all():raise ValueError('Nonfinite denoise output')
  return a
def linear_exr(path,a):
 with OpenEXR.File({'compression':OpenEXR.ZIP_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':a}) as f:f.write(str(path))
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--exr',type=Path,required=True);ap.add_argument('--expected-sha',required=True);ap.add_argument('--oidn',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--prefix',default='ViewLayer');a=ap.parse_args()
 if sha(a.exr)!=a.expected_sha:raise ValueError('Unverified source EXR')
 a.out.mkdir(parents=True,exist_ok=True)
 src=OpenEXR.File(str(a.exr),separate_channels=True).channels()
 def get(name,keys):
  x=np.stack([src[f'{a.prefix}.{name}.{k}'].pixels for k in keys],axis=-1).astype('<f4')
  if not np.isfinite(x).all():raise ValueError('Nonfinite source pass')
  return x
 raw=get('Combined','RGB');diff=get('DiffCol','RGB');gloss=get('GlossCol','RGB');normal=get('Normal','XYZ')
 if raw.min()<-1e-5:raise ValueError('Unexpected negative source radiance')
 # This is not a dedicated Blender Denoising Albedo pass. It is an
 # explicitly approximate guide. Do not treat it as cleanAux ground truth.
 guide=np.clip(diff+gloss,0,1);normal=np.clip(normal,-1,1)
 for n,x in [('raw',np.clip(raw,0,None)),('albedo-proxy',guide),('normal',normal)]:write_pfm(a.out/(n+'.pfm'),x)
 for n,extra in [('color',[]),('features',['--alb',str(a.out/'albedo-proxy.pfm'),'--nrm',str(a.out/'normal.pfm')])]:
  cmd=[str(a.oidn),'--device','cpu','--hdr',str(a.out/'raw.pfm'),*extra,'--output',str(a.out/(n+'.pfm')),'--threads','1','--quality','high']
  p=subprocess.run(cmd,capture_output=True,text=True,check=True)
  (a.out/(n+'.log')).write_text(p.stdout+p.stderr)
  if 'version=2.4.0' not in p.stdout+p.stderr:raise ValueError('Unexpected OIDN release version')
 for n in ('raw','color','features'):linear_exr(a.out/(n+'.exr'),read_pfm(a.out/(n+'.pfm')))
 report={'sourceSha256':a.expected_sha,'resolution':[raw.shape[1],raw.shape[0]],'oidnVersion':'2.4.0','filters':['HDR color only','HDR + approximate clipped DiffCol+GlossCol and normal'],'sourceRadiance':{'min':float(raw.min()),'max':float(raw.max()),'median':float(np.median(raw))},'output':{n:{'sha256':sha(a.out/(n+'.exr')),'pfmSha256':sha(a.out/(n+'.pfm')),'median':float(np.median(read_pfm(a.out/(n+'.pfm'))))} for n in ('raw','color','features')},'limitations':'Not dedicated Denoising Albedo AOV; no cleanAux claim, no photographic fidelity or texture recovery, raw render retained.'}
 (a.out/'report.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
