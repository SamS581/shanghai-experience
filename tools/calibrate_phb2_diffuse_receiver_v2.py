"""Small independent relative diffuse unit receiver. Build-only unless --run.
Same Cycles diffuse pass convention, color-disabled bake vs actual EXR.
No absolute watt/lux or camera photometry claim. No source geometry mutation.
"""
import bpy,sys,json,time,hashlib,argparse
from pathlib import Path
import numpy as np
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--run',action='store_true');a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene
def diffuse(name,color):
 m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();d=nt.nodes.new('ShaderNodeBsdfDiffuse');d.inputs['Color'].default_value=tuple(color)+(1,);d.inputs['Roughness'].default_value=0.;out=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(d.outputs['BSDF'],out.inputs['Surface']);return m
def mesh(name,verts,faces,material,uvs=None):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);s.collection.objects.link(ob);me.materials.append(material)
 if uvs:
  u=me.uv_layers.new(name='CalibratedReceiverUV')
  for i,loop in enumerate(me.loops):u.data[i].uv=uvs[loop.vertex_index]
 return ob
rho=[.35,.28,.18];m=diffuse('Unit-convention diffuse receiver',rho)
receiver=mesh('Exact 2m receiver',[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[(0,1,2),(0,2,3)],m,[(0,0),(1,0),(1,1),(0,1)])
wall=mesh('Neutral indirect-only contributor',[(1.25,-1.3,0),(1.25,-1.3,2.0),(1.25,1.3,2.0),(1.25,1.3,0)],[(0,1,2),(0,2,3)],diffuse('Diffuse neutral wall',[.63,.63,.63]))
assert all(p.normal.z>0 for p in receiver.data.polygons) and all(p.normal.x<0 for p in wall.data.polygons)
l=bpy.data.lights.new('Synthetic area source','AREA');l.energy=60;l.color=(1,.85,.7);l.shape='RECTANGLE';l.size=1.;l.size_y=.6
ob=bpy.data.objects.new(l.name,l);s.collection.objects.link(ob);ob.location=(.55,.18,1.8);ob.rotation_euler=Vector((-.5,-.2,-1.8)).to_track_quat('-Z','Y').to_euler()
camdata=bpy.data.cameras.new('Exact top-down unit receiver');camdata.type='ORTHO';camdata.ortho_scale=2.;camdata.clip_start=.01;camdata.clip_end=20
cam=bpy.data.objects.new(camdata.name,camdata);s.collection.objects.link(cam);cam.location=(0,0,3.8);cam.rotation_euler=(0,0,0);s.camera=cam
s.world=bpy.data.worlds.new('No ambient light');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=0.
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=64;s.cycles.use_denoising=False;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=4;s.cycles.transmission_bounces=4;s.cycles.use_light_tree=True
s.cycles.use_animated_seed=False;s.cycles.sample_clamp_direct=0.;s.cycles.sample_clamp_indirect=10.;s.render.threads_mode='FIXED';s.render.threads=1
s.render.resolution_x=s.render.resolution_y=64;s.render.resolution_percentage=100;s.render.pixel_aspect_x=s.render.pixel_aspect_y=1;s.view_settings.view_transform='AgX';s.view_settings.exposure=0.
bpy.context.view_layer.update();W=H=64
meta={'scene':'known synthetic same-material diffuse receiver and neutral wall; identical orthographic UV coordinates','receiverColorLinear':rho,'size':[W,H],'bakeSamplesPerSeed':64,'renderSamples':128,'seeds':[137,719],'rawBakeOrientation':'bottom-left; actual EXR top-left','renderPasses':['DiffCol','DiffDir','DiffInd','Combined'],'lightEnergyAuthoredUnits':60,'sourceSampleClampDirect':0.,'sourceSampleClampIndirect':10.,'lightTree':True,'actualRun':False,'limits':'Relative diffuse convention A/B, not absolute photometric unit conversion or real source material reflector calibration.'}
(a.out/'receiver-preflight.json').write_text(json.dumps(meta,indent=2));print(json.dumps(meta,indent=2),flush=True)
if not a.run:sys.exit(0)
bpy.ops.object.select_all(action='DESELECT');receiver.select_set(True);bpy.context.view_layer.objects.active=receiver
s.render.bake.use_pass_color=False;s.render.bake.use_clear=True;s.render.bake.margin=0;s.render.bake.margin_type='EXTEND'
art=[];started=time.monotonic()
for kind in ['direct','indirect']:
 for seed in [137,719]:
  s.cycles.seed=seed;s.render.bake.use_pass_direct=kind=='direct';s.render.bake.use_pass_indirect=kind=='indirect'
  image=bpy.data.images.new(kind+' '+str(seed),width=W,height=H,alpha=True,float_buffer=True);image.colorspace_settings.name='Non-Color';image.generated_color=(0,0,0,0)
  n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=image;m.node_tree.nodes.active=n
  t=time.monotonic();bpy.ops.object.bake(type='DIFFUSE',pass_filter={kind.upper()},margin=0,use_clear=True,uv_layer='CalibratedReceiverUV')
  buf=np.empty(W*H*4,np.float32);image.pixels.foreach_get(buf);v=buf.reshape(H,W,4);assert np.isfinite(v).all() and (v[:,:,3]>.5).all()
  f=a.out/f'receiver-{kind}-seed{seed}.npy';np.save(f,v)
  art.append({'kind':kind,'seed':seed,'file':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'seconds':time.monotonic()-t})
  m.node_tree.nodes.remove(n);bpy.data.images.remove(image)
layer=s.view_layers[0]
for k in ['use_pass_diffuse_color','use_pass_diffuse_direct','use_pass_diffuse_indirect','use_pass_z']:setattr(layer,k,True)
s.cycles.seed=931;s.cycles.samples=128;s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='32';s.render.image_settings.exr_codec='ZIP';s.render.filepath=str(a.out/'receiver-actual.exr')
t=time.monotonic();bpy.ops.render.render(write_still=True);f=a.out/'receiver-actual.exr';meta['actualRun']=True;meta['artifacts']=art;meta['actualEXRSHA256']=hashlib.sha256(f.read_bytes()).hexdigest();meta['actualRenderSeconds']=time.monotonic()-t;meta['totalSeconds']=time.monotonic()-started
(a.out/'receiver-run-report.json').write_text(json.dumps(meta,indent=2));print(json.dumps(meta,indent=2),flush=True)
