"""Orthographic diagnostic of actual source-native illumination field, not a browser render.
Compare sample-convergence across the same physical light rig and energy. Multipliers explicitly normalize raw V4 authoring energy; no denoising or output alteration.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
a=argparse.ArgumentParser();a.add_argument('source',type=Path);a.add_argument('--trials',type=Path,nargs='+',required=True);a.add_argument('--out',type=Path,required=True);a.add_argument('--multipliers',nargs='+',type=float,required=True);args=a.parse_args();assert len(args.multipliers)==len(args.trials) and min(args.multipliers)>0;d=args.source;out=args.out;out.mkdir(parents=True,exist_ok=True)
src=json.loads((d/'native-source.json').read_text());L=src['frame']['L'];W,H=768,256;lo,hi=8.42,41.2
uv=np.fromfile(d/'light-uv.f32','<f4').reshape(-1,3,2)
assert hashlib.sha256((d/'light-uv.f32').read_bytes()).hexdigest()==json.loads((d/'unwrap-report.json').read_text())['uvFloatSHA256']
p=[];n=[];tags=[]
for m in src['target']:
 a=np.fromfile(d/m['localPositionFile'],'<f4').reshape(-1,3,3);b=np.fromfile(d/m['localNormalFile'],'<f4').reshape(-1,3,3)
 p.append(a);n.append(b);tags.append(np.full(len(a),m['i']))
p=np.concatenate(p);n=np.concatenate(n).mean(axis=1);tags=np.concatenate(tags)
assert len(p)==len(uv)
depth=np.full((H,W),np.inf,dtype=np.float32);material=np.full((H,W),-1,dtype=np.int32);faces=np.zeros((H,W),dtype=np.int32);uvmap=np.zeros((H,W,2),np.float32);normal=np.zeros((H,W),np.float32)
def project(q):
 return np.stack((q[:,0]/L*W,(q[:,2]-lo)/(hi-lo)*H),axis=1)
def raster(tri,uvtri=None,t=None,norm=None):
 s=project(tri);mn=np.maximum([0,0],np.floor(s.min(axis=0)).astype(int));mx=np.minimum([W-1,H-1],np.ceil(s.max(axis=0)).astype(int))
 if (mx<mn).any():return
 den=(s[1,1]-s[2,1])*(s[0,0]-s[2,0])+(s[2,0]-s[1,0])*(s[0,1]-s[2,1])
 if abs(den)<1e-10:return
 xx,yy=np.meshgrid(np.arange(mn[0],mx[0]+1)+.5,np.arange(mn[1],mx[1]+1)+.5)
 b0=((s[1,1]-s[2,1])*(xx-s[2,0])+(s[2,0]-s[1,0])*(yy-s[2,1]))/den
 b1=((s[2,1]-s[0,1])*(xx-s[2,0])+(s[0,0]-s[2,0])*(yy-s[2,1]))/den
 b2=1-b0-b1
 q=b0*tri[0,1]+b1*tri[1,1]+b2*tri[2,1]
 sl=(slice(mn[1],mx[1]+1),slice(mn[0],mx[0]+1))
 hit=(b0>=-1e-7)&(b1>=-1e-7)&(b2>=-1e-7)&(q<depth[sl]-1e-6)&(q>=-3.1)&(q<=3.1)
 if not hit.any():return
 depth[sl][hit]=q[hit]
 if uvtri is None:material[sl][hit]=-2;normal[sl][hit]=0;return
 material[sl][hit]=t;normal[sl][hit]=norm
 uvmap[sl][hit]=(b0[...,None]*uvtri[0]+b1[...,None]*uvtri[1]+b2[...,None]*uvtri[2])[hit]
for i,t in enumerate(p):raster(t,uv[i],int(tags[i]),float(-n[i,1]))
occ=np.fromfile(d/'occluders.pos','<f4').reshape(-1,3,3)
sel=(occ[:,:,2].max(axis=1)>lo)&(occ[:,:,2].min(axis=1)<hi)&(occ[:,:,0].max(axis=1)>0)&(occ[:,:,0].min(axis=1)<L)
for t in occ[sel]:raster(t)
valid=material>=0
# Compare adjacent samples only on similarly front-facing same-material
# surfaces at nearly identical source depth, avoiding frames and recess edges.
flat=valid&(normal>.88)
safe_depth=np.where(valid,depth,0)
pair=flat[:,1:]&flat[:,:-1]&(material[:,1:]==material[:,:-1])&(np.abs(safe_depth[:,1:]-safe_depth[:,:-1])<.018)
levels=(np.arange(H)+.5)/H*(hi-lo)+lo
def bilinear(im,u):
 h,w=im.shape[:2];x=np.clip(u[...,0]*w-.5,0,w-1);y=np.clip(u[...,1]*h-.5,0,h-1)
 x0=np.floor(x).astype(int);y0=np.floor(y).astype(int);x1=np.minimum(x0+1,w-1);y1=np.minimum(y0+1,h-1);a=(x-x0)[...,None];b=(y-y0)[...,None]
 return (im[y0,x0]*(1-a)+im[y0,x1]*a)*(1-b)+(im[y1,x0]*(1-a)+im[y1,x1]*a)*b
summary={'scope':'native source projection from exterior, source occluders and same first hit, no photograph or rendered perspective','resolution':[W,H],'nativeSourceTriangles':len(p),'occluderTriangles':len(occ),'visibleSourceSurfacePixels':int(valid.sum()),'sameFlatMaterialAdjacentPairs':int(pair.sum()),'trials':[]}
thumb=[];fields=[]
for trial,mult in zip(args.trials,args.multipliers):
 rep=json.loads((trial/'bake-report.json').read_text());im=np.load(trial/'irradiance-linear.npy')
 assert hashlib.sha256((trial/'irradiance-linear.npy').read_bytes()).hexdigest()==rep['rawSHA256']
 rgb=bilinear(im[:,:,:3],uvmap)*mult;R=rgb[:,:,0];fields.append(rgb)
 vals=R[flat];bands=[]
 for l,h in [(8.42,14),(14,22),(22,30),(30,36),(36,41.2)]:
  mask=flat&(levels[:,None]>=l)&(levels[:,None]<h)
  pp=pair&(levels[:,None]>=l)&(levels[:,None]<h)
  v=R[mask];delv=np.abs(R[:,1:]-R[:,:-1])[pp]
  normalized=delv/max(np.median(v),.001)
  bands.append({'heightM':[l,h],'surfacePixels':int(mask.sum()),'adjacentPairs':int(pp.sum()),'redQuantilesP10P50P90P95':np.percentile(v,[10,50,90,95]).tolist(),'positiveCoverage':float(np.mean(v>.0001)),'normalizedNeighborDeltaP50P90P95':np.percentile(normalized,[50,90,95]).tolist(),'absoluteNeighborDeltaP90':float(np.percentile(delv,90))})
 summary['trials'].append({'rig':rep.get('rigVersion','broad-v1'),'samples':rep['samples'],'rawMultiplier':mult,'bakeSeconds':rep['seconds'],'bands':bands})
 # Common display scale only; raw data stays linear, label diagnostic.
 # Deliberately show illumination (not albedo or photorealistic appearance).
 show=np.zeros((H,W,3),float);show[valid]=np.clip(rgb[valid]*8,0,1)**(1/2.2);show[material==-2]=.04
 thumb.append((rep.get('rigVersion','broad-v1')+' '+str(rep['samples'])+' spp',Image.fromarray(np.rint(show[::-1]*255).astype('u1'))))
summary['comparisons']=[]
for i in range(len(fields)-1):
 a,b=fields[i:i+2];aa=a[flat,0];bb=b[flat,0];d=np.abs(aa-bb)
 highA=(a[:,1:,0]-a[:,:-1,0])[pair];highB=(b[:,1:,0]-b[:,:-1,0])[pair]
 summary['comparisons'].append({'fromSamples':summary['trials'][i]['samples'],'toSamples':summary['trials'][i+1]['samples'],'flatRedMeanFrom':float(aa.mean()),'flatRedMeanTo':float(bb.mean()),'flatRedMAE':float(d.mean()),'flatRedP90AbsDelta':float(np.percentile(d,90)),'neighborDifferenceMAE':float(np.abs(highA-highB).mean()),'limits':'Same projected flat native surfaces, not independent noise realizations and not actual rendered appearance'})
grid=Image.new('RGB',(W,(H+26)*len(thumb)),(14,14,14));draw=ImageDraw.Draw(grid)
for i,(label,img) in enumerate(thumb):draw.text((8,i*(H+26)+4),label+' | source-native baked irradiance (same display scale; NOT in-engine render)',fill='white');grid.paste(img,(0,i*(H+26)+26))
grid.save(out/'native-irradiance-comparison.png')
(out/'projection-audit.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
