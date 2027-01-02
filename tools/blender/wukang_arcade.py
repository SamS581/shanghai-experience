"""Native spandrel and voussoirs. Local x across the bay, y into facade, z up.
Uses the project bay estimates in wukang.js and docs/WUKANG.md.
"""
import bpy as B
import bmesh
import math as M
from pathlib import Path
out=Path('dist/districts/wukang').resolve()
out.mkdir(parents=True,exist_ok=True)
assert B.app.version[:3]==(4,3,2)
B.ops.wm.read_factory_settings(use_empty=True)
scene=B.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=32
scene.cycles.seed=391
scene.cycles.max_bounces=4
scene.render.bake.margin_type='EXTEND'
scene.world=B.data.worlds.new('Neutral unit environment')
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
stone=B.data.materials.new('Warm stone')
stone.use_nodes=True
stone.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.62,.515,.40,1)
parts=[]
def solid(name,path,front,back,bevel):
 n=len(path)
 verts=[(x,-d,h) for d in (front,back) for x,h in path]
 faces=[list(range(n)),list(reversed(range(n,2*n)))]
 faces.extend((k,(k+1)%n,(k+1)%n+n,k+n) for k in range(n))
 mesh=B.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 bm=bmesh.new()
 bm.from_mesh(mesh)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bm.to_mesh(mesh);bm.free()
 obj=B.data.objects.new(name,mesh)
 scene.collection.objects.link(obj)
 mesh.materials.append(stone)
 B.context.view_layer.objects.active=obj
 obj.select_set(True)
 mod=obj.modifiers.new('Rounded arris','BEVEL')
 mod.width=bevel;mod.segments=3;mod.limit_method='ANGLE'
 B.ops.object.modifier_apply(modifier=mod.name)
 parts.append(obj)

def point(r,t):return (r*M.cos(t),r*M.sin(t))
solid('Spandrel',[(-2.05,0)]+[point(1.59,M.pi*(1-j/114)) for j in range(115)]+[(2.05,0),(2.05,2.10),(-2.05,2.10)],.75,0,.006)
for j in range(19):
 a=M.pi*j/19+.0018;b=M.pi*(j+1)/19-.0018
 for k,(lo,hi,face) in enumerate([(1.59,1.626,.832),(1.626,1.775,.87),(1.775,1.816,.897)]):
  if j==9 and k==2:hi=1.99
  path=[point(lo,a+(b-a)*u/6) for u in range(7)]+[point(hi,b-(b-a)*u/6) for u in range(7)]
  solid('Key' if j==9 else 'Voussoir',path,face+(.042 if j==9 else 0),.749,.003)
B.context.view_layer.objects.active=parts[0]
B.ops.object.join()
obj=parts[0];mesh=obj.data
mesh.materials.clear();mesh.materials.append(stone)
uv=mesh.uv_layers.new(name='Metric')
for poly in mesh.polygons:
 poly.material_index=0
 for idx in poly.loop_indices:
  x,y,z=mesh.vertices[mesh.loops[idx].vertex_index].co
  uv.data[idx].uv=((y if abs(poly.normal.x)>.7 else x)/2,(y if abs(poly.normal.z)>.7 else z)/2)
mesh.uv_layers.new(name='Bake')
mesh.uv_layers.active_index=1
B.ops.object.mode_set(mode='EDIT')
B.ops.mesh.select_all(action='SELECT')
B.ops.uv.smart_project(angle_limit=1.3,island_margin=.002,margin_method='FRACTION',rotate_method='AXIS_ALIGNED_Y')
B.ops.object.mode_set(mode='OBJECT')
B.ops.export_scene.gltf(filepath=str(out/'geometry.glb'),export_texcoords=True,export_lights=False,export_yup=True)
target=stone.node_tree.nodes.new('ShaderNodeTexImage')
stone.node_tree.nodes.active=target
for name,kind in [('ao','AO'),('bounce','DIFFUSE')]:
 im=B.data.images.new(name,width=1024,height=1024,alpha=False,float_buffer=True)
 im.colorspace_settings.name='Non-Color'
 target.image=im
 B.ops.object.bake(type=kind,pass_filter={'INDIRECT'},uv_layer='Bake',margin=3)
 im.filepath_raw=str(out/(name+'.png'))
 im.file_format='PNG';im.save()
B.ops.file.pack_all()
B.ops.wm.save_as_mainfile(filepath=str(out/'arcade.blend'))
