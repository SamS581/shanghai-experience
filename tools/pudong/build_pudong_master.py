"""Preserve prior native hero meshes, rights-safe physically authored surfaces, metric georeference."""
import bpy,bmesh,json,math,os,sys,hashlib
from pathlib import Path
from mathutils import Vector
import numpy as np
args=sys.argv[sys.argv.index('--')+1:]; out=Path(args[0]);out.mkdir(parents=True,exist_ok=True)
textures=out/'textures'; audit=json.loads(Path(args[1]).read_text())
source=Path(bpy.data.filepath);assert hashlib.sha256(source.read_bytes()).hexdigest()=='9998fe9925b53be020ff2e13e87dd0392dd3d14e57d537420d837e282c5d8b16'
roles={'Shanghai World Financial Center':'swfc','Oriental Pearl Tower':'pearl','Shanghai Tower':'shanghai','Jin Mao Tower':'jinmao'}
anchors={roles[d['name']]:Vector((d['mapTopCentroidEN'][0],-d['mapTopCentroidEN'][1],d['publishedHeight'])) for d in audit['heroes']}
scene=bpy.context.scene
# Remove all preexisting file-backed environment/reference content. Restore only selected native meshes.
upper=bpy.data.objects['measured upperLandmarks'];split={}
for r in ['swfc','jinmao']:
 m=upper.data.copy();mb=bmesh.new();mb.from_mesh(m)
 bad=[v for v in mb.verts if (v.co.x>=1560)!=(r=='swfc')]
 bmesh.ops.delete(mb,geom=bad,context='VERTS');mb.to_mesh(m);mb.free()
 o=bpy.data.objects.new(r+' preserved measured upper structure',m);scene.collection.objects.link(o);o.matrix_world=upper.matrix_world.copy();split[r]=o
groups={
 'swfc':[split['swfc'],bpy.data.objects['SWFC physical lower shell']],
 'jinmao':[split['jinmao']]+[o for o in bpy.data.objects if o.name.startswith('Jin Mao physical stepped lower tier')]+[bpy.data.objects['Upper stepped flanges']],
 'pearl':[bpy.data.objects['Pearl tower CP1415']]+[o for o in bpy.data.objects if o.name.startswith('Pearl mapped inclined support')],
 'shanghai':[bpy.data.objects['Shanghai Tower source-informed continuous exterior']]
}
keep={o for row in groups.values() for o in row}
# Create collection independent of native source scene visibility/parenting.
col=bpy.data.collections.new('Pudong | shared metric hero skyline');scene.collection.children.link(col)
for r,row in groups.items():
 for o in row:
  mw=o.matrix_world.copy();o.parent=None;o.matrix_world=mw
  for c in list(o.users_collection):c.objects.unlink(o)
  col.objects.link(o);o.hide_render=False;o.hide_viewport=False;o.hide_set(False)
for o in list(bpy.data.objects):
 if o not in keep:bpy.data.objects.remove(o,do_unlink=True)
for sc in list(bpy.data.scenes):
 if sc!=scene:bpy.data.scenes.remove(sc)
# Strict physical metric data: source native already near updated map anchors.
report={'sourceBlendSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sourceDatum':'Blender E=x,N=y,up=z; -4 legacy grade normalized to 0; glTF built-in Y-up => x=E,y=up,z=S','mapSource':audit['source'],'heroes':{},'licenses':{'geometry':'existing user project native/source-informed; geographic anchors Overture ODbL 1.0; © OpenStreetMap contributors, Overture Maps Foundation','materials':'new deterministic original authored texture maps; no reference photo pixels'}}
for r,row in groups.items():
 pts=np.array([list(o.matrix_world@v.co) for o in row for v in o.data.vertices])
 top=pts[pts[:,2]>=pts[:,2].max()-.04]
 # Native roof-ring median robust to triangular cap duplicate vertices.
 src_axis=np.median(top,axis=0);anchor=anchors[r]
 if r=='shanghai':
  # Overture bottom 0-90m part exactly matches native footprint; top centroid
  # denotes one thin high fin, not the tower axis. Preserve XY for every vertex.
  o=row[0];coords=np.array([list(v.co) for v in o.data.vertices]).reshape(-1,144,3)
  assert len(coords)==137 and np.ptp(coords[-2,:,2])<.001
  target=int(np.argmin(np.linalg.norm(coords[-1,:,:2]-np.array(anchor[:2]),axis=1)))
  oldprofile=coords[-1,:,2].copy();oldhigh=int(np.argmax(oldprofile));phase=target-oldhigh
  profile=np.roll(oldprofile,phase);profile=603.+29.*(profile-profile.min())/np.ptp(profile)
  # Retain exact lower loft through 140+ floors and ease only terminal three rings
  # between mapped full-body termination and lowest crown fin height.
  for ring,final in [(132,590.),(133,593.),(134,596.),(135,600.)]:
   coords[ring,:,2]=final-4.
  coords[-1,:,2]=profile-4.
  for v,c in zip(o.data.vertices,coords.reshape(-1,3)):v.co=Vector(c)
  shift=Vector((0,0,4))
  crown={'preservedAllXY':True,'nativeHighestRingMedianENZ':src_axis.tolist(),'phaseShiftPanels':phase,'localCrownSourceTopPartCentroidENZ':list(anchor),'newHighestRingPointENZ':[*coords[-1,target,:2],632.],'note':'Map top part is a thin west fin, not a tower-axis constraint. Native exact map base preserved; source crown rise shifted around same 144-point perimeter, not globally translated. Mapped max 630m, published height 632m.'}
 else:
  shift=Vector((anchor.x-src_axis[0],anchor.y-src_axis[1],anchor.z-src_axis[2]))
  crown=None
 assert abs(shift.z-4)<.02,(r,shift)
 for o in row:o.location+=shift
 report['heroes'][r]={'mapAnchorENHeight':list(anchor),'sourceRoofMedianENZ':src_axis.tolist(),'appliedDeltaENZ':list(shift),'sourceVertexCount':sum(len(o.data.vertices) for o in row),'sourcePolygonCount':sum(len(o.data.polygons) for o in row),'sourceObjects':[o.name for o in row],'crownCalibration':crown}
