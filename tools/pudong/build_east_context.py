"""Consolidate exact prior OSM-ID native east geometry + prior architect-driven physical source groups.
One paired context asset in shared metric E/up/S; no private image-derived texture.
"""
import bpy,json,sys,math,hashlib
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];out=Path(args[0]);ctx=json.loads(Path(args[1]).read_text());js=json.loads((out/'native-context-geometry.json').read_text())
source=Path(bpy.data.filepath);assert hashlib.sha256(source.read_bytes()).hexdigest()=='9998fe9925b53be020ff2e13e87dd0392dd3d14e57d537420d837e282c5d8b16'
ids={r['id']:r for r in ctx['context'] if r['bank']=='east'};physical={id for p in js['selected'] for id in p['ids']};assert physical<=ids.keys()
scene=bpy.context.scene
old_images=set(bpy.data.images);old_mats=set(bpy.data.materials);keep=set();report={'sourceNativeBlendSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceNativePhysicalGeometrySha256':hashlib.sha256((out/'native-context-geometry.glb').read_bytes()).hexdigest(),'sourceJSGeometry':js,'rootContextLicense':ctx['license'],'sourceOSMContextIds':len(ids),'physicalReplacementIDs':sorted(physical),'solidReplacements':[],'rejected':[]}
def outside_distance(e,S,ring):
 hit=False;d=1e9
 for (a,b),(c,d1) in zip(ring,ring[1:]+ring[:1]):
  if (b>S)!=(d1>S) and e<(c-a)*(S-b)/(d1-b)+a:hit=not hit
  l=(c-a)**2+(d1-b)**2
  t=max(0,min(1,((e-a)*(c-a)+(S-b)*(d1-b))/l)) if l>1e-8 else 0
  d=min(d,math.hypot(e-a-t*(c-a),S-b-t*(d1-b)))
 return 0 if hit else d
for id,r in ids.items():
 if id in physical:continue
 o=bpy.data.objects.get('solid east context '+id)
 if not o:report['rejected'].append({'id':id,'reason':'exact source object absent'});continue
 co=[o.matrix_world@v.co for v in o.data.vertices];over=max(outside_distance(v.x,-v.y,r['ring']) for v in co)
 if over>8:
  report['rejected'].append({'id':id,'reason':'native XY too far outside current exact map polygon','maxOutsideM':over});continue
 z0=min(p.z for p in co);z1=max(p.z for p in co)
 # Source low grade circa -3.4m. Retain source physical top and module
 # proportions, but normalize shared map land base. Existing source height
 # tags/visual inference remain explicit not independently surveyed.
 mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw;o.location.z-=z0
 keep.add(o);report['solidReplacements'].append({'id':id,'name':r['name'],'rootHeightM':r['height'],'rootHeightSource':r['heightSource'],'priorSourceHeightM':z1-z0,'maxOutsideM':over,'sourcePolygons':len(o.data.polygons),'sourceMaterialNames':[s.name for s in o.material_slots]})
# Named prior physical upper components correspond to exact source bases; retain only
# supported components when root exact matching ID is already selected.
extras={'164957811':lambda n:n.startswith('BOC '),'164971470':lambda n:n.startswith('BOCOM '),'520990201':lambda n:n.startswith(('Ping An ','Stone corner','Stone ledge','Drum','Dome finial')),'965004722':lambda n:n=='Harbour setback roof'}
supp={r['id'] for r in report['solidReplacements']}
report['physicalUpperComponents']=[]
for id,match in extras.items():
 if id not in supp:continue
 r=ids[id]
 for o in bpy.data.objects:
  if o.type!='MESH' or not match(o.name):continue
  co=[o.matrix_world@v.co for v in o.data.vertices];over=max(outside_distance(v.x,-v.y,r['ring']) for v in co)
  if over>8:continue
  mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw;o.location.z+=3.4;keep.add(o);report['physicalUpperComponents'].append({'id':id,'nativeObject':o.name,'maxOutsideM':over,'polygons':len(o.data.polygons)})
col=bpy.data.collections.new('Prior source east context | exact IDs');scene.collection.children.link(col)
for o in keep:
 for c in list(o.users_collection):c.objects.unlink(o)
 col.objects.link(o);o.hide_render=False;o.hide_viewport=False;o.hide_set(False)
for o in list(bpy.data.objects):
 if o not in keep:bpy.data.objects.remove(o,do_unlink=True)
for sc in list(bpy.data.scenes):
 if sc!=scene:bpy.data.scenes.remove(sc)
images={};materials={}
def tex(name,noncolor=False):
 if name not in images:
  im=bpy.data.images.load(str(out/'textures'/(name+'.png')),check_existing=False);im.name='Authored context '+name;im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB';im.pack();images[name]=im
 return images[name]
