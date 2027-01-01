"""Headless Blender 4.3.2 metric curtain-wall bay, Cycles baked UV1 AO.
Source-backed construction features, inferred profile dimensions. No source pixels."""
import bpy,math,json,sys,hashlib
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];source=Path(args[0]);out=Path(args[1]).resolve();samples=int(args[2]) if len(args)>2 else 32;out.mkdir(parents=True,exist_ok=True)
S=json.loads(source.read_text());assert S['edge']==36 and S['priorFloorIndex']==23 and S['selection']['supportFraction']==1 and S['secondTier']['supportFraction']==1
L=S['edgeLengthM'];F=S['tierHeightM'];H=S['twoTierHeightM'];N=S['priorPaneCountPerTier'];P=L/N
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for d in list(bpy.data.materials):bpy.data.materials.remove(d)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
materials={}
def mat(name,color,metal,rough,coat=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1);p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough;p.inputs['IOR'].default_value=1.5;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.18;materials[name]=m;return m
steel=mat('Mirae stainless outrigger brushed',(.40,.44,.47),1,.29)
glass=mat('Mirae clear-tone dark backed green-blue glazing',(.035,.058,.068),.03,.19,.28)
frit=mat('Mirae glass-faced opaque frit spandrel inferred',(.045,.07,.08),.02,.29,.18)
gasket=mat('Mirae recessed black EPDM gasket and transom',(.012,.017,.021),0,.78)
back=mat('Mirae sealed non-visible backing',(.015,.02,.025),0,.9)
def tex(m,file,socket,space):
 nt=m.node_tree;n=nt.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(str(out/file),check_existing=True);n.image.colorspace_settings.name=space;n.extension='REPEAT';n.interpolation='Linear';uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UV0_metric';nt.links.new(uv.outputs['UV'],n.inputs['Vector']);nt.links.new(n.outputs['Color'],nt.nodes.get('Principled BSDF').inputs[socket]);return n
tex(steel,'steel-base-srgb.png','Base Color','sRGB');tex(steel,'steel-roughness-linear.png','Roughness','Non-Color');tex(frit,'frit-glass-base-srgb.png','Base Color','sRGB');tex(frit,'frit-glass-roughness-linear.png','Roughness','Non-Color')
objects=[];counts={}
def box(name,x0,x1,y0,y1,z0,z1,m,bevel=.004):
 assert min(x1-x0,y1-y0,z1-z0)>.0005
 bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));o=bpy.context.object;o.name=name;o.dimensions=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel>0:
  mod=o.modifiers.new('Metric edge radius (inferred)','BEVEL');mod.width=min(bevel,.25*min(x1-x0,y1-y0,z1-z0));mod.segments=2;mod.affect='EDGES';bpy.ops.object.modifier_apply(modifier=mod.name)
  mod=o.modifiers.new('Area-weighted normals','WEIGHTED_NORMAL');mod.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=mod.name)
 for p in o.data.polygons:p.use_smooth=False
 objects.append(o);kind=name.split('_')[0];counts[kind]=counts.get(kind,0)+1;return o
# Native prior envelope, exterior along Blender -Y. Glass plane at +.12 m
# recess, no new interior. Two floors, three interpreted panes each.
# Glazed opaque spandrel rather than flat matte strips, matching designer
# glass curtainwall and green-blue continuous observed tower.
for row in range(2):
 b=row*F;t=b+F;lower=b+.19*F;upper=b+.73*F
 for pane in range(N):
  x0=pane*P;x1=(pane+1)*P
  # Narrow horizontal seam split of glazing; broad spandrels glass-faced.
  for label,z0,z1,m in [('lower-spandrel',b+.008,lower-.009,frit),('vision-glass',lower+.009,upper-.009,glass),('upper-spandrel',upper+.009,t-.008,frit)]:
   box('pane_'+label,x0+.055,x1-.055,.120,.135,z0,z1,m,.002)
  for z in [lower,upper]:
   box('transom_recessed',x0+.025,x1-.025,.101,.132,z-.009,z+.009,gasket,.002)
  for z in [b+.008,t-.008]:
   box('seam_floor',x0+.025,x1-.025,.099,.135,max(b,z-.008),min(t,z+.008),gasket,.001)
 # back behind glass opaque: conservative closed backing no interior
 box('backing_closed',0,L,.165,.19,b,t,back,.002)
# Vertical glass joint/frame with separate projecting stainless outrigger.
# The exact feature and standoff bracket geometry are explicitly visible in
# architect detail 020B/021; metric profiles remain conservative estimates.
for k in range(N+1):
 x=k*P;lo=max(0,x-.0275);hi=min(L,x+.0275)
 box('gasket_vertical_joint',max(0,x-.045),min(L,x+.045),.112,.153,0,H,gasket,.003)
 box('steel_vertical_outrigger',lo,hi,-.015,.040,.006,H-.006,steel,.006)
 # Brackets repeat at fixed 0.80 m inferred pitch, joining fin to gasket.
 z=.40
 while z<H-.10:
  box('steel_standoff_bracket',max(0,x-.018),min(L,x+.018),.038,.115,z-.016,z+.016,steel,.002)
  z+=.80