# Authored PBR materials, exportable glTF nodes only. Scene world neutral; no embedded reference photo.
old_materials=set(bpy.data.materials);old_images=set(bpy.data.images)
authored_images={}
def tex(name,noncolor=False):
 if name not in authored_images:
  im=bpy.data.images.load(str(textures/(name+'.png')),check_existing=False);im.name='Authored Pudong '+name;im.colorspace_settings.name='Non-Color' if noncolor else 'sRGB';im.pack();authored_images[name]=im
 return authored_images[name]
def mat(name,rgb,metal=.0,rough=.4,image=None,orm=None,emit=None):
 m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*rgb,1);n=m.node_tree.nodes;L=m.node_tree.links;p=n.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if image:
  t=n.new('ShaderNodeTexImage');t.image=tex(image);t.extension='REPEAT';L.new(t.outputs['Color'],p.inputs['Base Color'])
 if orm:
  t=n.new('ShaderNodeTexImage');t.image=tex(orm,True);t.extension='REPEAT';s=n.new('ShaderNodeSeparateColor');L.new(t.outputs['Color'],s.inputs['Color']);L.new(s.outputs['Green'],p.inputs['Roughness']);L.new(s.outputs['Blue'],p.inputs['Metallic'])
 if emit:
  t=n.new('ShaderNodeTexImage');t.image=tex(emit);t.extension='REPEAT';L.new(t.outputs['Color'],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.20
 return m
materials={
 'swfc':mat('Pudong | SWFC steel blue-silver curtain wall',(.24,.34,.39),.20,.24,'swfc-base','swfc-orm','swfc-emit'),
 'swfcframe':mat('Pudong | SWFC recessed silver mullion',(.20,.24,.27),.65,.32),
 'jm':mat('Pudong | Jin Mao stainless silver / warm-grey glazing',(.30,.34,.35),.32,.24,'jinmao-base','jinmao-orm','jinmao-emit'),
 'jmcrown':mat('Pudong | Jin Mao silver crown cap',(.41,.44,.46),.62,.26),
 'shanghai':mat('Pudong | Shanghai Tower blue-green curtain wall',(.16,.24,.29),.16,.24,'shanghai-base','shanghai-orm','shanghai-emit'),
 'pearl':mat('Pudong | Pearl red-violet pane and silver lattice',(.30,.14,.21),.25,.25,'pearl-base'),
 'concrete':mat('Pudong | Pearl pale concrete support',(.48,.49,.50),.0,.62),
 'trim':mat('Pudong | Pearl brushed stainless trim',(.33,.35,.37),.68,.30),
 'glass':mat('Pudong | Pearl recessed tinted glass',(.055,.078,.105),.18,.19),
 'spire':mat('Pudong | Pearl spire steel',(.40,.42,.44),.66,.33)
}
for role,row in groups.items():
 for o in row:
  g=o.data
  # Preserve source authored physical IFC Surface mapping: one nominal tile per source bay,
  # convert to deterministic repeated 16x16 panel tile. Shanghai loft Bays maps exactly 144 divisions.
  orig_name='Bays' if role=='shanghai' else 'IFC Surface'
  orig=g.uv_layers.get(orig_name)
  uv=g.uv_layers.new(name='Pudong metric panel UV',do_init=False);g.uv_layers.active=uv;uv.active_render=True
  if role=='shanghai':
   for i in range(len(uv.data)):u,v=orig.data[i].uv;uv.data[i].uv=(u*9,v*(632/4.5/16))
  elif role in ['swfc','jinmao'] and orig:
   for i in range(len(uv.data)):u,v=orig.data[i].uv;uv.data[i].uv=(u/16,v/16)
  elif role=='pearl':
   # Cylindrical panel direction on actual native sphere geometry; unwrap each polygon seam.
   anchor=anchors[role]
   for f in g.polygons:
    pts=[o.matrix_world@g.vertices[g.loops[i].vertex_index].co for i in f.loop_indices];a=[math.atan2(p.y-anchor.y,p.x-anchor.x)/(2*math.pi)%1 for p in pts]
    if max(a)-min(a)>.5:a=[x+1 if x<.5 else x for x in a]
    for i,x,p in zip(f.loop_indices,a,pts):uv.data[i].uv=(x*6,p.z/16)
  else:
   # Only solid crown/trim parts without an authored UV map.
   for f in g.polygons:
    for i in f.loop_indices:
     p=o.matrix_world@g.vertices[g.loops[i].vertex_index].co;uv.data[i].uv=(p.x/60,p.z/64)
  for s in o.material_slots:
   nm=s.name
   if role=='swfc':k='swfcframe' if 'mullion' in nm.lower() else 'swfc'
   elif role=='jinmao':k='jmcrown' if 'crown' in nm.lower() else 'jm'
   elif role=='shanghai':k='shanghai'
   else:k='pearl' if 'lattice' in nm else 'concrete' if 'concrete' in nm else 'trim' if 'trim' in nm else 'glass' if 'glass' in nm else 'spire'
   s.material=materials[k]
# Narrow 3.88m gap in inherited Jin Mao upper/lower source seam. Retain all source vertices;
# bounded connector is local between lower tier top and first upper silhouette, not new massing.
lower=bpy.data.objects['Jin Mao physical stepped lower tier.009'];upper=split['jinmao']
lp=[lower.matrix_world@v.co for v in lower.data.vertices];lowZ=max(p.z for p in lp)
up=[upper.matrix_world@v.co for v in upper.data.vertices];hiZ=min(p.z for p in up)
ring=[v for v in lp if abs(v.z-lowZ)<.01];ctr=sum(ring,Vector())/len(ring);ring.sort(key=lambda v:math.atan2(v.y-ctr.y,v.x-ctr.x))
if 0<hiZ-lowZ<5 and len(ring)==8:
 vs=ring+[Vector((v.x,v.y,hiZ)) for v in ring];fs=[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)]
 m=bpy.data.meshes.new('inferred Jin Mao source seam skin');m.from_pydata(vs,[],fs);o=bpy.data.objects.new('Jin Mao bounded source seam connector',m);col.objects.link(o);m.materials.append(materials['jm'])
 u=m.uv_layers.new(name='Pudong metric panel UV');
 for f in m.polygons:
  for i in f.loop_indices:
   p=m.vertices[m.loops[i].vertex_index].co;u.data[i].uv=((p.x+p.y)/50,p.z/64)
 keep.add(o);groups['jinmao'].append(o);report['heroes']['jinmao']['inferredSeamConnectorHeightM']=hiZ-lowZ
