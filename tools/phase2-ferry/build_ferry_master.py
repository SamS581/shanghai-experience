"""Preserve original GLB native imported mesh normals/UV/materials, no decimation.
Use optional small Cycles source proof only; contextual rig not stored in asset master."""
import bpy,sys,json,math,hashlib
from pathlib import Path
from mathutils import Vector
import argparse
ap=argparse.ArgumentParser()
ap.add_argument('--glb',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--render',action='store_true')
a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
bpy.ops.import_scene.gltf(filepath=str(a.glb))
meshes=[o for o in sc.objects if o.type=='MESH'];lights=[o for o in sc.objects if o.type=='LIGHT']
tri=0;ext=[Vector((1e10,)*3),Vector((-1e10,)*3)]
for o in meshes:
 o.data.calc_loop_triangles();tri+=len(o.data.loop_triangles)
 for v in o.bound_box:
  p=o.matrix_world@Vector(v)
  for i in range(3):ext[0][i]=min(ext[0][i],p[i]);ext[1][i]=max(ext[1][i],p[i])
assert tri==270286,tri
assert len(meshes)==84 and len(lights)==8,(len(meshes),len(lights))
assert max(abs(u-v) for u,v in zip(ext[0],(-5.3,-13.5,-5.12)))<2e-5,ext
assert max(abs(u-v) for u,v in zip(ext[1],(5.3,13.5,5.29)))<2e-5,ext
gates=[(o.name,o.get('ferryGateSide')) for o in sc.objects if 'ferryGateSide' in o]
assert sorted(x[1] for x in gates)==[-1,1],gates
rig=[]
for o in lights:
 q=o.matrix_world.to_quaternion();vec=q@Vector((0,0,-1));rig.append({'name':o.name,'type':o.data.type,'location':list(o.matrix_world.translation),'aim':list(vec),'powerBlenderUnits':o.data.energy})
 assert abs(vec.z+1)<1e-5,rig
for m in bpy.data.materials:
 if m.name.startswith('Ferry11 neutral thin pane'):m['comment']='Portable glTF thin dielectric alpha approximation to FCV1 (not exact shader); source photo allowed only as reference.'
for o in sc.objects:
 if o.type=='EMPTY' and o.get('asset'):o['blenderCoordinate']='X starboard +Y forward +Z up; source glTF X starboard -Z forward +Y up'
bpy.ops.file.pack_all()
master=a.out/'Ferry11-native-master.blend'
bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True)
report={'glbSHA256':hashlib.sha256(a.glb.read_bytes()).hexdigest(),'masterSHA256':hashlib.sha256(master.read_bytes()).hexdigest(),'meshCount':len(meshes),'triangleCount':tri,'lights':rig,'gates':gates,'blenderBounds':[list(v) for v in ext],'imageCount':len(bpy.data.images),'imagesPacked':sum(bool(i.packed_file) for i in bpy.data.images),'renderScope':'native isolated vessel with generic physical neutral sky; no mapped terminal/city/reflective river; not visual accuracy approval','proofs':[]}
def save():
 (a.out/'Ferry11-master-report.json').write_text(json.dumps(report,indent=2))
save()
if not a.render:sys.exit(0)
# Lightweight physical geometry proof. Keep rig/camera/world outside master.
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.cycles.max_bounces=6;sc.cycles.transparent_max_bounces=12
sc.render.resolution_x=640;sc.render.resolution_y=426;sc.render.resolution_percentage=100
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.world=bpy.data.worlds.new('Proof neutral overcast sky')
sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.61,.71,.83,1);sc.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.55
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0
sun_data=bpy.data.lights.new('Proof broad afternoon sun','SUN');sun_data.energy=1.6;sun_data.angle=math.radians(8)
sun=bpy.data.objects.new('Proof sun',sun_data);sc.collection.objects.link(sun);sun.rotation_euler=Vector((.4,-.5,-.75)).to_track_quat('-Z','Y').to_euler()
cam_data=bpy.data.cameras.new('Native proof camera');cam=bpy.data.objects.new('Native proof camera',cam_data);sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=25
def bc(v):return Vector((v[0],-v[2],v[1]))
for name,eye,target in [
 ('exterior',(-16,-1.07,18),(0,.3,0)),
 ('upper-ring',(4.5,1.65,-4.5),(2.3,1.4,4.0)),
 ('lower-saloon',(1.6,-1.07,-2.5),(0,-1.10,5.2))]:
 cam.location=bc(eye);cam.rotation_euler=(bc(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 path=a.out/(name+'.png');sc.render.filepath=str(path)
 bpy.ops.render.render(write_still=True)
 report['proofs'].append({'file':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'glTFLocalEye':eye,'glTFLocalTarget':target});save()
