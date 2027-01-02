"""Blender 4.3.2, metres. Palace east shop, N11 upper grille and smoked band."""
import bpy as B, math as M
from mathutils import Vector
from pathlib import Path
out=Path('private').resolve()
B.ops.wm.read_factory_settings(use_empty=True)
s=B.context.scene
s.render.engine='CYCLES'
s.cycles.samples=64
s.cycles.max_bounces=4
s.cycles.seed=26
s.render.bake.margin=5
s.render.bake.margin_type='EXTEND'
s.world=B.data.worlds.new('Twilight')
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.19,.24,.34,1)
def mat(name,c,r=.5,m=0,emit=0):
 a=B.data.materials.new(name);a.use_nodes=True
 n=a.node_tree.nodes['Principled BSDF']
 n.inputs['Base Color'].default_value=(*c,1)
 n.inputs['Metallic'].default_value=m;n.inputs['Roughness'].default_value=r
 if emit:
  n.inputs['Emission Color'].default_value=(*c,1);n.inputs['Emission Strength'].default_value=emit
 return a
stone=mat('Ashlar',(.68,.59,.47),.82)
brass=mat('Satin brass',(.66,.39,.14),.29,.81)
iron=mat('Bronzed steel',(.064,.042,.029),.35,.66)
felt=mat('Velour',(.046,.023,.016),.91)
oak=mat('Oak',(.19,.074,.026),.55)
bone=mat('Ivory',(.77,.68,.48),.42)
dial=mat('Dial',(.035,.055,.072),.24,.52)
light=mat('Luminous trim',(1,.63,.29),.32,0,3)
ruby=mat('Ruby',(.84,.012,.008),.35,0,1.15)
glass=mat('Glass',(.18,.26,.34),.12,.26)
smoke=mat('Smoked',(.04,.054,.065),.12,.46)
groups={}
silver=mat('Brushed silver',(.67,.69,.71),.28,.86)
navy=mat('Indigo',(.014,.036,.057),.74)
def reg(o,a):
 o.data.materials.append(a);groups.setdefault(a,[]).append(o);return o
def block(a,x,y,d,w,h,t,edge=.008):
 B.ops.mesh.primitive_cube_add(size=1,location=(x,-d,y))
 o=B.context.object;o.scale=(w,t,h);B.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if edge:
  mod=o.modifiers.new('Eased','BEVEL');mod.width=min(edge,min(w,h,t)*.19);mod.segments=2;mod.harden_normals=True
  B.ops.object.modifier_apply(modifier=mod.name)
 return reg(o,a)
def disk(a,x,y,d,r,t):
 B.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=t,rotation=(M.pi/2,0,0),location=(x,-d,y))
 reg(B.context.object,a)
def join(a):
 B.ops.object.select_all(action='DESELECT')
 for o in groups[a]:o.select_set(True)
 B.context.view_layer.objects.active=groups[a][0]
 if len(groups[a])>1:B.ops.object.join()
 o=B.context.object;B.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=a.name
 return o
# Opening 3.35 m x 4.55 m. Full-depth staggered returns, exposed 9 mm beds.
for j in range(11):
 lo=.30+j*.455
 for k in [-1,1]:
  for i in range(2):
   width=(.58 if j%2 else .88) if i==0 else (.93 if j%2 else .63)
   x=(1.675+width/2) if i==0 else 3.185-width/2
   block(stone,k*x,lo+.2275,-.39,width-.009,.446,.78,.012)
for k in [-1,1]:
 block(stone,k*2.43,.146,-.345,1.51,.29,.83,.016)
 block(stone,k*2.43,5.42,-.32,1.51,.23,.84,.015)
 block(stone,k*2.43,5.6,-.27,1.51,.12,.96,.012)
for i in range(3):
 block(stone,(i-1)*1.1167,.142,-.32,1.11,.284,.88,.015)
 block(stone,(i-1)*1.1167,5.075,-.39,1.11,.44,.78,.012)
block(stone,0,5.42,-.32,3.35,.23,.84,.016)
block(stone,0,5.6,-.27,3.35,.12,.96,.012)
for j in range(5):
 for i in range(5):
  block(stone,(i-2)*1.34,-.047,.49+j*.99,1.333,.094,.984,.007)
# Rear lining, 3 recessed showcases, fascia, upper six pierced brass cells.
block(felt,0,2.55,-1.35,3.4,4.59,.09)
for k in [-1,1]:
 block(oak,k*1.644,2.56,-.87,.066,4.55,1.05)
 block(iron,k*1.611,2.575,-.325,.124,4.55,.28)
 block(brass,k*1.601,2.575,-.175,.034,4.55,.035)
for z,h in [(.38,.16),(2.64,.129),(3.87,.097),(4.78,.14)]:
 block(iron,0,z,-.33,3.29,h,.27)
 block(brass,0,z+.018,-.183,3.27,.035,.041)
block(smoke,0,3.25,-.345,3.18,1.19,.064)
for i in range(7):
 block(brass,(i-3)*.516,4.32,-.295,.083,.79,.196)
for z in [3.998,4.647]:block(brass,0,z,-.29,3.12,.132,.2)
for i in range(6):
 x=(i-2.5)*.516
 block(iron,x,4.32,-.516,.505,.74,.078)
 block(oak,x,4.32,-.456,.318,.502,.059)
 block(brass,x,4.32,-.415,.022,.496,.03)
