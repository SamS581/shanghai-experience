"""Bake V76 engineering native Palace cream/red/trim physical cornice wash with Cycles diffuse transport.
Source geometry from exporter; temporary Blender scene, no photo textures.
Execute with Blender 4.3.2 --background --threads 4 --python ... -- folder.
"""
import bpy,sys,math,json,numpy as np,hashlib,time
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];d=Path(args[0]);samples=int(args[1]) if len(args)>1 else 32;rig_version='palace-survey-v80'
src=json.loads((d/'native-source.json').read_text());unwrap=json.loads((d/'unwrap-report.json').read_text())
assert len(src['target'])==3 and src['counts']['targetTris']==93136
assert unwrap['lostUVFaces']==0 and max(unwrap['atlasWidth'],unwrap['atlasHeight'])<=3072 and unwrap['quantizedLostUVFaces']==0
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
uvfile=d/'light-uv.f32';assert sha(uvfile)==unwrap['uvFloatSHA256']
uv=np.fromfile(uvfile,dtype='<f4').reshape(-1,2)
ps=[];ns=[]
for m in src['target']:
 for k,b in [('Position',ps),('Normal',ns)]:
  f=d/m['local'+k+'File'];assert sha(f)==m['local'+k+'SHA256'];b.append(np.fromfile(f,dtype='<f4').reshape(-1,3))
p=np.concatenate(ps);n=np.concatenate(ns);assert len(p)==len(uv)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mesh_obj(name,vertices,normals=None,uv=None):
 me=bpy.data.meshes.new(name);me.from_pydata(vertices.tolist(),[],np.arange(len(vertices),dtype=np.int32).reshape(-1,3).tolist());me.update()
 if normals is not None:
  assert len(me.vertices)==len(vertices) and len(me.polygons)*3==len(vertices)
  me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
  me.normals_split_custom_set_from_vertices(normals.tolist())
 if uv is not None:
  layer=me.uv_layers.new(name='SourceLightUV')
  # Loops are in same native vertices order; fail if Blender reordered any.
  lp=np.empty(len(me.loops),dtype=np.int32);me.loops.foreach_get('vertex_index',lp)
  assert np.array_equal(lp,np.arange(len(vertices),dtype=np.int32))
  layer.data.foreach_set('uv',uv[lp].reshape(-1));me.uv_layers.active=layer
 ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob);return ob
target=mesh_obj('V76 exact Palace source masonry',p,n,uv)
occfile=d/'occluders.pos';assert sha(occfile)==src['occluders']['sha256']
occ=mesh_obj('V76 opaque nearby native blockers',np.fromfile(occfile,dtype='<f4').reshape(-1,3))
# Neutral Lambertian target and approximate gray architectural occluders.
white=bpy.data.materials.new('Unit diffuse receiver');white.use_nodes=True;nt=white.node_tree;nt.nodes.clear();out=nt.nodes.new('ShaderNodeOutputMaterial');bs=nt.nodes.new('ShaderNodeBsdfDiffuse');bs.inputs['Color'].default_value=(1,1,1,1);bs.inputs['Roughness'].default_value=0;nt.links.new(bs.outputs[0],out.inputs['Surface']);target.data.materials.append(white)
gray=bpy.data.materials.new('Neutral bounded building blockers');gray.use_nodes=True;ntg=gray.node_tree;ntg.nodes.clear();o=ntg.nodes.new('ShaderNodeOutputMaterial');b=ntg.nodes.new('ShaderNodeBsdfDiffuse');b.inputs['Color'].default_value=(.33,.31,.27,1);ntg.links.new(b.outputs[0],o.inputs['Surface']);occ.data.materials.append(gray)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=samples;scene.cycles.use_denoising=False;scene.cycles.max_bounces=4;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=0;scene.cycles.transmission_bounces=0
scene.render.threads_mode='FIXED';scene.render.threads=3
scene.world=bpy.data.worlds.new('Unlit architectural wash bake');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(0,0,0,1);scene.world.node_tree.nodes.get('Background').inputs[1].default_value=0
# Source N13/14 observed broad amber wash beginning above lower frieze; exact
# luminaire count, wattage and positions not surveyed. The following rig is a
# physically simulated look-development hypothesis, not a reconstruction of hardware.
L=src['frame']['L'];rig=[]
# The source photo N13/N14 shows warm continuous projecting cornice
# washes, not saturated orange neon painted on the stone. Native
# projected cornices extend .53m outward at all six band heights.
# Fixture mounting/optics/watts are inferred physical look-dev.
def area(name,x,y,z,tx,ty,tz,power,angle,width,depth,col):
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.color=col
 data.shape='RECTANGLE';data.size=width;data.size_y=depth;data.spread=math.radians(angle)
 ob=bpy.data.objects.new(name,data);scene.collection.objects.link(ob);ob.location=(x,y,z);ob.rotation_euler=(Vector((tx,ty,tz))-ob.location).to_track_quat('-Z','Y').to_euler()
 rig.append({'name':name,'pos':[x,y,z],'aim':[tx,ty,tz],'radiantW':power,'spreadDeg':angle,'widthM':width,'depthM':depth,'color':col,'kind':'area'})
