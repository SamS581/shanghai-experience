"""Actual PHB1 native Cycles render driver. Explicit CPU slot required.
Reproduces packed source Mid195 640x410 full raw EXR or bounded 320x205
fixture smoke; no changed camera/global gain between source and PHB1.
"""
import bpy,time,sys,json,argparse,hashlib
from pathlib import Path
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--mode',choices=['full','smoke'],required=True);ap.add_argument('--variant',choices=['original','local-fixture'],default='original');ap.add_argument('--fixture-audit',type=Path);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);d=a.out;d.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene;meshes=[o for o in s.objects if o.type=='MESH'];new=[o for o in meshes if o.get('source_tag')=='hero-bay'];lights=[o for o in s.objects if o.type=='LIGHT']
assert len(meshes)==117 and sum(len(o.data.polygons) for o in meshes)==848867 and len(new)==3 and sum(len(o.data.polygons) for o in new)==5384
assert all(not o.data.uv_layers.get('uv2') for o in new) and s.camera.name=='Exact V89 Mid195' and (s.camera.location-Vector([0,0,1.5380000039935093])).length<1e-6
if a.variant=='original':assert len(lights)==316 and len([o for o in lights if o.name.startswith('V85 band')])==306
else:
 assert a.fixture_audit and a.mode=='smoke';r=json.loads(a.fixture_audit.read_text());assert len(lights)==r['candidateFixtures']+10 and abs(r['originalRelativePowerW']-r['candidateRelativePowerW'])<1e-5
assert abs(s.world.node_tree.nodes['Background'].inputs['Strength'].default_value-1/.45)<1e-6 and abs(s.view_settings.exposure-2.4)<1e-6 and s.view_settings.view_transform=='AgX'
s.render.threads_mode='FIXED';s.render.threads=2;s.cycles.samples=32 if a.mode=='full' else 24;s.cycles.use_denoising=False;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=4;s.cycles.transmission_bounces=4;s.cycles.device='CPU'
W,H=(640,410) if a.mode=='full' else (320,205)
s.render.resolution_x=W;s.render.resolution_y=H;s.render.resolution_percentage=100
s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='32';s.render.image_settings.exr_codec='ZIP';s.render.filepath=str(d/'mid195.exr')
t=time.monotonic();bpy.ops.render.render(write_still=True);seconds=time.monotonic()-t;print('RENDER_SECONDS',seconds,flush=True)
im=bpy.data.images['Render Result'];s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='8';s.render.image_settings.color_mode='RGB';im.save_render(str(d/'mid195.png'),scene=s);s.view_settings.exposure=0;im.save_render(str(d/'mid195-ev0.png'),scene=s)
r={'variant':a.variant,'mode':a.mode,'resolution':[W,H],'samples':s.cycles.samples,'threads':2,'rawNoDenoise':True,'maxBounces':6,'worldRelativeStrength':1/.45,'AgXEV':2.4,'unchangedSourceFixtureRig':a.variant=='original','sameSourceNativeCamera':True,'meshTriangles':848867,'heroTriangles':5384,'lights':len(lights),'renderSeconds':seconds,'artifacts':[{'filename':f.name,'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in sorted(d.iterdir()) if f.suffix in ['.png','.exr']]}
(d/'render-settings-report.json').write_text(json.dumps(r,indent=2));print(json.dumps(r,indent=2),flush=True)
