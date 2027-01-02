"""Prepare native V89/PCF1 local Cycles scene without rendering by default.
Run Blender --background --factory-startup --threads 2 --python this.py -- EXPORT
Optional explicit --render executes bounded smoke only. No site photo materials.
"""
import bpy,sys,math,json,hashlib,time,argparse
import numpy as np
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
ap=argparse.ArgumentParser();ap.add_argument('export',type=Path);ap.add_argument('--render',action='store_true');ap.add_argument('--samples',type=int,default=12);ap.add_argument('--width',type=int,default=320);ap.add_argument('--threads',type=int,default=2);ap.add_argument('--fixture-scale',type=float,default=18*.74);ap.add_argument('--world-strength',type=float,default=1.0);ap.add_argument('--output',type=Path);args=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);d=args.export;out=args.output or d;out.mkdir(parents=True,exist_ok=True);start=time.monotonic()
assert 1<=args.threads<=3 and 1<=args.samples<=32 and args.width in [320,640] and 0<=args.fixture_scale<=20 and 0<=args.world_strength<=2
src=json.loads((d/'scene.json').read_text());assert src['camera']['eyeHeight']==1.65 and src['camera']['bearing']==195 and len(src['meshes'])>50
def checked(q):
 f=d/q['file'];assert f.exists() and f.stat().st_size==q['bytes'] and hashlib.sha256(f.read_bytes()).hexdigest()==q['sha256'];return f
def array(q,n,c):
 a=np.fromfile(checked(q),'<f4').reshape(n,c);assert np.isfinite(a).all();return a
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
img_cache={};conversion=[];missing=[]
def image(q,cs=None):
 if not q or 'file' not in q:return None
 f=checked(q);space=cs or ('sRGB' if q.get('colorSpace')=='srgb' else 'Non-Color');k=(q['sha256'],space)
 if k not in img_cache:
  t=bpy.data.images.load(str(f),check_existing=False);t.colorspace_settings.name=space;img_cache[k]=t
 return img_cache[k]
mask=array(src['pcf1']['mask'],4096,1).ravel()
rgba=np.column_stack([mask,mask,mask,np.ones_like(mask)]).astype(np.float32)
mask_img=bpy.data.images.new('PCF exact 1-D source mask',width=4096,height=1,alpha=True,float_buffer=True);mask_img.colorspace_settings.name='Non-Color';mask_img.pixels.foreach_set(rgba.ravel());mask_img.pack()
def mathnode(nt,op,a,b=None):
 n=nt.nodes.new('ShaderNodeMath');n.operation=op
 for k,x in enumerate([a,b]):
  if x is None:continue
  if isinstance(x,(int,float)):n.inputs[k].default_value=float(x)
  else:nt.links.new(x,n.inputs[k])
 return n.outputs[0]
def rgb(nt,x):
 n=nt.nodes.new('ShaderNodeRGB');n.outputs[0].default_value=tuple(x)+(1.,);return n.outputs[0]
def scalar(nt,x):
 n=nt.nodes.new('ShaderNodeValue');n.outputs[0].default_value=x;return n.outputs[0]
def mix(nt,f,a,b,operation='MIX'):
 n=nt.nodes.new('ShaderNodeMixRGB');n.blend_type=operation
 if isinstance(f,(float,int)):n.inputs[0].default_value=f
 else:nt.links.new(f,n.inputs[0])
 nt.links.new(a,n.inputs[1]);nt.links.new(b,n.inputs[2]);return n.outputs[0]
