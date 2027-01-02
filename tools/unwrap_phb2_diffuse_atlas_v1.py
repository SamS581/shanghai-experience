"""Generate fresh PHB2 per-material diffuse transport UV. No rendering.
Pinned xatlas 0.0.11; source non-indexed triangle order must restore exactly.
No inherited UV2 or shader replacement; one CPU affinity for shared executor.
"""
import argparse,json,hashlib,time,os
from pathlib import Path
import numpy as np
from PIL import Image
import xatlas
ap=argparse.ArgumentParser();ap.add_argument('--export',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
assert xatlas.__version__=='0.0.11' and len(os.sched_getaffinity(0))==1, 'Pin one CPU'
src=json.loads((a.export/'scene.json').read_text());a.out.mkdir(parents=True,exist_ok=True)
assert len(src['meshes'])==117 and sum(m['triangles'] for m in src['meshes'])==871227 and src['PHB2']['newGeometryNoSourceLightUV']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def load(k,c,n):
 p=a.export/k['file'];assert sha(p)==k['sha256'] and p.stat().st_size==k['bytes'];q=np.fromfile(p,'<f4').reshape(n,c);assert np.isfinite(q).all();return q
report={'sourceSceneSHA256':sha(a.export/'scene.json'),'xatlasVersion':xatlas.__version__,'format':'per-expanded-source-corner f32le UV pairs, native triangle order','layers':'new phb2LightUV (not source uv2)','purpose':'fresh diffuse transport bake, no render or texture result','modes':['original source relative fixture and world, dusk only'],'nativeGeometryUnchanged':True,'meshes':[]}
for m in src['meshes']:
 if m['tag']!='hero-extension':continue
 start=time.monotonic();name=m['name'].split()[-1];n=m['triangles']*3
 assert 'uv2' not in m['uvs'] and 'phb2LightUV' not in m['uvs']
 p=load(m['positions'],3,n);norm=load(m['normals'],3,n);indices=np.arange(n,dtype=np.uint32).reshape(-1,3)
 maxsize=2048 if name=='clay' else 1024
 atlas=xatlas.Atlas();atlas.add_mesh(p,indices,normals=norm)
 chart=xatlas.ChartOptions();chart.max_iterations=2;chart.fix_winding=False
 pack=xatlas.PackOptions();pack.resolution=maxsize;pack.padding=6;pack.bilinear=True;pack.create_image=True;pack.rotate_charts=True;pack.rotate_charts_to_axis=True
 if name!='clay':
  pack.texels_per_unit=28. if name=='ceramic' else 36.
  pack.max_chart_size=1000
 atlas.generate(chart,pack,verbose=False)
 assert atlas.atlas_count==1 and atlas.mesh_count==1
 vm,idx,uv=atlas[0];idx=np.asarray(idx).reshape(-1,3);v=vm[idx]
 assert np.array_equal(v,indices),'xatlas changed face order or input vertex identity'
 uv3=np.asarray(uv)[idx];aids,chart_ids=atlas.get_mesh_vertex_assignment(0);perface=np.asarray(chart_ids)[idx]
 assert np.array_equal(perface[:,0],perface[:,1]) and np.array_equal(perface[:,1],perface[:,2]),'face crosses atlas chart'
 assert np.all(np.asarray(aids)[idx]==0)
 assert np.isfinite(uv3).all() and uv3.min()>=0 and uv3.max()<=1
 # Use the generated atlas physical texel coordinates, pad to power-of-two.
 # Pixel density and chart gutters stay exactly as generated; no stretching.
 w,h=atlas.width,atlas.height;W=1<<(max(w,h,maxsize)-1).bit_length();H=W
 assert W<=maxsize*2 and H<=maxsize*2, (name,w,h,W,H)
 uv3=uv3*np.array([w/W,h/H],dtype=np.float32)
 uvt=uv3.reshape(-1,2).astype('<f4')
 q=uv3*np.array([W,H],dtype=np.float32)
 v1=q[:,1]-q[:,0];v2=q[:,2]-q[:,0];edge=v1[:,0]*v2[:,1]-v1[:,1]*v2[:,0];assert np.isfinite(edge).all()
 area=np.abs(edge)*.5
 # Independent center-raster spot full coverage. Adjacent edges are excluded
 # with a normalized barycentric epsilon; chart overlap and intra-chart overlap
 # are measured, and any interior overlap rejects the atlas.
 owners=np.full((H,W),-1,dtype=np.int32);overlap=0;cross=0;tested=0;empty=0;chart_ids_t=perface[:,0].astype(np.int32)
 for i,t in enumerate(q):
  if area[i]<1e-9:continue
  x0=max(0,int(np.ceil(t[:,0].min()-.5)));x1=min(W-1,int(np.floor(t[:,0].max()-.5)))
  y0=max(0,int(np.ceil(t[:,1].min()-.5)));y1=min(H-1,int(np.floor(t[:,1].max()-.5)))
  if x1<x0 or y1<y0:empty+=1;continue
  x,y=np.meshgrid(np.arange(x0,x1+1,dtype=np.float32)+.5,np.arange(y0,y1+1,dtype=np.float32)+.5)
  dx=x-t[0,0];dy=y-t[0,1];ab=t[1]-t[0];ac=t[2]-t[0]
  b=(dx*ac[1]-dy*ac[0])/edge[i];c=(ab[0]*dy-ab[1]*dx)/edge[i]
  mask=(b>1e-4)&(c>1e-4)&(1-b-c>1e-4);o=owners[y0:y1+1,x0:x1+1]
  ov=(o>=0)&mask;overlap+=int(ov.sum());cross+=int(((o!=chart_ids_t[i])&ov).sum());tested+=int(mask.sum());o[mask]=chart_ids_t[i]
 assert cross==0, f'{name} cross chart overlap {cross}'
 # tiny intra-chart same-center overlap can be numerical or genuine; gate,
 # never present an overlapping atlas as bake-ready.
 assert overlap==0, f'{name} interior pixel-center overlap {overlap}'
 assert np.all(area>1e-8), f'{name} zero UV triangle count {sum(area<=1e-8)}'
 f=a.out/(name+'-phb2LightUV.f32');uvt.tofile(f)
 img=Image.fromarray(np.asarray(atlas.chart_image));img.save(a.out/(name+'-chart-probe.png'))
 row={'name':name,'sourceMesh':m['id'],'triangles':m['triangles'],'sourcePositionSHA256':m['positions']['sha256'],'sourceNormalSHA256':m['normals']['sha256'],'atlasSize':[W,H],'generatedSize':[w,h],'charts':atlas.chart_count,'nativeExpandedCornerCount':n,'uvFile':f.name,'uvSHA256':sha(f),'uvBytes':f.stat().st_size,'gutterPixels':6,'previewAtlasSize':[W//2,H//2],'previewGutterPixels':3,'utilizationGenerated':float(atlas.utilization),'texelsPerMeter':float(atlas.texels_per_unit),'occupiedInteriorPixels':tested,'interiorCrossChartOverlapPixels':cross,'interiorOverlapPixels':overlap,'uvAreaPx2Min':float(area.min()),'uvAreaPx2Median':float(np.median(area)),'subpixelTriangleCount':int((area<1).sum()),'seconds':time.monotonic()-start}
 report['meshes'].append(row);print(json.dumps(row),flush=True)
(a.out/'uv-audit.json').write_text(json.dumps(report,indent=2)+'\n')