for i in [-1,0,1]:
 x=i*1.04
 block(oak,x,1.57,-1.27,1.026,2.12,.089)
 block(bone if i else navy,x,1.56,-1.203,.89,1.89,.042)
 if not i:
  for radius in [.262,.275,.351]:
   B.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=.004,major_segments=64,minor_segments=6,location=(x,1.157,1.972),rotation=(M.pi/2,0,0))
   reg(B.context.object,brass)
 else:
  for j in range(18):block(oak,x+(j-8.5)*.048,1.998,-1.166,.008,.86,.021,.002)
 for j in range(3):
  block(brass,x,.475+j*.033,-.468,.905,.008,.016,0)
 block(light,x,2.49,-.89,.86,.043,.48)
 block(felt,x,.79,-.85,.981,.684,.74,.022)
 block(brass,x,1.12,-.85,.983,.063,.745)
 block(bone,x,1.17,-.85,.96,.052,.719)
 block(glass,x,1.527,-.311,1.006,2.13,.014,0)
 for k in [-1,1]:
  block(iron,x+k*.51,1.54,-.308,.032,2.17,.112)
  block(brass,x+k*.47,1.55,-1.09,.036,1.94,.074)
  block(light,x+k*.437,1.58,-1.095,.016,1.776,.055)
 for k in ([-1,0,1] if i else [0]):
  u=x+k*.282;h=([.193,.326,.481] if i<0 else [.429,.25,.344])[k+1] if i else .29
  casing=silver if (i+k)%2 else brass
  block(navy if i<0 else felt,u,1.2+h/2,-.847,.23,h,.37,.024)
  block(iron,u,1.28+h,-.846,.079,.269,.081,.012)
  v=1.299+h
  disk(casing,u,v,-.777,.081,.046);disk(bone if i==k and k else dial,u,v,-.743,.071,.026)
  for d in [-1,1]:
   for j in range(4):
    block(casing,u,v+d*(.086+j*.018),-.797-j*.009,.069,.016,.043,.002)
  disk(casing,u,v,-.711,.009,.01)
  block(casing,u+.084,v,-.773,.015,.025,.022,.003)
  block(iron,u,1.211,-.606,.128,.012,.083,.002)
  block(bone,u,1.219,-.603,.115,.006,.071,.001)
  for j in range(12):
   a=j*M.pi/6
   block(iron if i==k and k else bone,u+.059*M.sin(a),v+.059*M.cos(a),-.727,.004,.012,.005,0).rotation_euler[1]=a
  for a in [1.05,-1.1]:block(brass,u+.024*M.sin(a),v+.024*M.cos(a),-.722,.006,.054,.005,0).rotation_euler[1]=a
for word,height,z in [('Ω',.346,3.488),('O M E G A',.292,3.018)]:
 B.ops.object.text_add(location=(0,.241,z),rotation=(M.pi/2,0,0))
 o=B.context.object;o.data.font=B.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf')
 o.data.body=word;o.data.align_x='CENTER';o.data.align_y='CENTER';o.data.extrude=.013;o.data.bevel_depth=.002
 o.scale*=height/o.dimensions.y
 B.ops.object.convert(target='MESH');reg(B.context.object,ruby)
for a in groups:
 obj=join(a)
 if a==stone:wall=obj
for x,y,z,energy,size,col in [(0,-3,5,560,4,(.8,.87,1)),(0,-.38,2.43,225,2.9,(1,.6,.23)),(-3,-.5,.21,175,1.7,(1,.48,.21))]:
 B.ops.object.light_add(type='AREA',location=(x,y,z));o=B.context.object
 o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.data.color=col
 o.rotation_euler=(Vector((0,.3,1.82))-o.location).to_track_quat('-Z','Y').to_euler()
B.ops.object.select_all(action='DESELECT');wall.select_set(True);B.context.view_layer.objects.active=wall
mesh=wall.data
uv=mesh.uv_layers.active;uv.name='Metric'
for face in mesh.polygons:
 n=face.normal
 for i in face.loop_indices:
  x,y,z=mesh.vertices[mesh.loops[i].vertex_index].co
  uv.data[i].uv=((y if abs(n.x)>.7 else x)/2.2,(y if abs(n.z)>.7 else z)/2.2)
mesh.uv_layers.new(name='Bake');mesh.uv_layers.active_index=1
B.ops.object.mode_set(mode='EDIT');B.ops.mesh.select_all(action='SELECT')
B.ops.uv.smart_project(angle_limit=1.38,island_margin=.004,margin_method='FRACTION',rotate_method='AXIS_ALIGNED_Y')
B.ops.object.mode_set(mode='OBJECT')
B.ops.export_scene.gltf(filepath=str(out/'geometry.glb'),export_texcoords=True,export_lights=False,export_yup=True,export_materials='EXPORT')
target=stone.node_tree.nodes.new('ShaderNodeTexImage');stone.node_tree.nodes.active=target
for name,kind in [('ao','AO'),('bounce','DIFFUSE')]:
 im=B.data.images.new(name,width=1024,height=1024,alpha=False,float_buffer=True)
 im.colorspace_settings.name='Non-Color';target.image=im
 B.ops.object.bake(type=kind,pass_filter={'INDIRECT'},uv_layer='Bake',margin=4)
 im.filepath_raw=str(out/(name+'.png'));im.file_format='PNG';im.save()
B.ops.file.pack_all()
B.ops.wm.save_as_mainfile(filepath=str(out/'palace.blend'))
