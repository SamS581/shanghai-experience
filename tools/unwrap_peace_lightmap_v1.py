"""Non-overlapping UV atlas for exact native nonindexed Peace source triangles.
xatlas 0.0.11. Weld only for UV chart generation; all renderer positions preserved.
"""
from pathlib import Path
import argparse,hashlib,json,numpy as np,xatlas
ap=argparse.ArgumentParser();ap.add_argument('folder',type=Path);ap.add_argument('--resolution',type=int,default=2048);ap.add_argument('--padding',type=int,default=4);a=ap.parse_args();d=a.folder
src=json.loads((d/'native-source.json').read_text())
ps=[];ns=[]
for m in src['target']:
    for k,out in [('Position',ps),('Normal',ns)]:
        path=d/m['local'+k+'File'];assert hashlib.sha256(path.read_bytes()).hexdigest()==m['local'+k+'SHA256']
        out.append(np.fromfile(path,dtype='<f4').reshape(-1,3))
p=np.concatenate(ps);n=np.concatenate(ns);assert len(p)==src['counts']['targetVertices']
# Exact source mesh positions are never altered. Quantize only index equivalence for chart adjacency.
# Preserve hard-normal splits and any coincident material faces. Per-source mesh ID avoids accidental welds across material boundaries.
ids=np.concatenate([np.full(len(q),i,dtype='i4') for i,q in enumerate(ps)])[:,None]
keys=np.concatenate([np.rint(p*100000).astype('i8'),np.rint(n*100000).astype('i8'),ids],axis=1)
_,first,inv=np.unique(keys,axis=0,return_index=True,return_inverse=True)
vertices=p[first].astype('f4');normals=n[first].astype('f4');faces=inv.reshape(-1,3).astype('u4')
# xatlas output is mapped back into original nonindexed native face order.
atlas=xatlas.Atlas();atlas.add_mesh(vertices,faces,normals)
co=xatlas.ChartOptions();po=xatlas.PackOptions();po.resolution=a.resolution;po.padding=a.padding;po.bilinear=True;po.blockAlign=True;po.bruteForce=False
atlas.generate(co,po,False);mapping,indices,uvs=atlas[0]
assert indices.shape==faces.shape and np.array_equal(mapping[indices].reshape(-1),inv),'UV face order/source correspondence changed'
uv=uvs[indices.reshape(-1)]
assert np.isfinite(uv).all() and uv.min()>=0 and uv.max()<=1
# Verify UV triangles have positive physical chart area. Some degenerate native triangles may be zero; report separately.
f=uv.reshape(-1,3,2);uv_area=np.abs(np.cross(f[:,1]-f[:,0],f[:,2]-f[:,0]))*.5
q=p.reshape(-1,3,3);source_area=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)*.5
valid=source_area>1e-7
bad=np.count_nonzero(valid&(uv_area<1e-12))
assert bad==0,(bad,'nondegenerate native faces lost UV area')
# Store actual face-corner UV floats for Blender; exact runtime uint16 normalized quantization separately.
uv.astype('<f4').tofile(d/'light-uv.f32')
uv_u16=np.rint(uv*65535).astype('<u2');uv_u16.tofile(d/'light-uv.u16')
q=uv_u16.astype('f4')/65535.;err=np.max(np.abs(q-uv))
qf=q.reshape(-1,3,2);qa=np.abs(np.cross(qf[:,1]-qf[:,0],qf[:,2]-qf[:,0]))*.5
badq=int(np.count_nonzero(valid&(qa<1e-12)))
if badq:
    (d/'light-uv.u16').unlink()
    print(f'Reject uint16 candidate: {badq} native nondegenerate UV faces collapsed; use exact float32',flush=True)
# Source index remap means no changes to native order, normals, or world geometry.
report={'sourceMeshes':len(src['target']),'sourceTriangles':len(faces),'sourceVertices':len(p),'chartAdjacencyVertices':len(vertices),'paddingTexels':a.padding,'atlasWidth':atlas.width,'atlasHeight':atlas.height,'charts':atlas.chart_count,'utilization':atlas.utilization,'nondegenerateNativeFaces':int(valid.sum()),'lostUVFaces':int(bad),'quantizedLostUVFaces':badq,'quantizationMaxUV':float(err),'uvFloatSHA256':hashlib.sha256((d/'light-uv.f32').read_bytes()).hexdigest(),'uvUint16SHA256':hashlib.sha256((d/'light-uv.u16').read_bytes()).hexdigest() if not badq else None,'limits':'New independent lightmap UV2 only; legacy uv and uv1 are untouched. xatlas chart packing, four texel padding, quantized UV collapsed faces rejected; exact float retained when necessary.'}
(d/'unwrap-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
