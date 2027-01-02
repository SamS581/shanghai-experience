"""Mapped context geometry master, not hero facade production.
blender -b -t 4 --python tools/blender/metric_context.py -- reference/metric-context.json dist/metric/context.glb dist/metric/context.blend
Source footprints preserve direct metric coordinates. Approximate material and
heights are explicit in source; detailed historic assets replace these later.
"""
import bpy,json,sys,math,hashlib
from pathlib import Path
from mathutils import Vector
from mathutils.geometry import tessellate_polygon
args=sys.argv[sys.argv.index('--')+1:];source,glb,blend=map(Path,args[:3]);exclude=set()
east=set();west=set()
if len(args)>=4:
    path=Path(args[3]); assert hashlib.sha256(path.read_bytes()).hexdigest()=='67102bab3e2027b19d5bcc9c75220ff7fc732a765c7ea0ea82974dda29584ff3'
    exclusion=json.loads(path.read_text());east=set(exclusion['rootProxySuppressIDs']);assert not exclusion['remainingRootEastProxyIDs']
if len(args)>=5:
    path=Path(args[4]);assert hashlib.sha256(path.read_bytes()).hexdigest()=='30ba9cd6745289ca7eceb65b0174b91ef1170929bde06262b72edc46f5049e62'
    exclusion=json.loads(path.read_text());west=set(exclusion['rootProxySuppressIDs']);remaining=set(exclusion['remainingRootWestProxyIDs']);assert exclusion['metricContextSHA256']==hashlib.sha256(source.read_bytes()).hexdigest()
obj=json.loads(source.read_text()); bpy.ops.wm.read_factory_settings(use_empty=True)
if east:assert east=={b['id'] for b in obj['context'] if b['bank']=='east'},'Exact east proxy exclusion mismatch'
if west:assert west|remaining=={b['id'] for b in obj['context'] if b['bank']=='west'} and not west&remaining,'Exact west subset proxy exclusion mismatch'
assert not east&west;exclude=east|west
materials={}
for name,color,rough,metal in [('west_stone',(.43,.36,.29,1),.83,0),('west_roof',(.32,.28,.25,1),.81,0),('east_glass',(.16,.23,.29,1),.34,.25),('east_roof',(.29,.32,.34,1),.68,.1)]:
    m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=color;p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;materials[name]=m
chunks={}
for b in obj['context']:
    if b['id'] in exclude:continue
    r=b['ring'];r=r[:-1] if r[0]==r[-1] else r
    r=[tuple(v) for i,v in enumerate(r) if i==0 or v!=r[i-1]]
    if len(r)<3 or not 1<=b['height']<=650: continue
    e=[v[0] for v in r];s=[v[1] for v in r]
    # EN->Blender E,N,up. Ensure the roof polygon is counterclockwise.
    if sum(e[i]*(-s[(i+1)%len(r)])-e[(i+1)%len(r)]*(-s[i]) for i in range(len(r)))<0:r=r[::-1]
    h=b['height'];key=(b['bank'],math.floor(sum(e)/len(e)/200),math.floor(sum(s)/len(s)/200));v,f,m=chunks.setdefault(key,([],[],[]));n=len(r);off=len(v)
    v += [(x,-y,z) for z in [0,h] for x,y in r]
    for i in range(n):j=(i+1)%n;f.append((off+i,off+j,off+n+j,off+n+i));m.append(0)
    ring=[Vector((x,-y,h)) for x,y in r];look={tuple(p):i for i,p in enumerate(ring)}
    for tri in tessellate_polygon([ring]):
        ids=[p if isinstance(p,int) else look[tuple(p)] for p in tri];f.append(tuple(off+n+i for i in ids));m.append(1)
for (bank,x,y),(verts,faces,slots) in chunks.items():
    mesh=bpy.data.meshes.new(f'OSM {bank} {x} {y}');mesh.from_pydata(verts,[],faces);mesh.validate();mesh.update();o=bpy.data.objects.new(mesh.name,mesh);bpy.context.collection.objects.link(o)
    mesh.materials.append(materials['east_glass' if bank=='east' else 'west_stone']);mesh.materials.append(materials[bank+'_roof'])
    for poly,slot in zip(mesh.polygons,slots):poly.material_index=slot
    o['source']='OSM mapped footprint context; actual facade not modeled'
for p in (glb,blend):p.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(blend.resolve()));bpy.ops.export_scene.gltf(filepath=str(glb.resolve()),export_format='GLB',export_apply=True,export_extras=True)
print(json.dumps({'objects':len(chunks),'sourceFeatures':len(obj['context'])-len(exclude),'excludedEastFeatures':len(east),'excludedWestFeatures':len(west),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'glbBytes':glb.stat().st_size,'glbSHA256':hashlib.sha256(glb.read_bytes()).hexdigest()},sort_keys=True))
