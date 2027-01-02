"""Add original architectural emitter maps to immutable baseline master.
No base material, light geometry, or original mesh positions modified.
Runtime MUST set named NEON materials to mode intensity before first draw."""
import bpy,sys,json,math,hashlib
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];out=Path(args[0]);kind=args[1]
src=Path(bpy.data.filepath);sha=hashlib.sha256(src.read_bytes()).hexdigest()
expected={'hero':'7f78f9ec798cf784054eb000fbb7e3be373ea179022f869abf3bbefa6f5badc8','context':'bcf239bede2fa65b73d60fd2cde35bc0e49a154aaa08442554e17d50d3600e0f'}[kind];assert sha==expected
s=bpy.context.scene
geoms={o.name:(tuple(v.co[:] for v in o.data.vertices),tuple(tuple(p.vertices) for p in o.data.polygons)) for o in s.objects if o.type=='MESH'}
BASEUV={o.name:next((u.name for u in o.data.uv_layers if u.active_render),o.data.uv_layers.active.name if o.data.uv_layers.active else '') for o in s.objects if o.type=='MESH'}
imgs={};clones={};audit=[]
def image(n):
 if n not in imgs:
  im=bpy.data.images.load(str(out/'texture'/(n+'.png')),check_existing=False);im.name='Authored neon '+n;im.colorspace_settings.name='sRGB';im.pack();imgs[n]=im
 return imgs[n]
def emission(o,slot,cat,tex=None,chart=None,c=(1.,1.,1.),dusk=.55,night=2.2):
 old=slot.material;base_uv=BASEUV[o.name];k=(old.name,cat,tex,chart,c,dusk,night,base_uv)
 if k not in clones:
  m=old.copy();m.name='NEON | '+cat+' | '+old.name[:40];m.use_nodes=True;m['dayIntensity']=0.;m['duskIntensity']=dusk;m['nightIntensity']=night;m['sourceObservedProgram']='2026 red Pearl / blue-cyan SWFC-Shanghai / warm Jin Mao and Convention / MAP neutral light; authored, no photo pixels'
  nt=m.node_tree;P=nt.nodes.get('Principled BSDF');E=P.inputs['Emission Color']
  # Explicit original active-render UV on existing base/ORM images. Blender
  # glTF implicit active UV can switch when the secondary emissive UV is added.
  if base_uv:
   ub=nt.nodes.new('ShaderNodeUVMap');ub.uv_map=base_uv
   for node in list(nt.nodes):
    if node.type=='TEX_IMAGE' and not node.inputs['Vector'].is_linked:nt.links.new(ub.outputs['UV'],node.inputs['Vector'])
  for l in list(E.links):nt.links.remove(l)
  if tex:
   t=nt.nodes.new('ShaderNodeTexImage');t.image=image(tex);t.extension='REPEAT';uv=nt.nodes.new('ShaderNodeUVMap');uv.uv_map=chart
   nt.links.new(uv.outputs['UV'],t.inputs['Vector']);nt.links.new(t.outputs['Color'],E)
  else:E.default_value=(*c,1)
  # Export nonzero strength so standard glTF retains its emission texture.
  # Runtime sets metadata-defined intensity per mode before first visible frame.
  P.inputs['Emission Strength'].default_value=1.
  clones[k]=m
 slot.material=clones[k]
 audit.append({'object':o.name,'material':slot.material.name,'category':cat,'emissiveTexture':tex,'day':0,'dusk':dusk,'night':night})
def uvmap(o,kind,center=None,H=1):
 g=o.data
 if g.uv_layers.get('Neon source physical UV'):return 'Neon source physical UV'
 orig=g.uv_layers.active;old_index=g.uv_layers.active_index;old_render=next((x for x in g.uv_layers if x.active_render),orig)
 uv=g.uv_layers.new(name='Neon source physical UV',do_init=False)
 for f in g.polygons:
  pts=[o.matrix_world@g.vertices[g.loops[i].vertex_index].co for i in f.loop_indices]
  if kind=='angular':
   a=[math.atan2(p.y-center[1],p.x-center[0])/(2*math.pi)%1 for p in pts]
   if max(a)-min(a)>.5:a=[u+1 if u<.5 else u for u in a]
   for i,u,p in zip(f.loop_indices,a,pts):uv.data[i].uv=(u,p.z/H)
  elif kind=='globe':
   a=[math.atan2(p.y-center[1],p.x-center[0])/(2*math.pi)%1 for p in pts]
   if max(a)-min(a)>.5:a=[u+1 if u<.5 else u for u in a]
   for i,u,p in zip(f.loop_indices,a,pts):uv.data[i].uv=(u,(p.z-center[2])/H)
  else:
   for i,p in zip(f.loop_indices,pts):uv.data[i].uv=(p.y/70,p.z/H)
 # Preserve original physical base UV as render active; new secondary UV
 # is explicit only in emission. Day texture coordinates remain exact.
 if orig:g.uv_layers.active_index=old_index
 if BASEUV[o.name]:g.uv_layers[BASEUV[o.name]].active_render=True
 return uv.name