bands=[6.10,10.35,14.60,18.85,23.10,28.28]
count=17;step=L/count;width=step-.055
for j,h in enumerate(bands):
 for i in range(count):
  x=(i+.5)*step
  # Continuous upward broad lobe and shorter fill around the physical
  # moulding, with subdued downward return on its actual geometry.
  vertical=2.60 if j<5 else 1.55
  area('Palace band %d long wash %02d'%(j,i),x,-.73,h+.11,x,.015,h+vertical,.82 if j<5 else .51,44.,width,.095,(1.,.76,.57))
  area('Palace band %d lower fill %02d'%(j,i),x,-.68,h+.075,x,.015,h+.85,.21,76.,width,.10,(1.,.76,.57))
  area('Palace band %d cornice return %02d'%(j,i),x,-.70,h+.04,x,.02,h-.45,.045,70.,width,.076,(1.,.76,.57))
# No global point lights or source camera assumptions. Render into independent UV2.
W=unwrap['atlasWidth'];H=unwrap['atlasHeight'];image=bpy.data.images.new('Palace cornice irradiance',width=W,height=H,alpha=True,float_buffer=True);image.colorspace_settings.name='Non-Color'
tex=white.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image;white.node_tree.nodes.active=tex
bpy.ops.object.select_all(action='DESELECT');target.select_set(True);bpy.context.view_layer.objects.active=target
scene.render.bake.use_pass_direct=True;scene.render.bake.use_pass_indirect=True;scene.render.bake.use_pass_color=False;scene.render.bake.use_clear=True;scene.render.bake.margin=2;scene.render.bake.margin_type='EXTEND'
t=time.monotonic();bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=2,use_clear=True)
buf=np.empty(W*H*4,dtype=np.float32);image.pixels.foreach_get(buf);a=buf.reshape(H,W,4)
# Blender image pixels are bottom-left row order, exact UV matches.
np.save(d/'irradiance-linear.npy',a)
valid=(a[:,:,3]>.5);vals=a[:,:,:3][valid]
assert np.isfinite(a).all() and len(vals)>0
report={'rigVersion':rig_version,'areaEnergyRelativeToV4':None,'samples':samples,'seconds':time.monotonic()-t,'width':W,'height':H,'receiverTris':len(target.data.polygons),'occluderTris':len(occ.data.polygons),'lights':rig,'definedTexels':int(valid.sum()),'rgbMin':float(vals.min()),'rgbMax':float(vals.max()),'rgbMedian':np.median(vals,axis=0).tolist(),'rgbP95':np.percentile(vals,95,axis=0).tolist(),'sourceUVSHA256':sha(uvfile),'rawSHA256':sha(d/'irradiance-linear.npy'),'limits':'Actual CPU Cycles white diffuse direct+indirect, exact source geometry, assumed warm fixtures and neutral blockers; not measured photometry. No scene environment, sky or existing wash baked. Actual visual selection pending.'}
(d/'bake-report.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:v for k,v in report.items() if k!='lights'},indent=2),flush=True)
