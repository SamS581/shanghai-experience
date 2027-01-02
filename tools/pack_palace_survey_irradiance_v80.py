"""Audit exact native UV2 charts and compact linear diffuse bake for runtime review.
Never use a recovered image as photograph or select a visual default.
"""
from pathlib import Path
import argparse,hashlib,json,numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('folder',type=Path);ap.add_argument('out',type=Path);ap.add_argument('--trials',nargs='*',type=Path,default=[]);ap.add_argument('--rgb-scale',nargs=3,type=float,default=[1.,1.,1.]);ap.add_argument('--gain',type=float,default=6.);a=ap.parse_args();assert a.gain in [6.,36.,96.,180.];assert all(np.isfinite(a.rgb_scale)) and min(a.rgb_scale)>0;d=a.folder;out=a.out;out.mkdir(parents=True,exist_ok=True)
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
src=json.loads((d/'native-source.json').read_text());unwrap=json.loads((d/'unwrap-report.json').read_text())
uv=np.fromfile(d/'light-uv.f32','<f4').reshape(-1,3,2);q=np.fromfile(d/'light-uv.u16','<u2').reshape(-1,3,2).astype('f4')/65535.
assert sha(d/'light-uv.u16')==unwrap['uvUint16SHA256'] and unwrap['quantizedLostUVFaces']==0
ps=[];ns=[]
for m in src['target']:
 ps.append(np.fromfile(d/m['localPositionFile'],'<f4').reshape(-1,3,3));ns.append(np.fromfile(d/m['localNormalFile'],'<f4').reshape(-1,3,3))
p=np.concatenate(ps);n=np.concatenate(ns).mean(axis=1);mid=p.mean(axis=1);area=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)*.5
def bilinear(a,uv):
 h,w=a.shape[:2];u=np.clip(uv[...,0]*w-.5,0,w-1);v=np.clip(uv[...,1]*h-.5,0,h-1);x=np.floor(u).astype(int);y=np.floor(v).astype(int);du=(u-x)[...,None];dv=(v-y)[...,None]
 xx=np.minimum(x+1,w-1);yy=np.minimum(y+1,h-1)
 return (a[y,x]*(1-du)+a[y,xx]*du)*(1-dv)+(a[yy,x]*(1-du)+a[yy,xx]*du)*dv
def wq(v,w,quantiles=[.10,.50,.90,.95]):
 ix=np.argsort(v);w=w[ix];return np.interp(quantiles,np.cumsum(w)/w.sum(),v[ix]).tolist()
def stats(trial):
 r=json.loads((trial/'bake-report.json').read_text());im=np.load(trial/'irradiance-linear.npy');assert sha(trial/'irradiance-linear.npy')==r['rawSHA256']
 v=bilinear(im,uv.mean(axis=1));bands=[]
 for lo,hi in [(6.10,10.35),(10.35,14.60),(14.60,18.85),(18.85,23.10),(23.10,28.28),(28.28,31.31)]:
  idx=(n[:,1]<-.6)&(mid[:,2]>=lo)&(mid[:,2]<hi)
  bands.append({'zM':[lo,hi],'nativeFrontFaces':int(idx.sum()),'areaM2':float(area[idx].sum()),'positiveAreaFraction':float(np.average(v[idx,0]>.0001,weights=area[idx])),'redRadianceAreaWeightedP10P50P90P95':wq(v[idx,0],area[idx])})
 return {'rig':r.get('rigVersion','broad-v1'),'bakeSeconds':r['seconds'],'maxRadiance':r['rgbMax'],'bands':bands,'definedCentroidFraction':float(np.mean(v[:,3]>.5))}
rows=[stats(x) for x in a.trials+[d]]
r=json.loads((d/'bake-report.json').read_text());im=np.load(d/'irradiance-linear.npy');im[:,:,:3]*=np.array(a.rgb_scale,dtype='f4');H,W=im.shape[:2];assert (W,H)==(unwrap['atlasWidth'],unwrap['atlasHeight'])
# Independent conservative texel-center overlap audit, strict interior only.
owner=np.zeros((H,W),np.int32);overlaps=0;interior=0;subpixel=0
for i,f in enumerate(uv):
 pix=f*np.array([W,H]);lo=np.maximum(0,np.floor(pix.min(axis=0)).astype(int));hi=np.minimum([W-1,H-1],np.ceil(pix.max(axis=0)).astype(int))
 x,y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
 c,b,aa=pix;den=(b[1]-c[1])*(aa[0]-c[0])+(c[0]-b[0])*(aa[1]-c[1])
 if abs(den)<1e-14:raise RuntimeError('collapsed UV')
 u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den
 v=((c[1]-aa[1])*(x-c[0])+(aa[0]-c[0])*(y-c[1]))/den
 mask=(u>1e-5)&(v>1e-5)&(u+v<1-1e-5)
 cnt=int(mask.sum());subpixel+=int(cnt==0);interior+=cnt
 reg=owner[lo[1]:hi[1]+1,lo[0]:hi[0]+1]
 overlaps+=int((reg[mask]!=0).sum());reg[mask]=i+1
