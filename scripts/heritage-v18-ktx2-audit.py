"""Independent official unpacker decode check at mip 0; roles preserved.
No color management conversion beyond numeric PNG/WebP bytes, compare raw
sRGB albedo bytes or XYZ-decoded normal direction / roughness green channel.
"""
from pathlib import Path
import argparse,json,struct,io,subprocess,tempfile
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--webp',type=Path,required=True);ap.add_argument('--ktx2',type=Path,required=True);ap.add_argument('--unpacker',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def glb(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),b[28+n:]
def get(j,b,i):
 v=j['bufferViews'][j['images'][i]['bufferView']];o=v.get('byteOffset',0);return b[o:o+v['byteLength']]
j0,b0=glb(a.webp);j1,b1=glb(a.ktx2);roles={x['name']:x['role'] for x in json.load(open(a.ktx2.parent/'ktx2-trial-manifest.json'))['maps']};metrics=[]
for i,img in enumerate(j0['images']):
 name=img['name'];assert name==j1['images'][i]['name'];role=roles[name];src=np.asarray(Image.open(io.BytesIO(get(j0,b0,i))).convert('RGBA'),dtype=np.float32);f=a.out/f'{name}.ktx2';f.write_bytes(get(j1,b1,i));dst=a.out/f'{name}-decoded.png';run=subprocess.run([str(a.unpacker.resolve()),'-level','0','-max_threads','1','-output_file',str(dst.resolve()),str(f.resolve())],capture_output=True,text=True);assert run.returncode==0,(run.stdout,run.stderr);d=np.asarray(Image.open(dst).convert('RGBA'),dtype=np.float32);assert d.shape==src.shape;mask=src[:,:,3]>=round(.42*255);mae=float(np.abs(src[:,:,:3][mask]-d[:,:,:3][mask]).mean()/255);am=float(np.mean((d[:,:,3]>=round(.42*255))!=mask));alpha_mae=float(np.abs(src[:,:,3]-d[:,:,3]).mean()/255);m={'name':name,'role':role,'RGBMAEVisible':mae,'alphaThresholdMismatch':am,'alphaMAE':alpha_mae};
 if role=='normal':
  x=src[:,:,:3]/127.5-1;y=d[:,:,:3]/127.5-1;x/=np.maximum(np.linalg.norm(x,axis=2,keepdims=True),1e-8);y/=np.maximum(np.linalg.norm(y,axis=2,keepdims=True),1e-8);angles=np.degrees(np.arccos(np.clip(np.sum(x*y,axis=2),-1,1)));m['normalMeanDegrees']=float(np.mean(angles));m['normalP95Degrees']=float(np.quantile(angles,.95));
 if role=='linear':m['roughnessGreenMAE']=float(np.mean(np.abs(src[:,:,1]-d[:,:,1]))/255)
 metrics.append(m);print(m,flush=True)
(a.out/'ktx2-decoded-map-audit.json').write_text(json.dumps({'metrics':metrics,'limits':'CPU official KTX2 unpack decode comparison, not browser transcode, not render. Threshold mismatch is source hair mask classifier only.'},indent=2))
