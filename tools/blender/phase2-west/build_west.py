import bpy,sys,json,math,hashlib
from pathlib import Path
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
arg=Path(sys.argv[sys.argv.index('--')+1]);cache=Path(sys.argv[sys.argv.index('--')+2])
bpy.ops.wm.read_factory_settings(use_empty=True)
data=json.load(open(arg/'river.json'));paths=json.load(open(arg/'connector.json'))['ways']; railfit=json.load(open(arg/'rail-fit.json'))
# All coordinates authored in E, up, S and converted into Blender E, north, up. Never translate/rotate at runtime.
s0,s1=-237.,27.
def crossing(ring,s):
  return [a[0]+(b[0]-a[0])*(s-a[1])/(b[1]-a[1]) for a,b in zip(ring,ring[1:]) if (a[1]<=s<b[1]) or (b[1]<=s<a[1])]
def shore(s):
  xx=[x for poly in data['water'] for ring in poly for x in crossing(ring+[ring[0]],s) if -150<x<150];assert xx
  return min(xx)
def path(ids,s):
  vals=[x for id in ids for x in crossing(paths[id]['en'],s)];return min(vals) if vals else None
def profile(s):
  edge=shore(s); inland=path(['909084827'],s); assert inland is not None
  # The inland footway is a centerline not surveyed deck extent; maintain >= 2.5m past that centerline but leave road corridor.
  road=path(['40301368','1298040469'],s)
  left=min(edge-9,inland-2.5)
  if road is not None:left=max(left,road+9.3)
  return [left,edge]
ys={s0,s1,-132.59435,-145.59435,-119.59435}
ys.update(s0+i*.6 for i in range(math.ceil((s1-s0)/.6)) if s0+i*.6<s1)
ys.update(p[1] for poly in data['water'] for ring in poly for p in ring if s0<p[1]<s1 and -150<p[0]<150)
ys.update(p[1] for id in ['909084827','909213000','40301368','1298040469'] for p in paths[id]['en'] if s0<p[1]<s1)
ys=sorted(ys)
materials={}
def material(name,color,rough,metal=0,tex=None,normal_strength=1,emission=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 if tex:
  for key,f in tex.items():
   t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(str(f),check_existing=True);t.image.pack();t.extension='REPEAT'
   if key!='Base Color':t.image.colorspace_settings.name='Non-Color'
   if key=='Normal':
    nm=n.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=normal_strength;m.node_tree.links.new(t.outputs['Color'],nm.inputs['Color']);m.node_tree.links.new(nm.outputs['Normal'],p.inputs['Normal'])
   else:m.node_tree.links.new(t.outputs['Color'],p.inputs[key])
 if emission:
  p.inputs['Emission Color' if 'Emission Color' in p.inputs else 'Emission'].default_value=(*emission,1);p.inputs['Emission Strength'].default_value=1.2
 materials[name]=m;return m
tex=arg/'tex';material('NPM1 V56 granite paving • nominal ECADI module',(.55,.48,.42),.78,tex={'Base Color':tex/'paving-color.png','Normal':tex/'paving-normal.png','Roughness':tex/'paving-rough.png'})
material('Bund granite coping and piers • CC0 scan',(.5,.5,.5),.82,tex={'Base Color':cache/'granite-color.png','Normal':cache/'granite-normal.png','Roughness':cache/'granite-rough.png'},normal_strength=.58)
material('Seawall granite blockwork',(.22,.23,.22),.9,tex={'Base Color':cache/'wall-color.png','Normal':cache/'wall-normal.png','Roughness':cache/'wall-rough.png'},normal_strength=.7)
material('Asphalt • mapped Zhongshan roadway',(.18,.18,.18),.86,tex={'Base Color':cache/'asphalt-color.jpg','Normal':cache/'asphalt-normal.jpg','Roughness':cache/'asphalt-rough.jpg'},normal_strength=.4)
material('Mortar / inset coping seams',(.17,.18,.17),.90)
material('Weathered dark painted steel',(.046,.060,.060),.33,.50)
material('Iron brace / lamp shaft',(.027,.032,.031),.48,.35)
material('Lantern warm opal diffuser',(.65,.50,.30),.44,emission=(.48,.29,.12))
material('Muted lighter accent stone',(.45,.43,.38),.78)
PAVE,STONE,WALL,ASPH,MORTAR,STEEL,IRON,OPAL,ACCENT=list(materials)
meshes={}
def V(e,y,s):return (e,-s,y)
def push(name,verts,faces,uvs=None,smooth=False):
 vv,ff,uv,ss=meshes.setdefault(name,([],[],[],[])); off=len(vv);vv.extend(verts);ff.extend([tuple(off+i for i in f) for f in faces]);ss.extend([smooth]*len(faces))
 for k,f in enumerate(faces):
  if uvs is None:
   a,b,c=(Vector(verts[i]) for i in f[:3]);n=(b-a).cross(c-a)
   # Proper metre-aligned surface UVs, native granite maps period 2m (coping) and wall texture 2m.
   axis=max(range(3),key=lambda j:abs(n[j])); uv.append([((verts[i][0] if axis!=0 else verts[i][1])/2,(verts[i][1] if axis==2 else verts[i][2])/2) for i in f])
  else:uv.append(uvs[k])
def quad(name,points,period=5.4):
  v=[V(*p) for p in points];push(name,v,[(0,1,2,3)],[[(p[0]/period,-p[2]/period) for p in points]])
def strip(name,rows,period=5.4):
  for (s,a,b,y),(t,c,d,z) in zip(rows,rows[1:]):
   if b-a>0 and d-c>0:quad(name,[(a,y,s),(c,z,t),(d,z,t),(b,y,s)],period)
def box(name,center,size,yaw=0,bevel=.0):
 e,y,s=center;w,h,d=size;cs,sn=math.cos(yaw),math.sin(yaw)
 # Explicitly bevelled long-surface block: 8 corner profile at 3 height rings. Native no modifier explosion.
 b=min(bevel,w*.2,d*.2,h*.2)
 if b<=0:
  xy=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]
 else:
  xy=[(-w/2+b,-d/2),(w/2-b,-d/2),(w/2,-d/2+b),(w/2,d/2-b),(w/2-b,d/2),(-w/2+b,d/2),(-w/2,d/2),(-w/2,-d/2+b)]
 n=len(xy);v=[]
 for j in [-h/2,h/2]:
  for x,z in xy:v.append(V(e+cs*x+sn*z,y+j,s-sn*x+cs*z))
 # Blender coordinate N reverses S -> clockwise polygon; bottom forward, top reverse.
 f=[tuple(range(n)),tuple(range(n,2*n))[::-1]]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 push(name,v,f)