# Drop every original photo texture/material/world; no source private pixels are retained.
for m in list(old_materials):bpy.data.materials.remove(m,do_unlink=True)
for im in list(old_images):bpy.data.images.remove(im,do_unlink=True)
scene.world=bpy.data.worlds.new('Pudong neutral sky');scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.38,.49,.65,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.8
for w in list(bpy.data.worlds):
 if w!=scene.world:bpy.data.worlds.remove(w,do_unlink=True)
bpy.data.orphans_purge(do_recursive=True)
bpy.context.view_layer.update()
for role,row in groups.items():
 pts=np.array([list(o.matrix_world@v.co) for o in row for v in o.data.vertices]);b=[pts.min(0).tolist(),pts.max(0).tolist()];report['heroes'][role]['finalBoundsENZ']=b;report['heroes'][role]['finalObjects']=[o.name for o in row];assert abs(b[1][2]-anchors[role].z)<.1
report['outputImageNames']=[im.name for im in bpy.data.images];assert all(n.startswith('Authored Pudong ') for n in report['outputImageNames']),report['outputImageNames']
assert all(o.type=='MESH' for o in bpy.data.objects)
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
for o in bpy.data.objects:o.select_set(o in keep)
bpy.context.view_layer.objects.active=next(iter(keep))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Pudong-phase2-hero-master.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'Pudong-phase2-hero.glb'),export_format='GLB',use_selection=True,export_yup=True,export_materials='EXPORT',export_extras=True)
(out/'pudong-hero-report.json').write_text(json.dumps(report,indent=2))
print('PUDONG_ASSET_READY',out/'Pudong-phase2-hero.glb')
