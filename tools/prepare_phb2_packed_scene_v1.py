"""Audit exact native PHB2 packed Cycles scene and save render-ready settings.
No render. Preserve source fixture/watts; full prior benchmark settings, CPU 1 by default.
"""
import bpy,json,sys,math,hashlib,argparse
from pathlib import Path
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--baseline-report',type=Path,required=True);ap.add_argument('--hero-report',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);args=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);base=json.loads(args.baseline_report.read_text());hero=json.loads(args.hero_report.read_text())
assert base['sourceGeometryTriangles']==847383 and hero['sourceGeometryTriangles']==871227
assert base['lights']==hero['lights'] and base['fixtureScale']==hero['fixtureScale']==13.32
assert not hero['rendered'];s=bpy.context.scene
objects=[o for o in s.objects if o.type=='MESH'];lights=[o for o in s.objects if o.type=='LIGHT'];assert len(objects)==117 and sum(len(o.data.polygons) for o in objects)==871227 and len(lights)==316
new=[o for o in objects if o.get('source_tag')=='hero-extension'];assert len(new)==3 and sum(len(o.data.polygons) for o in new)==65372
for o in new:assert o.data.uv_layers.get('uv2') is None and all(not m.get('source_lightmap_not_reapplied') for m in o.data.materials)
assert s.camera.name=='Exact V89 Mid195' and (s.camera.location-Vector([0,0,1.5380000039935093])).length<1e-6
for q in hero['lights']:
 ob=s.objects.get(q['name']);assert ob and ob.type=='LIGHT' and (ob.location-Vector(q['pos'])).length<.00005 and abs(ob.data.energy-q['renderRelativeW'])<1e-5 and abs(ob.data.size-q['widthM'])<1e-5 and abs(ob.data.size_y-q['depthM'])<1e-5
 aim=(Vector(q['aim'])-ob.location).normalized();direct=ob.rotation_euler.to_quaternion()@Vector((0,0,-1));assert abs(aim.dot(direct)-1)<1e-5
assert not [im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file]
# Exact earlier actual source full benchmark settings; explicit display
# exposure hypothesis and restored full source relative sky share.
s.render.resolution_x=640;s.render.resolution_y=410;s.render.resolution_percentage=100;s.render.threads_mode='FIXED';s.render.threads=1;s.cycles.samples=32;s.cycles.use_denoising=False;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=4;s.cycles.transmission_bounces=4;s.cycles.device='CPU'
s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=1/.45;s.view_settings.view_transform='AgX';s.view_settings.exposure=2.4
v=s.view_layers[0]
for k in ['use_pass_z','use_pass_normal','use_pass_diffuse_color','use_pass_diffuse_direct','use_pass_diffuse_indirect','use_pass_glossy_color','use_pass_glossy_direct','use_pass_glossy_indirect','use_pass_emit','use_pass_environment','use_pass_ambient_occlusion']:setattr(v,k,True)
s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='32';s.render.image_settings.exr_codec='ZIP';s.render.filepath='//PHB2-mid195.exr'
args.out.mkdir(parents=True,exist_ok=True);p=args.out/'Palace-PHB2-Cycles-Mid195.blend';bpy.ops.wm.save_as_mainfile(filepath=str(p),compress=True)
r={'sourceTriangleCount':847383,'candidateTriangles':871227,'meshes':117,'newPhysicalMeshes':[{ 'name':o.name,'triangles':len(o.data.polygons),'uvLayers':list(o.data.uv_layers.keys()),'hasOldUV2':False} for o in new],'sourceUnchangedAreaFixtures':306,'sourceTotalLights':316,'sourcePhysicalFixtureRigExact':True,'packedImages':len([i for i in bpy.data.images if i.packed_file]),'unpackedImages':[],'camera':hero['camera'],'sameActualBenchmarkSettings':{'resolution':[640,410],'samples':32,'threads':1,'rawNoDenoise':True,'worldRelativeStrength':1/.45,'AgXEV':2.4,'maxBounces':6,'fixtureScale':13.32},'packedSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'packedBytes':p.stat().st_size,'rendered':False}
(args.out/'PHB2-packed-audit.json').write_text(json.dumps(r,indent=2));print(json.dumps(r,indent=2))

