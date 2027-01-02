"""Independent actual Blender native-vs-layered angular proof of source canopy only."""
import sys
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]); code=(src/'bake-bank-foliage-v91.py').read_text().split("for name,d,up in poses:")[0]
exec(code)
from mathutils import Vector,Matrix
# Reuse actual source mesh and same native UV/albedo, now compare held-out oblique directions with physical fixed planes.
info=json.loads((out/'bake.json').read_text()); proof=root/'angular';proof.mkdir(exist_ok=True)
sc.cycles.samples=16;sc.render.resolution_x=sc.render.resolution_y=480
camera.ortho_scale=3.1;camera.clip_start=.01;camera.clip_end=20
planes=[]
for tile in info['tiles']:
 if tile['offset'] is None:continue
 a=Vector(tile['axis']);r=Vector(tile['right']);u=Vector(tile['up']);center=a*tile['offset']
 pts=[tuple(center+r*x+u*y) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 mesh=bpy.data.meshes.new(tile['file']);mesh.from_pydata(pts,[],[(0,1,2,3)]);mesh.update()
 uv=mesh.uv_layers.new()
 for loop,co in zip(mesh.loops,[(0,0),(1,0),(1,1),(0,1)]):uv.data[loop.index].uv=co
 mat=bpy.data.materials.new('native-derived '+tile['file']);mat.use_nodes=True
 n=mat.node_tree.nodes;l=mat.node_tree.links;n.clear()
 tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(out/tile['file']));tex.interpolation='Linear'
 em=n.new('ShaderNodeEmission');l.new(tex.outputs['Color'],em.inputs[0]);trans=n.new('ShaderNodeBsdfTransparent')
 mix=n.new('ShaderNodeMixShader');l.new(tex.outputs['Alpha'],mix.inputs[0]);l.new(trans.outputs[0],mix.inputs[1]);l.new(em.outputs[0],mix.inputs[2])
 mo=n.new('ShaderNodeOutputMaterial');l.new(mix.outputs[0],mo.inputs['Surface']);mesh.materials.append(mat)
 obj=bpy.data.objects.new('source slab '+tile['file'],mesh);sc.collection.objects.link(obj);planes.append(obj)
# Independent source projective directions not used to fit the 6 slabs.
for az,el in [(45,0),(135,0),(225,0),(315,0),(45,27),(210,-12)]:
 azr=math.radians(az);er=math.radians(el);d=Vector((math.cos(azr)*math.cos(er),math.sin(azr)*math.cos(er),math.sin(er)));up=Vector((0,0,1));right=(-d).cross(up).normalized();up=d.cross(right).normalized()
 cam.location=d*5;cam.rotation_mode='QUATERNION';cam.rotation_quaternion=Matrix((right,up,d)).transposed().to_quaternion()
 for typ in ['source','layered']:
  o.hide_render=typ!='source'
  for p in planes:p.hide_render=typ=='source'
  sc.render.filepath=str(proof/f'{az}-{el}-{typ}.png');bpy.ops.render.render(write_still=True)
print('Independent angular proof complete')