for o in list(s.objects):
 if o.type!='MESH':continue
 n=o.name
 for slot in o.material_slots:
  m=slot.name
  if kind=='hero':
   if 'Pearl' in n:
    ch=uvmap(o,'angular',(869.031,243.64),468)
    if 'pane' in m:emission(o,slot,'pearl red pod lattice','pearl-dots',ch,dusk=.75,night=3.0)
    elif 'concrete' in m:emission(o,slot,'pearl red shaft and legs','pearl-wash',ch,dusk=.70,night=2.8)
    elif 'trim' in m or 'spire' in m:emission(o,slot,'pearl segmented crown and bands','pearl-trim',ch,dusk=.60,night=2.8)
    elif 'recessed' in m:emission(o,slot,'pearl recessed red glass','pearl-wash',ch,dusk=.24,night=.8)
   elif 'Shanghai Tower' in n:
    assert o.data.uv_layers.get('Bays')
    emission(o,slot,'Shanghai cyan seam and violet crown','shanghai-ribbon','Bays',dusk=.50,night=2.7)
   elif 'SWFC' in n or n.startswith('swfc '):
    ch=uvmap(o,'angular',(1609.519,-347.179),492);emission(o,slot,'SWFC cobalt aperture and edge bands','swfc-blue',ch,dusk=.44,night=2.1)
   elif 'Jin Mao' in n or n.startswith('jinmao') or n.startswith('Upper stepped flanges'):
    ch=uvmap(o,'angular',(1453.058,-272.091),420.5);emission(o,slot,'Jin Mao warm tier and spire bands','jinmao-gold',ch,dusk=.50,night=2.0)
  else:
   if 'Convention source-chart globe' in n:
    pts=[o.matrix_world@v.co for v in o.data.vertices];low=min(p.z for p in pts);hi=max(p.z for p in pts);cx=(min(p.x for p in pts)+max(p.x for p in pts))/2;cy=(min(p.y for p in pts)+max(p.y for p in pts))/2
    ch=uvmap(o,'globe',(cx,cy,low),hi-low);emission(o,slot,'Convention green-white interior level ribbons','convention-globe-glow',ch,dusk=.48,night=2.1)
   elif 'Convention architectural rose-lit stone' in n or 'Convention natural cream stone' in n:
    ch=uvmap(o,'planar',H=48);emission(o,slot,'Convention bounded rose pilaster uplight','convention-stone-uplight',ch,dusk=.20,night=.80)
   elif 'Convention deep arch glazing' in n or 'Convention lower ribbon windows' in n:
    ch=uvmap(o,'planar',H=48);emission(o,slot,'Convention selective window interior','convention-window-light',ch,dusk=.35,night=.95)
   elif 'MAP upper long mirror gallery' in n:
    emission(o,slot,'MAP upper neutral luminous gallery',c=(.57,.82,1.),dusk=.45,night=3.2)
   elif 'MAP lower long mirror gallery' in n:
    emission(o,slot,'MAP lower blue gallery',c=(.025,.42,.90),dusk=.28,night=1.6)
   elif 'MAP recessed side and entrance' in n:
    emission(o,slot,'MAP entrance warm circulation',c=(.55,.44,.28),dusk=.18,night=.65)
   elif n.startswith(('Drum cornice','Drum pilaster','Ping An dome','Dome finial','Stone ledge','BOC projecting cornice','BOC silver reveal','BOC vertical ribs','Harbour setback roof')):
    emission(o,slot,'Measured native rooftop gold accents',c=(.80,.43,.12),dusk=.30,night=1.35)
   elif 'River Wing illuminated upper glazing' in n or 'River Wing roof cornice warm grazing lights' in n:
    emission(o,slot,'River Wing upper crown gold accent',c=(1.,.51,.12),dusk=.32,night=1.6)
   elif 'River Wing warm guest windows' in n or 'Mall warm retail floor ribbon glass' in n or 'Vent warm recessed linear soffit lighting' in n:
    emission(o,slot,'Source native architectural warm recessed lighting',c=(.72,.45,.16),dusk=.35,night=1.0)
# Actual geometry exact invariant.
assert geoms=={o.name:(tuple(v.co[:] for v in o.data.vertices),tuple(tuple(p.vertices) for p in o.data.polygons)) for o in s.objects if o.type=='MESH'}
# Drop now-unused baseline materials (but preserve referenced base/ORM image bytes).
bpy.data.orphans_purge(do_recursive=True)
for o in s.objects:o.select_set(True)
stem='Pudong-phase2-hero-neon' if kind=='hero' else 'Pudong-phase2-east-context-neon'
bpy.ops.wm.save_as_mainfile(filepath=str(out/(stem+'-master.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/(stem+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_extras=True)
(out/(stem+'-audit.json')).write_text(json.dumps({'baselineMasterSha256':sha,'geometryUnchanged':True,'categoryMaterials':len(clones),'affectedSlots':len(audit),'dayIntensity':0,'moodBindingRequired':True,'assignments':audit,'authoredImages':[i.name for i in imgs.values()]},indent=2))
print('NEON_READY',kind,len(clones),len(audit),flush=True)
