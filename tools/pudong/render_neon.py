"""Asset-only physical light proof, not integrated app frame or finished riverbank."""
import bpy,sys,math,json
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]; out=Path(args[0]);f=json.loads(Path(args[1]).read_text())
s=bpy.context.scene
if len(args)>2:bpy.ops.import_scene.gltf(filepath=args[2])
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=20;s.cycles.use_denoising=False
s.render.resolution_x=1152;s.render.resolution_y=720;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=0
s.render.film_transparent=False
# Neutral map-plane review ground ONLY to establish a horizon; actual source river shoreline is parent app.
bpy.ops.mesh.primitive_plane_add(size=9000,location=(1000,0,-.03));g=bpy.context.object;g.name='Review-only neutral horizon plane';m=bpy.data.materials.new('Review horizon neutral');m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.105,.13,.14,1);p.inputs['Roughness'].default_value=.56;g.data.materials.append(m)
camd=bpy.data.cameras.new('Metric eye-height review');cam=bpy.data.objects.new('Metric eye-height review',camd);s.collection.objects.link(cam);s.camera=cam;camd.clip_start=.1;camd.clip_end=12000
world=s.world;world.use_nodes=True;nt=world.node_tree;nt.nodes.clear();sky=nt.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.altitude=.15;sky.air_density=1.1;sky.dust_density=1.6;sky.ozone_density=1.0;bg=nt.nodes.new('ShaderNodeBackground');outnode=nt.nodes.new('ShaderNodeOutputWorld');mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='ADD';mix.inputs[0].default_value=1;nt.links.new(sky.outputs['Color'],mix.inputs[1]);nt.links.new(mix.outputs[0],bg.inputs['Color']);nt.links.new(bg.outputs['Background'],outnode.inputs['Surface'])
# On-disk proof uses actual native PBR materials, not private photo backgrounds.
def set_mood(mode):
 if mode=='day':
  sky.sun_elevation=math.radians(33);sky.sun_rotation=math.radians(224);sky.sun_size=math.radians(.8);bg.inputs['Strength'].default_value=.50;s.view_settings.exposure=-.75;mix.inputs[2].default_value=(0,0,0,1)
 else:
  sky.sun_elevation=math.radians(-3.2);sky.sun_rotation=math.radians(255);sky.sun_size=math.radians(1.0);bg.inputs['Strength'].default_value=1.0;s.view_settings.exposure=.5;mix.inputs[2].default_value=(.035,.056,.105,1)
 for mat in bpy.data.materials:
  if mat.use_nodes and mat.name.startswith('NEON |'):
   bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Strength'].default_value=float(mat.get('nightIntensity',2.0) if mode=='night' else mat.get('duskIntensity',.45) if mode=='dusk' else 0)
  elif mat.use_nodes and mat.name.startswith(('Pudong |','East context |','Native detail |','Convention Centre |','MAP |')):
   bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Strength'].default_value=0 if mode=='day' else .35 if bs.inputs['Emission Color'].is_linked else 0
def view(station,mode,bearing,vlook,hfov,deck=0):
 e,S=f['stations'][station];cam.location=(e,-S,deck+1.65);b=math.radians(bearing);el=math.radians(vlook)
 forward=Vector((math.sin(b)*math.cos(el),math.cos(b)*math.cos(el),math.sin(el)));cam.rotation_euler=forward.to_track_quat('-Z','Y').to_euler();camd.sensor_fit='HORIZONTAL';camd.angle=math.radians(hfov)
 set_mood(mode);s.render.filepath=str(out/f'{station}-{mode}.png');bpy.ops.render.render(write_still=True)
 print('PROOF',station,mode,cam.location[:],bearing,vlook,hfov,flush=True)
view('reveal','night',96,12.5,53)
# Mapped ferry midpoint, review eye height above map datum; final vessel deck adjustment belongs to integrated app.