def pbr(name,rgb,metal=.12,rough=.34,tile=None,globe=False,emission=None):
 if name in materials:return materials[name]
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*rgb,1);n=m.node_tree.nodes;L=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if tile:
  im=n.new('ShaderNodeTexImage');im.image=tex(tile+'-base');im.extension='REPEAT';L.new(im.outputs['Color'],p.inputs['Base Color'])
  if not globe:
   mr=n.new('ShaderNodeTexImage');mr.image=tex(tile+'-orm',True);mr.extension='REPEAT';s=n.new('ShaderNodeSeparateColor');L.new(mr.outputs['Color'],s.inputs['Color']);L.new(s.outputs['Green'],p.inputs['Roughness']);L.new(s.outputs['Blue'],p.inputs['Metallic']);em=n.new('ShaderNodeTexImage');em.image=tex(tile+'-emit');em.extension='REPEAT';L.new(em.outputs['Color'],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.22
 if emission:p.inputs['Emission Color'].default_value=(*emission,1);p.inputs['Emission Strength'].default_value=.22
 materials[name]=m;return m
palette={
 'blue':pbr('East context | cool blue curtain grid',(.12,.22,.30),tile='context-blue'),
 'silver':pbr('East context | silver steel curtain grid',(.22,.30,.34),tile='context-silver'),
 'dark':pbr('East context | charcoal office curtain grid',(.06,.12,.19),tile='context-dark'),
 'gold':pbr('East context | Aurora bronze gold curtain grid',(.26,.17,.08),tile='context-gold'),
 'hotel':pbr('East context | hotel stone / glass bay grid',(.20,.24,.25),tile='context-hotel'),
 'roof':pbr('East context | matte service roof',(.15,.16,.17),.10,.7),
 'stone':pbr('East context | warm limestone cladding',(.43,.39,.33),.03,.68),
 'metal':pbr('East context | brushed steel architectural crown',(.33,.36,.38),.62,.35),
 'bronze':pbr('East context | dark bronze roof cladding',(.17,.115,.07),.45,.42),
}
def classify(name,id):
 n=name.lower()
 if any(k in n for k in ['aurora curved gold','gold glass']):return 'gold'
 if any(k in n for k in ['river hotel','residential glazing','hotel bays']):return 'hotel'
 if any(k in n for k in ['limestone','stone','podium coping']):return 'stone'
 if any(k in n for k in ['steel','silver','metal','cladding','rib','bronze']):return 'bronze' if 'bronze' in n else 'metal' if not 'glass' in n else 'silver'
 if 'aurora shadow' in n:return 'dark'
 if id=='164970992':return 'gold'
 if id in ['281583582','967281056','965004722']:return 'hotel'
 if id in ['164968674','423304682','164971463','965030362','164971466','448242492','520990202']:return 'silver'
 if 'dusk bays' in n or 'photographic' in n or 'observed' in n or 'glaz' in n:
  return 'dark' if int(hashlib.sha256(id.encode()).hexdigest()[:6],16)%4==0 else 'blue'
 return ['blue','dark','silver','hotel'][int(hashlib.sha256(id.encode()).hexdigest()[:6],16)%4]
def metric_uv(o,bay=2.6,floor=4.0):
 g=o.data;uv=g.uv_layers.new(name='Metric context panel UV',do_init=False);g.uv_layers.active=uv;uv.active_render=True;C=o.matrix_world.translation
 M=o.matrix_world.to_3x3()
 for f in g.polygons:
  no=(M@f.normal).normalized();t=Vector((-no.y,no.x,0))
  if t.length<.05:t=Vector((1,0,0))
  else:t.normalize()
  for i in f.loop_indices:
   p=o.matrix_world@g.vertices[g.loops[i].vertex_index].co
   uv.data[i].uv=(p.dot(t)/(16*bay),p.z/(16*floor))
for o in keep:
 g=o.data;id=o.name.split()[-1] if o.name.startswith('solid east context ') else next((d['id'] for d in report['physicalUpperComponents'] if d['nativeObject']==o.name),'extra')
 original=[s.name for s in o.material_slots]
 metric_uv(o,bay=1.8 if id in ['164970992','423304682','164968674'] else 2.7,floor=4.0)
 for s,n in zip(o.material_slots,original):s.material=palette[classify(n,id)]
 # Separate true horizontal roof from curtain façade. Preserve actual
 # native vertex/polygon data and original physical stone/metal caps.
 g.materials.append(palette['roof']);idx=len(g.materials)-1
 if o.name.startswith('solid east context '):
  M=o.matrix_world.to_3x3()
  for f in g.polygons:
   if abs((M@f.normal).normalized().z)>.8:f.material_index=idx
for m in list(old_mats):bpy.data.materials.remove(m,do_unlink=True)
for im in list(old_images):bpy.data.images.remove(im,do_unlink=True)
# Import actual architect-driven native geometry from the stripped, exact JS generator.
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(out/'native-context-geometry.glb'))
new=set(bpy.data.objects)-before
newmats={m for o in new if o.type=='MESH' for m in o.data.materials if m}
for o in new:
 if o.type!='MESH':continue
 # Deliberately omit source photo-mask faces even if the original shader
 # did not expose a conventional glTF map. No fabricated text/logos.
 if all('graphic mask face' in s.name.lower() for s in o.material_slots):
  bpy.data.objects.remove(o,do_unlink=True);continue
 for slot in o.material_slots:
  m=slot.material;n=m.name.lower()
  if 'source-chart globe' in n:
   # Original spherical UV from source geometry, repeated physical panel grid.
   g=o.data;orig=g.uv_layers.active;uv=g.uv_layers.new(name='Globe physical lattice UV',do_init=False);g.uv_layers.active=uv;uv.active_render=True
   for i in range(len(uv.data)):u,v=orig.data[i].uv;uv.data[i].uv=(u*4,v*2)
   slot.material=pbr('Convention Centre | neutral gray-blue glazed globe shell',(.12,.19,.24),.14,.28,'convention-globe',True)
  elif 'mirror gallery' in n:
   slot.material=pbr('MAP | dark neutral mirror gallery',(.12,.17,.20),.22,.19)
  elif 'glass' in n or 'glaz' in n or 'mirror' in n:
   # Actual physical panels/recesses exist in source geometry, don't
   # superimpose an arbitrary unrelated window grid.
   tint=(.11,.19,.25) if 'warm' not in n else (.21,.17,.12)
   if 'recess' in n or 'dark' in n:tint=tuple(x*.65 for x in tint)
   slot.material=pbr('Native detail | '+m.name,tint,.14,.29)
  elif 'rose-lit' in n:
   slot.material=pbr('Convention Centre | neutral cream stone and pilaster',(.49,.43,.34),.03,.68)
  elif 'source-chart' in n or 'sign' in n or 'mask' in n:
   slot.material=pbr('Native detail | neutral sign backing (no copied artwork)',(.055,.062,.07),.02,.52)
  else:
   p=m.node_tree.nodes.get('Principled BSDF') if m.use_nodes else None
   rgb=tuple(p.inputs['Base Color'].default_value[:3]) if p else tuple(m.diffuse_color[:3]);rough=float(p.inputs['Roughness'].default_value) if p else .55;metal=float(p.inputs['Metallic'].default_value) if p else .10
   rgb=tuple(max(.012,min(.65,x)) for x in rgb)
   slot.material=pbr('Native detail | '+m.name,rgb,min(.65,metal),max(.25,rough))
