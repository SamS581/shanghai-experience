"""One-CPU actual native camera UV lookup and cream role diagnostic, no render.
Subset existing native visibility rays; actual Cycles bake sampled later.
"""
import bpy,sys,json,hashlib,time,argparse
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.geometry import barycentric_transform
ap=argparse.ArgumentParser();ap.add_argument('--uv',type=Path,required=True);ap.add_argument('--visibility',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
assert hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest()=='30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e'
U=json.load(open(a.uv/'uv-audit.json'));P=np.load(a.visibility);role=P['roles'].copy();H,W=role.shape
assert (W,H)==(640,410)
coords=np.full((H,W,2),np.nan,np.float32);lookup={}
for r in U['meshes']:
 ob=next(o for o in s.objects if o.get('source_mesh_id')==r['sourceMesh'])
 path=a.uv/r['uvFile'];assert hashlib.sha256(path.read_bytes()).hexdigest()==r['uvSHA256'];lookup[r['sourceMesh']]=np.fromfile(path,'<f4').reshape(-1,2)
assert len(lookup)==3
cam=s.camera;origin=cam.location.copy();rotation=cam.rotation_euler.to_quaternion();forward=rotation@Vector((0,0,-1));x=rotation@Vector((1,0,0));y=rotation@Vector((0,1,0));scale=np.tan(cam.data.angle_y*.5)
xx=(2*(np.arange(W)+.5)/W-1)*(W/H)*scale;yy=(1-2*(np.arange(H)+.5)/H)*scale
dep=bpy.context.evaluated_depsgraph_get();t=time.monotonic();rowids=np.arange(H)[:,None]
# New role rays everywhere plus upper source/retained geometry up to row 220,
# adequately covering actual cream wall shown in this camera. No other claims.
select=np.argwhere((role>0)|((role==0)&(rowids<220)))
for j,i in select:
 ray=(forward+float(xx[i])*x+float(yy[j])*y).normalized();hit,loc,normal,index,obj,matrix=s.ray_cast(dep,origin,ray,distance=400.)
 assert hit
 sid=obj.get('source_mesh_id')
 if role[j,i]>0:
  assert sid in lookup and obj.get('source_tag')=='hero-extension'
  pp=obj.data.polygons[index];ids=list(pp.vertices);assert ids==[index*3,index*3+1,index*3+2]
  p=[obj.matrix_world@obj.data.vertices[k].co for k in ids];uv=[Vector((*lookup[sid][k],0.)) for k in ids]
  z=barycentric_transform(loc,*p,*uv);coords[j,i]=[z.x,z.y];assert -1e-4<=z.x<=1.0001 and -1e-4<=z.y<=1.0001
 elif sid==20: role[j,i]=4
assert np.isfinite(coords[(role>0)&(role<4)]).all()
f=a.out/'mid195-phb2-visible-uv-cream.npz';np.savez_compressed(f,roles=role,visibleUV=coords)
r={'scope':'candidate actual source geometry first-hit source cream and PHB2 new-role UV interpolation; center rays not stochastic samples','visibleNewRolePixels':int(((role>0)&(role<4)).sum()),'creamRolePixels':int((role==4).sum()),'tracedRays':len(select),'seconds':time.monotonic()-t,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'sourceMaskSHA256':hashlib.sha256(a.visibility.read_bytes()).hexdigest(),'freshAtlasReportSHA256':hashlib.sha256((a.uv/'uv-audit.json').read_bytes()).hexdigest()}
(a.out/'visible-uv-cream-report.json').write_text(json.dumps(r,indent=2));print(json.dumps(r),flush=True)