def tex(nt,q,uv=None):
 if not q:return None
 im=image(q)
 if not im:
  missing.append(q.get('missing'));return None
 uv=uv or ('uv' if q.get('channel',0)==0 else 'uv'+str(q['channel']))
 u=nt.nodes.new('ShaderNodeUVMap');u.uv_map=uv;vec=u.outputs[0];matrix=q.get('matrix',[1,0,0,0,1,0,0,0,1])
 if matrix!=[1,0,0,0,1,0,0,0,1]:
  sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(vec,sp.inputs[0]);x,y=sp.outputs[:2]
  result=[]
  for a,b,c in [(matrix[0],matrix[3],matrix[6]),(matrix[1],matrix[4],matrix[7])]:
   result.append(mathnode(nt,'ADD',mathnode(nt,'ADD',mathnode(nt,'MULTIPLY',x,a),mathnode(nt,'MULTIPLY',y,b)),c))
  n=nt.nodes.new('ShaderNodeCombineXYZ');nt.links.new(result[0],n.inputs[0]);nt.links.new(result[1],n.inputs[1]);vec=n.outputs[0]
 n=nt.nodes.new('ShaderNodeTexImage');n.image=im;n.extension='REPEAT' if q.get('wrap',[1000,1000])==[1000,1000] else 'EXTEND';nt.links.new(vec,n.inputs['Vector']);return n
def green(nt,texnode):
 n=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(texnode.outputs['Color'],n.inputs[0]);return n.outputs['Green']
def normal(nt,t,uv,strength):
 n=nt.nodes.new('ShaderNodeNormalMap');n.uv_map=uv;n.inputs['Strength'].default_value=strength;nt.links.new(t.outputs['Color'],n.inputs['Color']);return n.outputs['Normal']
def pcfmask(nt):
 u=nt.nodes.new('ShaderNodeUVMap');u.uv_map='fasciaMask';sp=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(u.outputs[0],sp.inputs[0]);x=mathnode(nt,'DIVIDE',sp.outputs['X'],src['pcf1']['mask']['scale']);vec=nt.nodes.new('ShaderNodeCombineXYZ');nt.links.new(x,vec.inputs[0]);vec.inputs[1].default_value=.5;t=nt.nodes.new('ShaderNodeTexImage');t.image=mask_img;t.extension='EXTEND';nt.links.new(vec.outputs[0],t.inputs[0]);return mathnode(nt,'MULTIPLY',t.outputs['Color'],sp.outputs['Y'])
def wet_surface(nt,col,rough):
 # Same source metric UV and approximate world procedural wetness bandwidth.
 # Not the runtime planar reflector: real Cycles reflected radiance only.
 uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='uv'
 v=nt.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs['Scale'].default_value=2.8;nt.links.new(uv.outputs[0],v.inputs[0])
 noise=nt.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=.85;noise.inputs['Detail'].default_value=3;noise.inputs['Roughness'].default_value=.7;nt.links.new(v.outputs[0],noise.inputs['Vector'])
 r=nt.nodes.new('ShaderNodeMapRange');r.clamp=True;r.interpolation_type='SMOOTHSTEP';r.inputs['From Min'].default_value=.35;r.inputs['From Max'].default_value=.76;r.inputs['To Min'].default_value=0;r.inputs['To Max'].default_value=.88;nt.links.new(noise.outputs['Fac'],r.inputs[0]);wet=r.outputs[0]
 c=mix(nt,wet,col,mix(nt,1,col,rgb(nt,[.81,.81,.81]),'MULTIPLY'))
 f=mathnode(nt,'MULTIPLY',mathnode(nt,'MAXIMUM',rough,.38),mathnode(nt,'SUBTRACT',1,wet));return c,mathnode(nt,'ADD',f,mathnode(nt,'MULTIPLY',wet,.19))
