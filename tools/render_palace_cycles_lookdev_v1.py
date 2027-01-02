"""Explicit render driver for packed native Palace Cycles diagnostic scene.
No render is run unless --mode specified. Run with source .blend:
blender -b <blend> --threads 2 --python this.py -- --mode smoke --out <dir>
Installed Debian Blender 4.3.2 lacks OIDN support: raw results only.
"""
import bpy,time,sys,math,argparse,json,hashlib
from pathlib import Path
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--mode',choices=['smoke','ambient','skycal','full'],required=True);ap.add_argument('--out',type=Path,required=True);args=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);d=args.out;d.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
assert s.camera.name=='Exact V89 Mid195' and sum(len(o.data.polygons) for o in s.objects if o.type=='MESH')==847383
assert len([o for o in s.objects if o.type=='LIGHT'])==316
s.render.threads_mode='FIXED';s.render.threads=2;s.cycles.use_denoising=False;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=4;s.cycles.transmission_bounces=4;s.cycles.device='CPU';s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.view_settings.exposure=0
s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='8';s.render.image_settings.color_mode='RGB'
def render(f):
 s.render.filepath=str(f);t=time.monotonic();bpy.ops.render.render(write_still=True);return time.monotonic()-t
if args.mode=='skycal':
 for o in s.objects:
  if o.type!='CAMERA':o.hide_render=True
 s.cycles.samples=1;s.render.resolution_x=s.render.resolution_y=64;s.camera.data.sensor_fit='VERTICAL';s.camera.data.lens=24/(2*math.tan(math.radians(8/2)));s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=1/.45;rows=[]
 for elev in [20,30,40]:
  a,e=map(math.radians,[195,elev]);direction=Vector((-math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)));s.camera.rotation_euler=direction.to_track_quat('-Z','Y').to_euler()
  for ev in [0,1,2,3]:
   s.view_settings.exposure=ev;f=d/f'e{elev}-ev{ev}.png';dt=render(f);rows.append({'elevation':elev,'displayEV':ev,'seconds':dt,'filename':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
 report={'mode':args.mode,'worldRelativeStrength':1/.45,'skyRenders':rows,'limits':'World-only sky brightness calibration, not rendered facade or calibrated camera direction.'}
else:
 w=640 if args.mode=='full' else 320;h=410 if args.mode=='full' else 205;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples={'smoke':12,'ambient':48,'full':32}[args.mode]
 strength=1 if args.mode=='smoke' else 1/.45;s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=strength
 ev=2.4 if args.mode=='full' else 0;s.view_settings.exposure=ev
 if args.mode=='full':
  v=s.view_layers[0]
  for k in ['use_pass_z','use_pass_normal','use_pass_diffuse_color','use_pass_diffuse_direct','use_pass_diffuse_indirect','use_pass_glossy_color','use_pass_glossy_direct','use_pass_glossy_indirect','use_pass_emit','use_pass_environment','use_pass_ambient_occlusion']:setattr(v,k,True)
  s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='32';s.render.image_settings.exr_codec='ZIP';dt=render(d/'mid195.exr')
  im=bpy.data.images['Render Result'];s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='8';s.render.image_settings.color_mode='RGB';im.save_render(str(d/'mid195.png'),scene=s);s.view_settings.exposure=0;im.save_render(str(d/'mid195-ev0.png'),scene=s)
 else:dt=render(d/'mid195.png')
 report={'mode':args.mode,'resolution':[w,h],'samples':s.cycles.samples,'threads':2,'rawNoDenoise':True,'worldRelativeStrength':strength,'displayEV':ev,'renderSeconds':dt,'camera':'Exact V89 Mid195','sourceGeometryTriangles':847383,'physicalAreaRigFixtureScale':18*.74}
report['artifacts']=[{'filename':f.name,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in sorted(d.iterdir()) if f.suffix in ['.png','.exr']]
(d/'render-settings-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2),flush=True)