for m in list(newmats):bpy.data.materials.remove(m,do_unlink=True)
scene.world=bpy.data.worlds.new('East context neutral physical review');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.32,.45,1)
for w in list(bpy.data.worlds):
 if w!=scene.world:bpy.data.worlds.remove(w,do_unlink=True)
bpy.data.orphans_purge(do_recursive=True);bpy.context.view_layer.update()
report['rootProxySuppressIDs']=sorted(physical|supp)
report['remainingRootEastProxyIDs']=sorted(ids.keys()-physical-supp)
report['outputImages']=[im.name for im in bpy.data.images]
assert all(n.startswith('Authored context ') for n in report['outputImages'])
report['meshCount']=sum(o.type=='MESH' for o in scene.objects);report['polygons']=sum(len(o.data.polygons) for o in scene.objects if o.type=='MESH')
report['limits']='Prior source native shapes and inferred details; exact identity/footprint scope, approximate height/appearance for unsurveyed structures. Nine prior architect-driven source-native detailed geometry IDs; no source photo pixels. This is a material/geographic foundation, not complete lifelike Lujiazui close walking.'
# Keep all scene objects selected incl parent transforms.
for o in scene.objects:o.select_set(True)
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Pudong-phase2-east-context-master.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'Pudong-phase2-east-context.glb'),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_extras=False)
(out/'pudong-east-context-report.json').write_text(json.dumps(report,indent=2))
(out/'pudong-east-context-exclusions.json').write_text(json.dumps({'schema':1,'asset':'Pudong-phase2-east-context.glb','rootProxySuppressIDs':report['rootProxySuppressIDs'],'remainingRootEastProxyIDs':report['remainingRootEastProxyIDs']},indent=2))
print('EAST_CONTEXT_READY',len(report['rootProxySuppressIDs']),len(report['remainingRootEastProxyIDs']),report['meshCount'],report['polygons'])