def material(m):
 mat=bpy.data.materials.new(f"M{m['id']:03d} {m['label'] or m['type']}");mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');b.inputs['Metallic'].default_value=m['metalness'];b.inputs['IOR'].default_value=m['ior'];b.inputs['Coat Weight'].default_value=m['clearcoat'];b.inputs['Coat Roughness'].default_value=m['clearcoatRoughness'];b.inputs['Transmission Weight'].default_value=m['transmission']
 maps=m['maps'];tx=tex(nt,maps['map']);c=rgb(nt,m['color']);col=mix(nt,1,c,tx.outputs['Color'],'MULTIPLY') if tx else c
 rr=tex(nt,maps['roughnessMap']);rough=mathnode(nt,'MULTIPLY',green(nt,rr),m['roughness']) if rr else scalar(nt,m['roughness'])
 nn=tex(nt,maps['normalMap']);norm=normal(nt,nn,'uv' if maps['normalMap']['channel']==0 else 'uv'+str(maps['normalMap']['channel']),m['normalScale'][0]) if nn else None
 if 'pcf1-fascia' in m['key']:
  mask=pcfmask(nt);trim=mix(nt,1,col,rgb(nt,src['pcf1']['tint']),'MULTIPLY');ct=tex(nt,src['pcf1']['ceramic']['color'],'fasciaMetric');col=mix(nt,mask,trim,ct.outputs['Color']);rt=tex(nt,src['pcf1']['ceramic']['roughness'],'fasciaMetric');rough=mix(nt,mask,rough,green(nt,rt));ntx=tex(nt,src['pcf1']['ceramic']['normal'],'fasciaMetric');new=normal(nt,ntx,'fasciaMetric',1.);norm=mix(nt,mask,norm,new) if norm else new
  conversion.append({'material':m['id'],'kind':'pcf1 exact source strip classification and texture phase; tangent normal blend approximate'})
 if 'nanjing-source-guided-stone' in m['key']:
  col,rough=wet_surface(nt,col,rough);conversion.append({'material':m['id'],'kind':'source wetness range and repeating metric map; physically traced reflections, approximate noise, omits actual V56 shader joints/strips'})
 nt.links.new(col,b.inputs['Base Color']);nt.links.new(rough,b.inputs['Roughness'])
 if norm:nt.links.new(norm,b.inputs['Normal'])
 if m['emissiveIntensity'] and max(m['emissive'])>0:b.inputs['Emission Color'].default_value=tuple(m['emissive'])+(1,);b.inputs['Emission Strength'].default_value=m['emissiveIntensity']
 if m['type']=='MeshBasicMaterial':
  b.inputs['Emission Strength'].default_value=1;nt.links.new(col,b.inputs['Emission Color'])
 # Native layered window is approximate alpha+reflection, not new surveyed glass.
 surface=b.outputs[0]
 if m['transparent'] or m['alphaTest']>0:
  alpha=scalar(nt,m['opacity'])
  if tx:
   alpha=mathnode(nt,'MULTIPLY',tx.outputs['Alpha'],m['opacity'])
  if m['alphaTest']>0:alpha=mathnode(nt,'GREATER_THAN',alpha,m['alphaTest'])
  tr=nt.nodes.new('ShaderNodeBsdfTransparent');mixsh=nt.nodes.new('ShaderNodeMixShader');nt.links.new(alpha,mixsh.inputs[0]);nt.links.new(tr.outputs[0],mixsh.inputs[1]);nt.links.new(surface,mixsh.inputs[2]);surface=mixsh.outputs[0]
  conversion.append({'material':m['id'],'kind':'source opacity/alpha approximated by physical transparent+surface mix; no extra interior geometry'})
 nt.links.new(surface,o.inputs['Surface']);mat['source_id']=m['id'];mat['source_key']=m['key'];mat['source_lightmap_not_reapplied']=maps['lightMap'] is not None
 return mat
