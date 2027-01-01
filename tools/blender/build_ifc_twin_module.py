"""CPU authored source-informed IFC panel look-development. No runtime source imagery.
Standalone 4x2 bays per tower, no scene mutation/placement claim. Blender 4.3.2."""
import bpy,math,json,sys,hashlib
from pathlib import Path
from mathutils import Vector
p=Path(sys.argv[sys.argv.index('--')+1]);out=Path(sys.argv[sys.argv.index('--')+2]).resolve();out.mkdir(parents=True,exist_ok=True);S=json.loads(p.read_text());spec=S['modulePrototype'];W=spec['nominalPanelWidthM'];Hfrac=spec['nominalSpandrelHeightFraction'];mwidth=spec['nominalMullionProfileWidthM'];assert 0.28<Hfrac<.33
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for d in list(bpy.data.materials):bpy.data.materials.remove(d)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
# No image nodes; truly physical glass-faced opaque backing, steel mullions
# and reflected environment, with restrained clearcoat. Colors are provisional
# authoring for actual later runtime lighting calibration, not measured albedo.
def mat(name,c,metal,rough,coat=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*c,1);pr=m.node_tree.nodes.get('Principled BSDF');pr.inputs['Base Color'].default_value=(*c,1);pr.inputs['Metallic'].default_value=metal;pr.inputs['Roughness'].default_value=rough;pr.inputs['IOR'].default_value=1.5;pr.inputs['Coat Weight'].default_value=coat;pr.inputs['Coat Roughness'].default_value=.18;return m
steel=mat('IFC slim stainless vertical pressure cap',(.42,.46,.49),1,.26)
glass=mat('IFC low-E dark-backed blue grey vision glass',(.041,.067,.088),.02,.16,.35)
spandrel=mat('IFC pale opaque glass-faced horizontal floor spandrel',(.21,.25,.28),.08,.24,.25)
gasket=mat('IFC slender dark gasket and horizontal seal',(.015,.021,.027),0,.72)
back=mat('IFC unseen opaque non-interior backing',(.015,.02,.025),0,.85)
def box(name,x0,x1,y0,y1,z0,z1,m,bevel=.004):
 assert min(x1-x0,y1-y0,z1-z0)>.001
 bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.name=name;o.dimensions=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('Conservative inferred metal edge relief','BEVEL');mod.width=min(bevel,.25*min(x1-x0,y1-y0,z1-z0));mod.segments=2;bpy.ops.object.modifier_apply(modifier=mod.name)
  mod=o.modifiers.new('Area-weighted normals','WEIGHTED_NORMAL');mod.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
meshes=[];report={'sourceReportSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'status':'isolated CPU authored prototype only, not selected or spatially attached','moduleWidthPerBayM':W,'spandrelFraction':Hfrac,'profileWidthM':mwidth,'blenderVersion':bpy.app.version_string,'towers':[]}
for t in S['towers']:
 F=t['nominalMeanFloorM'];L=4*W;H=2*F;parts=[];count={}
 def add(*a,**kw):
  ob=box(*a,**kw);parts.append(ob);k=a[0].split('_')[0];count[k]=count.get(k,0)+1
 # 30% physical horizontal glazed spandrel per floor, not random pattern
 # or shiny painted stripe. Actual external band location remains inferred.
 for row in range(2):
  b=row*F;z1=b+Hfrac*F
  for pane in range(4):
   x0=pane*W;x1=(pane+1)*W
   add('glass_vision',x0+.055,x1-.055,.035,.055,z1+.012,b+F-.014,glass,.002)
   add('spandrel_opaque_glazed',x0+.055,x1-.055,.035,.055,b+.012,z1-.012,spandrel,.002)
   for z in [b+.008,z1,b+F-.008]:add('seal_horizontal',x0+.035,x1-.035,.027,.059,max(b,z-.008),min(b+F,z+.008),gasket,.001)
  add('back_skin',0,L,.09,.13,b,b+F,back,.002)
 for i in range(5):
  x=i*W;add('gasket_vertical',max(0,x-.055),min(L,x+.055),.02,.065,0,H,gasket,.002)
  add('steel_pressure_cap',max(0,x-mwidth/2),min(L,x+mwidth/2),-.010,.028,.002,H-.002,steel,.004)
 bpy.ops.object.select_all(action='DESELECT')
 for ob in parts:ob.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name='IFC '+t['name']+' isolated four-bay two-floor module';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);me=o.data;me.calc_loop_triangles();co=[v.co for v in me.vertices];mn=[min(v[i] for v in co) for i in range(3)];mx=[max(v[i] for v in co) for i in range(3)];assert abs(mn[0])<1e-6 and abs(mx[0]-L)<1e-5 and abs(mx[2]-H)<1e-5 and mn[1]>=-.01001 and mx[1]<=.13001
 for uv in list(me.uv_layers):me.uv_layers.remove(uv)
 uv=me.uv_layers.new(name='UV0_metric')
 for poly in me.polygons:
  axis=max(range(3),key=lambda q:abs(poly.normal[q]))
  for k in poly.loop_indices:
   v=me.vertices[me.loops[k].vertex_index].co;uv.data[k].uv=(v.x,v.z) if axis==1 else (v.y,v.z) if axis==0 else (v.x,v.y)
 bpy.ops.export_scene.gltf(filepath=str(out/('ifc-'+t['id']+'-module.glb')),export_format='GLB',export_apply=True,export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',use_selection=True)
 report['towers'].append({'id':t['id'],'floorHeightM':F,'widthHeightM':[L,H],'boundsMin':mn,'boundsMax':mx,'vertices':len(me.vertices),'triangles':len(me.loop_triangles),'parts':count,'materialSlots':len(me.materials)})
 meshes.append(o);o.location.x=len(meshes)*10.2
# Actual simple CPU Cycles look-development, not WebGL and not a city render.
# Camera and light are deliberately controlled; accurate world IBL and
# calibrated roof/crown geometry remain separate gates.
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=16;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=2;scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('Controlled sky test') if not scene.world else scene.world;scene.world.use_nodes=True;scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.36,.52,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.6
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
def area(name,loc,at,power,size,size_y=None,color=(1,1,1)):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='RECTANGLE';d.size=size;d.size_y=size_y or size;d.color=color;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler();return o
area('large diffuse sky reflection',(14,-7,15),(15,0,4),3300,22,10,(.76,.86,1));area('warm ground sun bounce',(8,-7,2),(15,0,4),900,8,7,(1,.85,.67));area('vertical bright sky strip',(28,-4,8),(20,0,4),1400,4,13,(.8,.91,1))
d=bpy.data.cameras.new('comparison camera');cam=bpy.data.objects.new('comparison camera',d);scene.collection.objects.link(cam);scene.camera=cam;d.type='ORTHO';d.ortho_scale=25;cam.location=(24,-30,10);cam.rotation_euler=(Vector((19.5,0,4.7))-cam.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'ifc-twin-module-source.blend'))
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'ifc-twin-controlled-cycles-private.png');bpy.ops.render.render(write_still=True)
report['render']='Actual scoped CPU Cycles controlled material preview at 720x480 16 spp, no actual scene or browser';(out/'ifc-module-build-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
