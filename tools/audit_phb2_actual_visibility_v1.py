"""One-CPU actual Blender scene center ray visibility (no image render).
Pixel labels are approximate for a multisample physical EXR; depth/eroded
interior gates are applied in independent transport audit.
"""
import bpy,sys,json,hashlib,time,argparse
from pathlib import Path
import numpy as np
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
assert hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest()=='30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e'
assert len([o for o in s.objects if o.type=='MESH'])==117 and s.camera.name=='Exact V89 Mid195'
W,H=640,410;origin=s.camera.location.copy();rotation=s.camera.rotation_euler.to_quaternion();forward=rotation@Vector((0,0,-1));x=rotation@Vector((1,0,0));y=rotation@Vector((0,1,0));fov=s.camera.data.angle_y;scale=np.tan(fov*.5)
assert abs(fov-np.deg2rad(51))<1e-5
rays_x=(2*(np.arange(W)+.5)/W-1)*(W/H)*scale;rays_y=(1-2*(np.arange(H)+.5)/H)*scale
dep=bpy.context.evaluated_depsgraph_get();role=np.full((H,W),-1,np.int8);depth=np.full((H,W),np.inf,np.float32);depth_forward=depth.copy();t=time.monotonic()
for j,yy in enumerate(rays_y):
 for i,xx in enumerate(rays_x):
  ray=(forward+float(xx)*x+float(yy)*y).normalized();hit,loc,normal,index,obj,matrix=s.ray_cast(dep,origin,ray,distance=400.)
  if not hit:continue
  # Candidate new source corner role; all other scene geometry explicitly 0.
  tag=obj.get('source_tag');role[j,i]={'clay':1,'ceramic':2,'frame':3}.get(obj.name.split()[-1],0) if tag=='hero-extension' else 0
  depth[j,i]=(loc-origin).length;depth_forward[j,i]=(loc-origin).dot(forward)
p=a.out/'mid195-phb2-actual-native-visibility.npz';np.savez_compressed(p,roles=role,depthRayM=depth,depthForwardM=depth_forward)
r={'scope':'actual packed Blender candidate native scene including all local source blockers, center rays only, not a rendered image','camera':[640,410,195,4,1.65],'roleNames':{'-1':'no geometry','0':'unchanged source/retained','1':'new PHB2 clay','2':'new PHB2 ceramic','3':'new PHB2 frame'},'pixelsByRole':{str(k):int((role==k).sum()) for k in [-1,0,1,2,3]},'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'seconds':time.monotonic()-t}
(a.out/'native-visibility-report.json').write_text(json.dumps(r,indent=2));print(json.dumps(r),flush=True)
