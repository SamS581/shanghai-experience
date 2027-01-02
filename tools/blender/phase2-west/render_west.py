import bpy,sys,math
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.resolution_x=640;s.render.resolution_y=410;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.filepath=str(out)
s.view_settings.view_transform='AgX';s.view_settings.exposure=0
# Neutral test enclosure: no city/fake skyline; native authored geometry and packed maps only.
s.world=bpy.data.worlds.new('Daylight neutral proof');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.51,.64,.85,1);s.world.node_tree.nodes.get('Background').inputs[1].default_value=.65
data=bpy.data.lights.new('Proof sun source relative','SUN');data.energy=2.3;data.angle=.045;obj=bpy.data.objects.new('Proof sun',data);s.collection.objects.link(obj);obj.rotation_euler=Vector((.4,.4,-.78)).to_track_quat('-Z','Y').to_euler()
# Temporary water plane, deliberately not the root's real F10 water (native material review only).
bpy.ops.mesh.primitive_plane_add(size=900,location=(440,132,-2.4));w=bpy.context.object;m=bpy.data.materials.new('Proof water neutral only');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.09,.14,.15,1);p.inputs['Roughness'].default_value=.25;w.data.materials.append(m)
eye=Vector((12.550708,132.59435,1.656));direction=Vector((.6,-.80,-.04));ca=bpy.data.cameras.new('Metric eye');cam=bpy.data.objects.new('Metric eye',ca);s.collection.objects.link(cam);cam.location=eye;cam.rotation_euler=direction.to_track_quat('-Z','Y').to_euler();ca.lens=25;ca.clip_end=1600;s.camera=cam
bpy.ops.render.render(write_still=True)