def rod(name,a,b,r1,r2=None,n=12):
 r2=r1 if r2 is None else r2; A,B=Vector(V(*a)),Vector(V(*b));axis=(B-A).normalized();u=axis.cross(Vector((0,0,1)))
 if u.length<1e-5:u=axis.cross(Vector((1,0,0)))
 u.normalize();v=axis.cross(u);verts=[tuple(p+r*(math.cos(k*2*math.pi/n)*u+math.sin(k*2*math.pi/n)*v)) for p,r in [(A,r1),(B,r2)] for k in range(n)]
 faces=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,(k+1)%n+n,k+n) for k in range(n)]
 push(name,verts,faces,smooth=True)
def lathe(name,e,s,y,profile,n=32):
 for (r,h),(rr,hh) in zip(profile,profile[1:]):
  if r+rr<1e-8:continue
  # center closures have small radius to avoid degenerate triangles 
  rod(name,(e,y+h,s),(e,y+hh,s),max(.0001,r),max(.0001,rr),n) if hh>h else None
# continuous promenade top excludes water, actual inland approach path and road gap.
strip(PAVE,[(s,*profile(s),.006) for s in ys])
# Nanjing arrival apron occupies only mapped land and ends at west promenade footway; road spans crossing but no invented painted zebra.
for a,b in zip(ys,ys[1:]):
 mid=(a+b)/2
 if not -145.59435<=mid<=-119.59435:continue
 rt=[]
 for s in (a,b):
  l,r=profile(s);road=path(['40301368'],s);assert road is not None;rt.append((s,road,l))
 # approach is authored 26m width based on prior NPM V56, ends at road west edge.
 (s,road,l),(t,dr,dl)=rt
 quad(PAVE,[(-78.18969,.006,s),(-78.18969,.006,t),(dr-8.6,.006,t),(road-8.6,.006,s)])
# Main actual road corridor and curb slabs, width 17.2m inferred—not survey.
for a,b in zip(ys,ys[1:]):
 ra,rb=(path(['40301368','1298040469'],s) for s in (a,b))
 if ra is None or rb is None:continue
 quad(ASPH,[(ra-8.6,.005,a),(rb-8.6,.005,b),(rb+8.6,.005,b),(ra+8.6,.005,a)],2)
 # east cap pavement joins actual promenade edge, keep datum continuous.
 la,lb=profile(a)[0],profile(b)[0]
 if min(la-ra,lb-rb)>8.6:quad(STONE,[(ra+8.6,.006,a),(rb+8.6,.006,b),(lb,.006,b),(la,.006,a)],2)
# Seawall at mapped polygon, conventional block joints, true visible bank extending below water; upper deck nominal 0.
for a,b in zip(ys,ys[1:]):
 ea,eb=shore(a),shore(b)
 v=[V(ea,-2.8,a),V(ea,0,a),V(eb,0,b),V(eb,-2.8,b)]
 push(WALL,v,[(0,1,2,3)],[[ (a*.5,-1.4),(a*.5,0),(b*.5,0),(b*.5,-1.4)]])
 # actual measured-shaped coping, 0.42 m width and .22 high, continuous swept profile (no gaps).
 for u,vv,lo,hi in [(0,.42,0,.22)]:
  corners=[V(ea-u,lo,a),V(ea-vv,lo,a),V(ea-vv,hi,a),V(ea-u,hi,a),V(eb-u,lo,b),V(eb-vv,lo,b),V(eb-vv,hi,b),V(eb-u,hi,b)]
  push(STONE,corners,[(1,5,6,2),(2,6,7,3),(3,7,4,0)])
 # old rail source profile: 1.28m top tube, six horizontal fine bars.
 for h,r in [(1.28,.048),*[(h,.012) for h in [.37,.52,.67,.82,.97,1.12]]]:rod(STEEL,(ea-.21,h,a),(eb-.21,h,b),r,n=10)
