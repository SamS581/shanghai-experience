"""One coherent Blender master from the deterministic native GLB. No render
or source-image baking here. Confirm import axes/triangle count before saving."""
import bpy,sys,hashlib,json,math,struct
import numpy as np
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];glb,report,blend,proof=map(Path,args)
d=json.loads(report.read_text());assert hashlib.sha256(glb.read_bytes()).hexdigest()==d['glbSHA256']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(glb.resolve()),merge_vertices=False)
meshes=[o for o in bpy.context.scene.objects if o.type=='MESH'];triangles=sum(len(o.data.loop_triangles) for o in meshes if not o.data.calc_loop_triangles())
# Blender's mesh constructor removes duplicate indexed faces and a
# degenerate repeated vertex triangle. Verify precisely these, not unexplained
# geometry loss, by inspecting the same GLB accessor streams.
raw=glb.read_bytes();n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);bb=memoryview(raw)[28+n:]
duplicate=0;degenerate=0
for m in g['meshes']:
 for q in m['primitives']:
  a=g['accessors'][q['indices']];v=g['bufferViews'][a['bufferView']];I=np.frombuffer(bb[v['byteOffset']:v['byteOffset']+v['byteLength']],{5123:'<u2',5125:'<u4'}[a['componentType']]).reshape(-1,3)
  R=(I[:,0]==I[:,1])|(I[:,1]==I[:,2])|(I[:,2]==I[:,0]);degenerate+=int(R.sum())
  ix=np.ascontiguousarray(np.sort(I[~R],axis=1));k=ix.view(np.dtype((np.void,ix.shape[1]*ix.dtype.itemsize))).reshape(-1);duplicate+=len(k)-len(np.unique(k))
assert len(meshes)==d['nativeMeshes'] and triangles+duplicate+degenerate==d['nativeTriangles'],(len(meshes),triangles,duplicate,degenerate)
assert duplicate==624 and degenerate==1
del bb,raw
bounds=[[],[],[]]
for o in meshes:
 for c in o.bound_box:
  v=o.matrix_world@Vector(c)
  for i in range(3):bounds[i].append(v[i])
bl=[min(x) for x in bounds];bh=[max(x) for x in bounds]
L,H=d['boundsEUpS'];expectedL=[L[0],-H[2],L[1]];expectedH=[H[0],-L[2],H[1]]
assert max(abs(x-y) for x,y in zip(bl+bh,expectedL+expectedH))<.003,(bl,bh,expectedL,expectedH)
# Actual source NanjingMid pose mapped into common absolute EN/up.
e,s=-118.06163622111475,-128.04055570477964
for name,bearing,elevation in [('Palace source eye height',195,4),('Peace source eye height',287,14)]:
 b=math.radians(bearing);el=math.radians(elevation);pos=Vector((e,-s,1.65));look=Vector((math.sin(b)*math.cos(el),math.cos(b)*math.cos(el),math.sin(el)))
 cam=bpy.data.cameras.new(name);cam.sensor_fit='VERTICAL';cam.angle=math.radians(51)
 o=bpy.data.objects.new(name,cam);bpy.context.collection.objects.link(o);o.location=pos;o.rotation_euler=look.to_track_quat('-Z','Y').to_euler()
 if not bpy.context.scene.camera:bpy.context.scene.camera=o
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
scene['source']='Phase2 WEST prior strongest native detailed heritage surfaces; absolute metres E/N/up, shared city origin';scene['source_origin']=d['worldAxis'];scene['source_glb_sha256']=d['glbSHA256'];scene['ground_datum']=0
scene.render.resolution_x=640;scene.render.resolution_y=410;scene.render.resolution_percentage=100
# All images inherited from embedded GLB; pack anything still external.
bpy.ops.file.pack_all()
unpacked=[im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file]
assert not unpacked,unpacked
bpy.ops.wm.save_as_mainfile(filepath=str(blend.resolve()),compress=True)
r={'glbSHA256':d['glbSHA256'],'blendSHA256':hashlib.sha256(blend.read_bytes()).hexdigest(),'blendBytes':blend.stat().st_size,'nativeMeshes':len(meshes),'triangles':triangles,'nativeGLBTriangles':d['nativeTriangles'],'duplicateIndexedFacesRemovedByBlender':duplicate,'degenerateRepeatedIndexFacesRemovedByBlender':degenerate,'boundsENU':[bl,bh],'maxAxisBoundsErrorM':max(abs(x-y) for x,y in zip(bl+bh,expectedL+expectedH)),'materials':len(bpy.data.materials),'images':len(bpy.data.images),'unpackedImages':unpacked,'nativeCameras':['Palace source eye height','Peace source eye height'],'actualVisualRender':False,'limits':'Verified import and Blender master only. Root integrated browser proof is separate.'}
proof.write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r),flush=True)
