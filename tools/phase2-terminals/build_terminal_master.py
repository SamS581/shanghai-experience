"""Pack actual native terminal GLB and isolate proof cameras; no geometry decimation."""
import bpy,sys,json,math,hashlib
from pathlib import Path
from mathutils import Vector
import argparse
ap=argparse.ArgumentParser()
ap.add_argument('--glb',type=Path,required=True);ap.add_argument('--route',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--render',action='store_true')
a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
bpy.ops.import_scene.gltf(filepath=str(a.glb))
meshes=[o for o in sc.objects if o.type=='MESH'];lights=[o for o in sc.objects if o.type=='LIGHT']
tri=0;ext=[Vector((1e10,)*3),Vector((-1e10,)*3)]
for o in meshes:
 o.data.calc_loop_triangles();tri+=len(o.data.loop_triangles)
 for v in o.bound_box:
  p=o.matrix_world@Vector(v)
  for i in range(3):ext[0][i]=min(ext[0][i],p[i]);ext[1][i]=max(ext[1][i],p[i])
assert tri==201658,tri
assert len(lights)==30,len(lights)
toggles=[o for o in sc.objects if 'terminalState' in o]
assert sorted((o['terminalBank'],o['terminalState']) for o in toggles)==sorted([(b,k) for b in ['west','east'] for k in ['barrier-closed','plate-open','plate-open','plate-open']])
def select(bank='none'):
 for o in toggles:
  on=(o['terminalBank']==bank and o['terminalState']=='plate-open') or (o['terminalBank']!=bank and o['terminalState']=='barrier-closed')
  for child in [o]+list(o.children_recursive):
   child.hide_render=not on;child.hide_viewport=not on
select()
spots=[o for o in lights if o.data.type=='SPOT']
assert len(spots)==10
for o in spots:
 direction=o.matrix_world.to_quaternion()@Vector((0,0,-1))
 assert abs(direction.z+1)<1e-5,(o.name,direction)
bpy.ops.file.pack_all()
master=a.out/'Phase2-paired-terminals-master.blend';bpy.ops.wm.save_as_mainfile(filepath=str(master),compress=True)
data=json.loads(a.route.read_text());report={'glbSHA256':hashlib.sha256(a.glb.read_bytes()).hexdigest(),'masterSHA256':hashlib.sha256(master.read_bytes()).hexdigest(),'meshes':len(meshes),'triangles':tri,'lights':len(lights),'spotlights':len(spots),'blenderBounds':[list(v) for v in ext],'imageCount':len(bpy.data.images),'imagesPacked':sum(bool(i.packed_file) for i in bpy.data.images),'toggleCount':len(toggles),'renderScope':'isolated terminals at authored metric grade; contextual water plane and neutral sky added for proof only; no city, vessel or real lighting calibration','proofs':[]}
def save():(a.out/'Phase2-terminal-master-report.json').write_text(json.dumps(report,indent=2))
save()
if not a.render:sys.exit(0)
sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.cycles.max_bounces=5;sc.cycles.transparent_max_bounces=8
sc.render.resolution_x=640;sc.render.resolution_y=426;sc.render.resolution_percentage=100;sc.render.threads_mode='FIXED';sc.render.threads=2
sc.world=bpy.data.worlds.new('Proof neutral overcast sky')
sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.61,.71,.83,1);sc.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.55
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0
sun_data=bpy.data.lights.new('Proof broad sun','SUN');sun_data.energy=1.6;sun_data.angle=math.radians(8)
sun=bpy.data.objects.new('Proof sun',sun_data);sc.collection.objects.link(sun);sun.rotation_euler=Vector((.4,-.5,-.75)).to_track_quat('-Z','Y').to_euler()
# Only for proof: water of pure approximate brown-green roughness, not included in asset.
bpy.ops.mesh.primitive_plane_add(size=3300,location=(750,-710,-2.4));w=bpy.context.object;w.name='Proof contextual water, not asset'
m=bpy.data.materials.new('Proof water');m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.09,.12,.10,1);bs.inputs['Roughness'].default_value=.19;bs.inputs['Metallic'].default_value=.03;w.data.materials.append(m)
cam_data=bpy.data.cameras.new('Native proof camera');cam=bpy.data.objects.new('Native proof camera',cam_data);sc.collection.objects.link(cam);sc.camera=cam;cam.data.lens=26
def bc(v):return Vector((v[0],-v[1],v[2]))
def pose(bank,arc,lateral=0,eye=0):
 r=data['routes'][bank];i=next((i for i in range(1,len(r)) if r[i]['arc']>=arc),len(r)-1);p,q=r[i-1],r[i];t=max(0,min(1,(arc-p['arc'])/(q['arc']-p['arc'])));d=Vector((q['en'][0]-p['en'][0],q['en'][1]-p['en'][1]));d.normalize();return (p['en'][0]*(1-t)+q['en'][0]*t-d.y*lateral,p['en'][1]*(1-t)+q['en'][1]*t+d.x*lateral,p['y']*(1-t)+q['y']*t+eye)
for name,bank,arc,targetArc,offset in [('west-gate','west',12.5,23,0),('west-gangway','west',40,55,.0),('east-gangway','east',15,29,.0)]:
 select(bank);eye=pose(bank,arc,offset,1.65);target=pose(bank,targetArc,0,1.34)
 cam.location=bc(eye);cam.rotation_euler=(bc(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 path=a.out/(name+'.png');sc.render.filepath=str(path);bpy.ops.render.render(write_still=True)
 report['proofs'].append({'file':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'eyeESY':eye,'targetESY':target,'bank':bank,'arcM':arc});save()