# Preserve earlier measured local longitudinal stations A-D only where in interval; unknown source grade not carried.
stations=[s for s in [s0+2+i*13 for i in range(24)] if s<s1-1 and (s<-15 or s>24)]
stations += [v['centerESY'][1] for v in railfit['lanterns'].values() if s0+1<v['centerESY'][1]<s1-1];stations=sorted(set(stations))
for s in stations:
 e=shore(s)-.24
 # source V28 measured lantern glass shape and longitudinal positions; other profile inferred as in V28.
 box(MORTAR,(e,.615,s),(.594,1.23,1.264),bevel=.012)
 for h in [0,1]:
  for side in [-1,1]:
   box(STONE,(e,.3075+.615*h,s+side*.32),(.61,.606,.631),bevel=.012)
 box(STONE,(e,1.285,s),(.695,.11,1.365),bevel=.016)
 box(IRON,(e,1.355,s),(.205,.035,.205),bevel=.008)
 center=1.34+2.92; y0=center-.275;y1=center+.275;poleTop=y0-.21
 rod(IRON,(e,1.365,s),(e,poleTop,s),.075,.047,n=4)
 lathe(IRON,e,s,y0-.17,[(.05,0),(.062,.025),(.075,.076),(.097,.17)])
 lathe(OPAL,e,s,y0,[(.085,0),(.112,.105),(.15,.24),(.181,.42),(.189,.509),(.188,.55)])
 for j in range(4):
  ang=math.pi/4+j*math.pi/2
  def rp(r,h):return (e+math.cos(ang)*r,h,s+math.sin(ang)*r)
  rod(IRON,rp(.092,y0),rp(.164,y0+.255),.012,n=8);rod(IRON,rp(.164,y0+.255),rp(.195,y1),.012,n=8)
 lathe(IRON,e,s,y1,[(.212,0),(.217,.018),(.211,.035),(.196,.071),(.154,.115),(.088,.143),(.0001,.15)])
# Source V28 paired inclined bars; rectangular cross-section approximated by square tube with bevel-less edges.
for i in range(int((s1-s0)/1.58)):
 s=s0+.37+i*1.58;t=s+.47
 if t>s1 or any(abs(s-p)<.79 or abs(t-p)<.79 for p in stations):continue
 rod(IRON,(shore(s)-.21,.245,s),(shore(t)-.19,1.246,t),.047,n=4)
for name,(verts,faces,uvs,smooths) in meshes.items():
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.validate();mesh.update(); obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj);mesh.materials.append(materials[name])
 uv=mesh.uv_layers.new(name='UVMap')
 for p,coords,sm in zip(mesh.polygons,uvs,smooths):
  p.use_smooth=sm
  for li,coord in zip(p.loop_indices,coords):uv.data[li].uv=coord
 obj['source']='Phase2 physical west consolidated; actual Overture silhouette and OSM footway/road centerlines, authored rail profile adapted from V28 with CC0 granite from V33/V56/NPM1. No private/reference photograph pixels.'
# Fix face normals outward consistent; explicit geometry surfaces remain oriented from input.
for o in bpy.context.scene.objects:
 if o.type=='MESH':
  bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
# Store metadata and packed master, then exported GLB absolute E/up/S.
bpy.context.scene['coordinate_convention']='Blender E,N,up → glTF E,up,S. Mount root directly, no legacy modelRoot transform.'
bpy.context.scene['ground_datum']=.006
bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=str(arg/'west-prom-master.blend'));bpy.ops.export_scene.gltf(filepath=str(arg/'west-prom.glb'),export_format='GLB',export_apply=True,export_extras=True)
report={'boundsS':[s0,s1],'shoreCoverageM':s1-s0,'groundY':.006,'waterYInferred':-2.4,'sourceWaterSha256':data['sourceSha256'],'sourceWayIds':['909084827','909213000','40301368','1298040469'],'rowSections':[[s,*profile(s)] for s in ys],'stationsS':stations,'lanternCount':len(stations),'meshMaterialCounts':{n:{'verts':len(v),'faces':len(f),'triangles':sum(len(q)-2 for q in f)} for n,(v,f,u,sm) in meshes.items()},'limits':['Ground slab y=.006 above existing zero plane, collision at y=0 by root; actual grades unknown. 17.2m street width estimated from prior context, unverified. Mapped roadway and conceptual traversal unvalidated, no invented road markings. Rail from measured lantern envelope and source-informed V28 inferred physical profile; relative old lantern spacing/positions only. No private source photo pixels.'] }
json.dump(report,open(arg/'west-prom-report.json','w'),indent=2)
print(json.dumps({k:v for k,v in report.items() if k!='rowSections'}))