# Combine into one master mesh with separate materials, apply transforms and
# metric UV0 (front x/z, side y/z, horizontal x/y), then nonoverlap UV1.
bpy.ops.object.select_all(action='DESELECT')
for ob in objects:ob.select_set(True)
bpy.context.view_layer.objects.active=objects[0];bpy.ops.object.join();o=bpy.context.object;o.name='Mirae actual envelope edge36 two-tier production pilot';bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);me=o.data
for uv in list(me.uv_layers):me.uv_layers.remove(uv)
uv0=me.uv_layers.new(name='UV0_metric')
for poly in me.polygons:
 n=poly.normal;axis=max(range(3),key=lambda q:abs(n[q]))
 for k in poly.loop_indices:
  v=me.vertices[me.loops[k].vertex_index].co
  uv0.data[k].uv=(v.x,v.z) if axis==1 else (v.y,v.z) if axis==0 else (v.x,v.y)
uv1=me.uv_layers.new(name='UV1_AO');me.uv_layers.active_index=1;uv1.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.015,area_weight=.1);bpy.ops.uv.pack_islands(rotate=True,margin=.012);bpy.ops.object.mode_set(mode='OBJECT')
# Actual Cycles AO bake (no albedo or light colors mixed). Same UV1 image
# active in all material slots. AO is non-color and glTF texCoord1.
img=bpy.data.images.new('Mirae bay baked contact AO UV1',width=1024,height=1024,alpha=False,float_buffer=False);img.colorspace_settings.name='Non-Color'
for m in materials.values():
 nt=m.node_tree;n=nt.nodes.new('ShaderNodeTexImage');n.name='Baked AO UV1';n.image=img;n.interpolation='Linear';nt.nodes.active=n;n.select=True
 uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map='UV1_AO';nt.links.new(uv.outputs['UV'],n.inputs['Vector'])
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=samples;scene.render.threads_mode='FIXED';scene.render.threads=2;scene.render.bake.margin=8;scene.render.bake.use_clear=True
bpy.ops.object.bake(type='AO',margin=8,use_clear=True)
img.filepath_raw=str(out/'mirae-contact-ao-linear.png');img.file_format='PNG';img.save()
# Native glTF exporter recognizes this exact optional material output node.
g=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');g.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
for m in materials.values():
 nt=m.node_tree;gr=nt.nodes.new('ShaderNodeGroup');gr.node_tree=g;nt.links.new(nt.nodes['Baked AO UV1'].outputs['Color'],gr.inputs['Occlusion'])
# Keep UV0 active for ordinary material export. Explicit UV maps retained.
me.uv_layers.active_index=0;uv0=me.uv_layers['UV0_metric'];uv1=me.uv_layers['UV1_AO'];uv0.active_render=True
me.calc_loop_triangles()
coords=[tuple(v.co) for v in me.vertices];minimum=[min(v[i] for v in coords) for i in range(3)];maximum=[max(v[i] for v in coords) for i in range(3)]
assert abs(minimum[0])<1e-5 and abs(maximum[0]-L)<1e-5 and abs(minimum[2])<1e-5 and abs(maximum[2]-H)<1e-5 and minimum[1]>=-.01501 and maximum[1]<=.19001
# Save UV triangles privately (reacquire layer pointers after edit mode); final audit reads actual exported GLB accessors.
tris=[{'uv1':[list(uv1.data[k].uv) for k in t.loops],'uv0':[list(uv0.data[k].uv) for k in t.loops], 'area':t.area} for t in me.loop_triangles]
(out/'uv-triangles-private.json').write_text(json.dumps(tris,separators=(',',':')))
# Blender file authored source and packed images; no raw source photo.
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(out/'mirae-edge36-two-tier.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'mirae-edge36-two-tier.glb'),export_format='GLB',export_apply=True,export_yup=True,export_texcoords=True,export_normals=True,export_tangents=True,export_materials='EXPORT',use_selection=True)
report={'blenderVersion':bpy.app.version_string,'sourceReportSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'coordinateConvention':'Blender x along exact edge, z up, -y outward; glTF x along edge, y up, +z outward','sourceEdge':36,'physicalTierIndices':[23,24],'baseEnvelopeM':[L,H],'localBoundsMinXYZ':minimum,'localBoundsMaxXYZ':maximum,'geometricParts':counts,'meshVertices':len(me.vertices),'triangles':len(me.loop_triangles),'UVLayers':[u.name for u in me.uv_layers],'aoBake':{'engine':'Cycles CPU','resolution':[1024,1024],'samples':samples,'paddingPx':8,'textureColorSpace':img.colorspace_settings.name},'sourceFeatureEvidence':'Senior designer Zerafa page and actual photos 019,020B,021 identify stainless projecting fins, brackets, thin transoms and frit detail. Existing exact ring preserved except 0.015m bounded modeled external trim. Glass-covered spandrel, profile dimensions and frit assignment explicitly inferred; no interior or raw source image.'}
(out/'blender-build-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