assert overlaps==0,(overlaps,'independently observed chart overlap')
# Square-root companding avoids low-radiance banding with 8-bit storage.
# Scale is the next power-of-two above exact source max, no clipping.
scale=2.**np.ceil(np.log2(max(float(im[:,:,:3].max()),1e-8)))
mask=im[:,:,3]>.5
enc=np.rint(np.sqrt(np.clip(im[:,:,:3]/scale,0,1))*255).astype('u1');enc[~mask]=0
rgba=np.concatenate([enc,mask[:,:,None].astype('u1')*255],axis=2)
# PIL file rows top-down; Three TextureLoader flipsY true, Blender raw bottom-up.
Image.fromarray(rgba[::-1,:,:],'RGBA').save(out/'palace-upper-irradiance.webp',lossless=True,method=6,exact=True)
# Validate decoded file equals exact encoded bytes and quantify linear errors.
backRGBA=np.array(Image.open(out/'palace-upper-irradiance.webp').convert('RGBA'))[::-1,:,:];assert np.array_equal(backRGBA,rgba);back=backRGBA[:,:,:3]
dec=(back.astype('f4')/255.)**2*scale
mask=im[:,:,3]>.5;delta=np.abs(dec-im[:,:,:3])[mask]
# Compare sampled reference using actual quantized UVs and GPU-like bilinear companded read.
samples=np.concatenate([uv.mean(axis=1),uv[:,0]*.6+uv[:,1]*.2+uv[:,2]*.2,uv[:,0]*.2+uv[:,1]*.6+uv[:,2]*.2])
qs=np.concatenate([q.mean(axis=1),q[:,0]*.6+q[:,1]*.2+q[:,2]*.2,q[:,0]*.2+q[:,1]*.6+q[:,2]*.2])
read=bilinear(back.astype('f4')/255,qs)**2*scale;ref=bilinear(im[:,:,:3],samples);sample_error=np.abs(read-ref)
assert np.isfinite(read).all()
# Runtime exact source corner order and the packed UV attribute.
uvraw=(d/'light-uv.u16').read_bytes();(out/'palace-upper-light-uv.u16').write_bytes(uvraw)
runtime={'schema':1,'sourceGeometry':'V76-engineering','width':W,'height':H,'texture':'palace-upper-irradiance.webp','sha256':sha(out/'palace-upper-irradiance.webp'),'textureBytes':(out/'palace-upper-irradiance.webp').stat().st_size,'uv':'palace-upper-light-uv.u16','uvSHA256':sha(out/'palace-upper-light-uv.u16'),'uvBytes':len(uvraw),'decodeScale':float(scale),'sourceRGBScale':a.rgb_scale,'gain':a.gain,'legacyMix':0.10,'validityAlpha':'raw Blender defined texel mask; exact lossless RGBA, zero alpha retains source wash','target':[{'i':m['i'],'key':m['key'],'vertices':m['vertices'],'start':m['start'],'sourcePositionSHA256':m['sourcePositionSHA256'],'sourceNormalSHA256':m['sourceNormalSHA256'],'sourceUVSHA256':m['sourceUVSHA256'],'sourceUV1SHA256':m['sourceUV1SHA256']} for m in src['target']],'limits':'Source-derived engineering V76 native Palace cream/red/trim masonry; lower trim source light preserved, authored physically baked lamp rig with normalization gain in Three scene units; no pose-dependent imagery; no new light geometry; actual visual selection pending.'}
(out/'palace-upper-light-pins.json').write_text(json.dumps(runtime,indent=2)+'\n')
report={'trials':rows,'selectedForReview':r['rigVersion'],'independentUVInteriorTexels':interior,'interiorOverlapTexels':overlaps,'subpixelFaces':subpixel,'centroidDefinedFraction':rows[-1]['definedCentroidFraction'],'sourceGeometryTriangles':src['counts']['targetTris'],'quantizationMaxUV':unwrap['quantizationMaxUV'],'scale':float(scale),'linearTexelMae':float(delta.mean()),'linearTexelP95':float(np.percentile(delta,95)),'linearTexelMax':float(delta.max()),'sampledNativeFaceCornerErrorMAE':float(sample_error.mean()),'sampledNativeFaceCornerErrorP95':float(np.percentile(sample_error,95)),'sampledNativeFaceCornerErrorMax':float(sample_error.max()),'runtime':runtime}
(out/'palace-upper-light-audit.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:v for k,v in report.items() if k not in ['trials','runtime']},indent=2))
