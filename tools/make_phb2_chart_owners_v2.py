"""Reproduce the exact pinned xatlas PHB2 corner UVs and chart owners.
No render; one CPU. Owner labels do not invent, resample, or fill radiance.
Interior source pixels are identified independently. Padding only receives a
chart number if all nearby sampled chart interiors agree. Ambiguous/unseen
pixels remain unassigned even if a future bake writes alpha there.
"""
import argparse,json,hashlib,time,os
from pathlib import Path
import numpy as np
import xatlas
ap=argparse.ArgumentParser()
ap.add_argument('--export',type=Path,required=True)
ap.add_argument('--uv',type=Path,required=True)
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--roles',nargs='+',choices=['clay','ceramic','frame'],default=['clay','ceramic','frame'])
ap.add_argument('--tiers',nargs='+',choices=['preview','full'],default=['preview','full'])
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
assert xatlas.__version__=='0.0.11' and len(os.sched_getaffinity(0))==1
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
digest=lambda a:hashlib.sha256(a.tobytes()).hexdigest()
src=json.loads((a.export/'scene.json').read_text());old=json.loads((a.uv/'uv-audit.json').read_text())
assert sha(a.export/'scene.json')==old['sourceSceneSHA256']=='290c3ddb0252717389adb338a8ad302c852b96d2dd13a5c4d528bcddd9becef1'
def read(q,c,n):
 f=a.export/q['file'];assert sha(f)==q['sha256'] and f.stat().st_size==q['bytes'];return np.fromfile(f,'<f4').reshape(n,c)
report={'exactUVSourceSHA256':sha(a.uv/'uv-audit.json'),'exactPHB2PhysicalExportSHA256':sha(a.export/'scene.json'),'nativeCornerUVBytesPreserved':True,'xatlasVersion':xatlas.__version__,'labelConvention':'uint16 0 unobserved, 1..chartCount exact chart owner, 65535 ambiguous padding; separate interior mask. Numpy rows bottom-left in same UV orientation as Blender bake. Padding labels do not fill radiance.','meshes':[]}
def raster(U,labels,W,H):
 q=U*np.array([W,H],dtype=np.float32);v1=q[:,1]-q[:,0];v2=q[:,2]-q[:,0];edge=v1[:,0]*v2[:,1]-v1[:,1]*v2[:,0]
 out=np.zeros((H,W),np.uint16);overlap=0;cross=0;hits=0;small=0
 for i,t in enumerate(q):
  if abs(edge[i])<1e-8:continue
  x0=max(0,int(np.ceil(t[:,0].min()-.5)));x1=min(W-1,int(np.floor(t[:,0].max()-.5)))
  y0=max(0,int(np.ceil(t[:,1].min()-.5)));y1=min(H-1,int(np.floor(t[:,1].max()-.5)))
  if x1<x0 or y1<y0:small+=1;continue
  x,y=np.meshgrid(np.arange(x0,x1+1,dtype=np.float32)+.5,np.arange(y0,y1+1,dtype=np.float32)+.5)
  dx=x-t[0,0];dy=y-t[0,1];ab=t[1]-t[0];ac=t[2]-t[0]
  b=(dx*ac[1]-dy*ac[0])/edge[i];c=(ab[0]*dy-ab[1]*dx)/edge[i]
  mask=(b>1e-4)&(c>1e-4)&(1-b-c>1e-4);o=out[y0:y1+1,x0:x1+1];v=int(labels[i]);ov=(o!=0)&mask
  overlap+=int(ov.sum());cross+=int(((o!=v)&ov).sum());hits+=int(mask.sum());o[mask]=v
 assert cross==0 and overlap==0,(cross,overlap)
 return out,hits,small
def pad_ownership(interior,margin):
 # A bounded geometric label propagation, never color propagation.
 # Dilation collision -> unknown, including potentially competing chart
 # padding. Native chart interiors themselves always retain exact ownership.
 H,W=interior.shape;out=interior.copy()
 for dy in range(-margin,margin+1):
  for dx in range(-margin,margin+1):
   if dx==dy==0:continue
   sy=slice(max(0,-dy),min(H,H-dy));sx=slice(max(0,-dx),min(W,W-dx))
   ty=slice(max(0,dy),min(H,H+dy));tx=slice(max(0,dx),min(W,W+dx))
   src=interior[sy,sx];baseline=interior[ty,tx];dst=out[ty,tx]
   allowed=(src>0)&(baseline==0);conflict=allowed&(dst>0)&(dst!=src)
   add=allowed&(dst==0);dst[add]=src[add];dst[conflict]=65535
 assert np.array_equal(out[interior>0],interior[interior>0])
 return out