mats=[material(m) for m in src['materials']]
geometry_audit=[];roles={}
for q in src['meshes']:
 n=q['triangles']*3;p=array(q['positions'],n,3);norms=array(q['normals'],n,3);me=bpy.data.meshes.new(f"SRC{q['id']:03d} {q['name']}")
 me.vertices.add(n);me.vertices.foreach_set('co',p.ravel());me.loops.add(n);me.loops.foreach_set('vertex_index',np.arange(n,dtype=np.int32));me.polygons.add(n//3);me.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype=np.int32));me.polygons.foreach_set('loop_total',np.full(n//3,3,dtype=np.int32));me.update(calc_edges=True)
 v=np.empty(n*3,np.float32);me.vertices.foreach_get('co',v);assert np.array_equal(v,p.ravel()),'Blender position changed'
 loops=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',loops);assert np.array_equal(loops,np.arange(n,dtype=np.int32))
 if np.max(np.abs(norms))>0:
  me.polygons.foreach_set('use_smooth',np.ones(n//3,dtype=bool));me.normals_split_custom_set_from_vertices(norms.tolist())
 for k,f in q['uvs'].items():
  uv=array(f,n,2);layer=me.uv_layers.new(name=k);layer.data.foreach_set('uv',uv.ravel());uv2=np.empty(n*2,np.float32);layer.data.foreach_get('uv',uv2);assert np.array_equal(uv2,uv.ravel())
 ob=bpy.data.objects.new(me.name,me);scene.collection.objects.link(ob);me.materials.append(mats[q['material']]);ob['source_mesh_id']=q['id'];ob['source_tag']=q['tag']
 geometry_audit.append({'sourceMesh':q['id'],'triangles':len(me.polygons),'vertices':len(me.vertices),'uvLayers':list(q['uvs']),'positionExact':True,'loopExact':True})
 if q['role']:roles[q['role']]=q['triangles'];assert q['triangles']==q['sourceTriangles']
 assert len(me.polygons)==q['triangles']
# Right-handed source camera transform: source Three (x,y,z)-> Blender(x,-z,y).
c=src['camera'];a,e=np.deg2rad([c['bearing'],c['elevation']]);forward=Vector((-math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
data=bpy.data.cameras.new('Exact V89 Mid195');camera=bpy.data.objects.new(data.name,data);scene.collection.objects.link(camera);camera.location=c['position'];camera.rotation_euler=forward.to_track_quat('-Z','Y').to_euler();data.sensor_fit='VERTICAL';data.sensor_height=24;data.lens=24/(2*math.tan(math.radians(c['verticalFOV']/2)));data.clip_start=.05;data.clip_end=400;scene.camera=camera
scene.render.resolution_x=args.width;scene.render.resolution_y=c['size'][1]*args.width//c['size'][0];scene.render.resolution_percentage=100;scene.render.pixel_aspect_x=scene.render.pixel_aspect_y=1
bpy.context.view_layer.update();cen=world_to_camera_view(scene,camera,camera.location+forward*10);assert abs(cen.x-.5)<1e-6 and abs(cen.y-.5)<1e-6
up=camera.rotation_euler.to_matrix()@Vector((0,1,0));top=world_to_camera_view(scene,camera,camera.location+forward*10+up*(10*math.tan(math.radians(c['verticalFOV']/2))));assert abs(top.y-1)<1e-6
# Physically trace source V85 fixture hypothesis. Unmeasured radiometry, no bake
# added again. Strength explicitly incorporates former 18 gain * dusk .74;
# existing raster shader used residual legacy wash, not reproduced.
frame=src['frame'];A,U,N,org=[np.array(frame[k]) for k in ['A','U','N','origin']]
def local(x,y,z):
 p=A+x*U-y*N-org;p[1]=z+frame['grade'];return Vector((p[0],-p[2],p[1]))
lightAudit=[]
def area(name,x,y,z,tx,ty,tz,power,angle,width,depth,col):
 l=bpy.data.lights.new(name,'AREA');l.energy=power*args.fixture_scale;l.color=col;l.shape='RECTANGLE';l.size=width;l.size_y=depth;l.spread=math.radians(angle);ob=bpy.data.objects.new(name,l);scene.collection.objects.link(ob);ob.location=local(x,y,z);aim=local(tx,ty,tz);ob.rotation_euler=(aim-ob.location).to_track_quat('-Z','Y').to_euler();lightAudit.append({'name':name,'pos':list(ob.location),'aim':list(aim),'fixtureHypothesisW':power,'renderRelativeW':l.energy,'widthM':width,'depthM':depth,'spreadDeg':angle})
bands=[6.10,10.35,14.60,18.85,23.10,28.28];step=frame['L']/17;width=step-.055
for j,h in enumerate(bands):
 for i in range(17):
  x=(i+.5)*step;v=2.60 if j<5 else 1.55
  area(f'V85 band{j} wash{i}',x,-.73,h+.11,x,.015,h+v,.82 if j<5 else .51,44.,width,.095,(1.,.76,.57))
  area(f'V85 band{j} fill{i}',x,-.68,h+.075,x,.015,h+.85,.21,76.,width,.10,(1.,.76,.57))
  area(f'V85 band{j} return{i}',x,-.70,h+.04,x,.02,h-.45,.045,70.,width,.076,(1.,.76,.57))
# Actual native positions, direction, source cone and RGB; watt conversion from
# Three luminous intensity is not calibrated and deliberately conservative.
for i,q in enumerate(src['lights']):
 if q['type']!='SpotLight' or not q.get('aim'):continue
 l=bpy.data.lights.new(f'Native lightrow {i}','SPOT');l.color=q['color'];l.energy=q['intensity']*.012;l.spot_size=2*q['angle'];l.spot_blend=q['penumbra'];ob=bpy.data.objects.new(l.name,l);scene.collection.objects.link(ob);ob.location=q['pos'];ob.rotation_euler=(Vector(q['aim'])-ob.location).to_track_quat('-Z','Y').to_euler()
# Source relative HDR is not absolute sky photometry. In Blender transformed
# coordinates its equirect +X/-Y convention is an uncalibrated orientation.
scene.world=bpy.data.worlds.new('Native V30 relative dusk sky');scene.world.use_nodes=True;nt=scene.world.node_tree;env=nt.nodes.new('ShaderNodeTexEnvironment');env.image=image(src['hdr'],'Linear Rec.709');nt.links.new(env.outputs[0],nt.nodes['Background'].inputs[0]);nt.nodes['Background'].inputs['Strength'].default_value=args.world_strength
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=args.samples;scene.cycles.use_denoising=True;scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=4;scene.cycles.glossy_bounces=4;scene.cycles.transmission_bounces=4;scene.render.threads_mode='FIXED';scene.render.threads=args.threads;scene.view_settings.view_transform='AgX';scene.view_settings.look='None';scene.view_settings.exposure=0;scene.view_settings.gamma=1
# Preserve physical separation: no screenshot or photo overlay, no AO
# multiplication, no baked V85 lightmap or procedural web wash applied to GI.
scene['source_scope']=src['scope'];scene['fixture_scale']=args.fixture_scale;scene['world_relative_strength']=args.world_strength
for im in img_cache.values():
 if im.source=='FILE':im.pack()
blend=out/'Palace-Cycles-Lookdev-V1.blend';bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True)
report={'scope':src['scope'],'sourceGeometryTriangles':sum(q['triangles'] for q in src['meshes']),'sourceHeroTriangles':roles,'geometry':geometry_audit,'materialCount':len(mats),'packedImages':len(img_cache),'materialConversions':conversion,'missingMaps':missing,'camera':c,'cameraCenterCheck':list(cen),'cameraTopCheck':list(top),'lights':lightAudit,'sourceNativeStreetLights':len(src['lights']),'fixtureScale':args.fixture_scale,'relativeHDRStrength':args.world_strength,'assetSHA256':hashlib.sha256(blend.read_bytes()).hexdigest(),'assetBytes':blend.stat().st_size,'builtSeconds':time.monotonic()-start,'rendered':False,'limits':'Exact source native triangle subset; no outer city, actor, custom context additions or late source shaders. Physically traced diffuse/glossy/shadows/indirect, no raster AO or V85 irradiance double count. Source V85 retained in export only. Unknown fixture photometry, camera exposure, environment absolute normalization, HDR direction. Glazing alpha approximation.'}
if args.render:
 scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'PCF1-cycles-mid195.png');scene.view_layers[0].use_pass_z=True;scene.view_layers[0].use_pass_normal=True;scene.view_layers[0].use_pass_diffuse_color=True
 t=time.monotonic();bpy.ops.render.render(write_still=True);report['rendered']=True;report['renderSeconds']=time.monotonic()-t;report['renderSamples']=args.samples
(out/'cycles-build-report.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:v for k,v in report.items() if k not in ['geometry','lights','materialConversions']},indent=2),flush=True)