for m in src['meshes']:
 if m['tag']!='hero-extension':continue
 start=time.monotonic();name=m['name'].split()[-1]
 if name not in a.roles:continue
 r=next(q for q in old['meshes'] if q['name']==name);n=m['triangles']*3
 p=read(m['positions'],3,n);norm=read(m['normals'],3,n);ids=np.arange(n,dtype=np.uint32).reshape(-1,3)
 atlas=xatlas.Atlas();atlas.add_mesh(p,ids,normals=norm);ch=xatlas.ChartOptions();ch.max_iterations=2;ch.fix_winding=False
 pack=xatlas.PackOptions();pack.resolution=2048 if name=='clay' else 1024;pack.padding=6;pack.bilinear=True;pack.create_image=True;pack.rotate_charts=True;pack.rotate_charts_to_axis=True
 if name!='clay':pack.texels_per_unit=28. if name=='ceramic' else 36.;pack.max_chart_size=1000
 atlas.generate(ch,pack,verbose=False);assert atlas.atlas_count==1 and atlas.mesh_count==1
 vm,idx,uv=atlas[0];idx=np.asarray(idx).reshape(-1,3);assert np.array_equal(vm[idx],ids)
 aids,cids=atlas.get_mesh_vertex_assignment(0);perface=np.asarray(cids)[idx];assert np.array_equal(perface[:,0],perface[:,1]) and np.array_equal(perface[:,1],perface[:,2]) and np.all(np.asarray(aids)[idx]==0)
 assert atlas.chart_count==r['charts'] and [atlas.width,atlas.height]==r['generatedSize'] and atlas.chart_count<65534
 fullW,fullH=r['atlasSize'];U=np.asarray(uv)[idx]*np.array([atlas.width/fullW,atlas.height/fullH],dtype=np.float32);flat=U.reshape(-1,2).astype('<f4')
 assert digest(flat)==r['uvSHA256']==sha(a.uv/r['uvFile']),'Regenerated atlas must be byte-exact to prior source'
 labels=(perface[:,0]+1).astype(np.uint16);path=a.out/(name+'-native-face-chart.u16');labels.astype('<u2').tofile(path)
 row={'role':name,'sourceMesh':m['id'],'nativeTriangleCount':m['triangles'],'exactNativeUVSHA256':r['uvSHA256'],'nativeFaceChartFile':path.name,'nativeFaceChartSHA256':sha(path),'charts':atlas.chart_count,'tiers':[]}
 for tier in a.tiers:
  # First pipeline cost cap: full clay mask can be deferred; UV remains exact.
  W,H=r['previewAtlasSize'] if tier=='preview' else r['atlasSize'];margin=2 if tier=='preview' else 4
  interior,hits,small=raster(U,labels,W,H)
  if tier=='full':assert hits==r['occupiedInteriorPixels']
  owners=pad_ownership(interior,margin);path=a.out/f'{name}-{tier}-chart-owners.npz';np.savez_compressed(path,interior=interior,owners=owners)
  row['tiers'].append({'tier':tier,'atlasSize':[W,H],'chartOwnerSHA256':sha(path),'chartOwnerFile':path.name,'bytes':path.stat().st_size,'strictInteriorPixels':hits,'chartsWithAnyInterior':int(len(np.unique(interior[interior>0]))),'smallNoBoundingPixelTriangles':small,'paddingRadiusPixels':margin,'unambiguousPaddingPixels':int(((interior==0)&(owners>0)&(owners<65535)).sum()),'ambiguousPaddingPixels':int((owners==65535).sum()),'unobservedPixels':int((owners==0).sum()),'crossOrIntraChartOverlapPixels':0})
 row['seconds']=time.monotonic()-start;report['meshes'].append(row);print(json.dumps(row),flush=True)
(a.out/'chart-owner-report.json').write_text(json.dumps(report,indent=2)+'\n')
