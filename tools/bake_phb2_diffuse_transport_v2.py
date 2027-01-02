"""PHB2 source-exact HQ fixture-only separate DIRECT/INDIRECT seed batches. Audit-only default.
Run explicitly authorized --bake ROLE in exclusive bounded CPU slot.
Physically traced scene materials and blockers, no sky or street light, no old
irradiance, no glossy pass, no view-dependent reflection baked into texture.
"""
import bpy,sys,json,hashlib,time,argparse
from pathlib import Path
import numpy as np
from mathutils import Vector
ap=argparse.ArgumentParser()
ap.add_argument('--uv',type=Path,required=True)
ap.add_argument('--packed-audit',type=Path,required=True)
ap.add_argument('--source-build-report',type=Path,required=True)
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--bake',choices=['clay','ceramic','frame'])
ap.add_argument('--tier',choices=['preview','full'],default='preview')
ap.add_argument('--samples',choices=[32,64],type=int,default=32)
ap.add_argument('--passes',nargs='+',choices=['direct','indirect'],default=['direct','indirect'])
ap.add_argument('--seeds',nargs='+',type=int,choices=[137,719],default=[137,719])
ap.add_argument('--threads',choices=[1,2],type=int,default=1)
a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def digest(x):return hashlib.sha256(x.tobytes()).hexdigest()
p=json.loads(a.packed_audit.read_text());u=json.loads((a.uv/'uv-audit.json').read_text());q=json.loads(a.source_build_report.read_text())
assert p['packedSHA256']==sha(Path(bpy.data.filepath)) and p['candidateTriangles']==871227 and not p['rendered']
assert u['sourceSceneSHA256']=='290c3ddb0252717389adb338a8ad302c852b96d2dd13a5c4d528bcddd9becef1'
s=bpy.context.scene
objects=[o for o in s.objects if o.type=='MESH'];new=[o for o in objects if o.get('source_tag')=='hero-extension'];lights=[o for o in s.objects if o.type=='LIGHT']
assert len(objects)==117 and sum(len(o.data.polygons) for o in objects)==871227 and len(new)==3 and len(lights)==316
assert s.camera.name=='Exact V89 Mid195' and (s.camera.location-Vector([0,0,1.5380000039935093])).length<1e-6
assert abs(s.world.node_tree.nodes['Background'].inputs['Strength'].default_value-1/.45)<1e-6
assert abs(s.view_settings.exposure-2.4)<1e-6 and s.view_settings.view_transform=='AgX'
for l in q['lights']:
 ob=s.objects.get(l['name']);assert ob and ob.type=='LIGHT' and (ob.location-Vector(l['pos'])).length<.00005 and abs(ob.data.energy-l['renderRelativeW'])<1e-5 and abs(ob.data.size-l['widthM'])<1e-5 and abs(ob.data.size_y-l['depthM'])<1e-5
 aim=(Vector(l['aim'])-ob.location).normalized();direction=ob.rotation_euler.to_quaternion()@Vector((0,0,-1));assert abs(aim.dot(direction)-1)<1e-5
assert len(q['lights'])==306 and q['fixtureScale']==13.32
assert len([im for im in bpy.data.images if im.packed_file])==45 and not [im.name for im in bpy.data.images if im.source=='FILE' and not im.packed_file]
report={'packedSHA256':p['packedSHA256'],'sourceSceneSHA256':u['sourceSceneSHA256'],'sourceFixtureRigExact':True,'nativeObjects':len(objects),'nativeLights':len(lights),'newGeometryTriangleCount':sum(len(o.data.polygons) for o in new),'packedSourceImages':45,'uvAuditSHA256':sha(a.uv/'uv-audit.json'),'meshUVs':[],'baked':False,'limits':'Fixture-only relative authored photometry retained; no sky, native street sources, glossy, old baked irradiance or calibrated photometry. Only actual renderer result can qualify improvement.'}
targets={}
for r in u['meshes']:
 ob=next(o for o in new if o.get('source_mesh_id')==r['sourceMesh']);me=ob.data
 n=len(me.vertices);assert n==r['nativeExpandedCornerCount'] and len(me.polygons)==r['triangles'] and not me.uv_layers.get('uv2') and not me.uv_layers.get('phb2LightUV')
 assert len(me.materials)==1 and not me.materials[0].get('source_lightmap_not_reapplied')
 verts=np.empty(n*3,np.float32);me.vertices.foreach_get('co',verts);assert digest(verts)==r['sourcePositionSHA256']
 loops=np.empty(n,np.int32);me.loops.foreach_get('vertex_index',loops);assert np.array_equal(loops,np.arange(n,dtype=np.int32))
 before={}
 for uv in me.uv_layers:
  v=np.empty(n*2,np.float32);uv.data.foreach_get('uv',v);before[uv.name]=digest(v)
 path=a.uv/r['uvFile'];assert path.stat().st_size==r['uvBytes'] and sha(path)==r['uvSHA256']
 tex=np.fromfile(path,'<f4').reshape(n,2);assert np.isfinite(tex).all() and tex.min()>=0 and tex.max()<=1
 layer=me.uv_layers.new(name='phb2LightUV');layer.data.foreach_set('uv',tex.ravel());out=np.empty(n*2,np.float32);layer.data.foreach_get('uv',out)
 assert np.array_equal(out,tex.ravel()) and digest(out)==r['uvSHA256']
 after={}
 for uv in me.uv_layers:
  if uv.name=='phb2LightUV':continue
  v=np.empty(n*2,np.float32);uv.data.foreach_get('uv',v);after[uv.name]=digest(v)
 assert before==after
 report['meshUVs'].append({'role':r['name'],'sourceMesh':r['sourceMesh'],'exactPositionAndLoopOrder':True,'oldUVsUnchanged':True,'oldUVHashes':before,'newUVHash':r['uvSHA256'],'atlasSize':r['atlasSize'],'atlasPreviewSize':r['previewAtlasSize'],'interiorPixelOverlap':r['interiorOverlapPixels']})
 targets[r['name']]=(ob,r)
(a.out/'phb2-bake-preflight.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2),flush=True)
if not a.bake:sys.exit(0)
# Explicit comparative fixture-only bake. Source materials (including physically
# authored relief, normal maps and blocked geometry) remain unchanged. Other two
# PHB2 roles and all context stay in scene as coloured physical occluders.
s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=0.
street=[o for o in lights if o.name.startswith('Native lightrow ')]
assert len(street)==10
for o in street:o.data.energy=0.
area=[o for o in lights if o.name.startswith('V85 band')];assert len(area)==306
total_energy=sum(o.data.energy for o in area);assert abs(total_energy-1390.34163535)<.00001
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=a.samples;s.cycles.use_denoising=False;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=4;s.cycles.transmission_bounces=4
# Source integrator already uses light tree and authored indirect clamp 10.
# Retain both rather than invent a new artistic clamp or sampling distribution.
assert s.cycles.use_light_tree and s.cycles.sample_clamp_direct==0. and s.cycles.sample_clamp_indirect==10.
s.cycles.use_animated_seed=False
s.render.threads_mode='FIXED';s.render.threads=a.threads
ob,r=targets[a.bake];W,H=r['previewAtlasSize'] if a.tier=='preview' else r['atlasSize'];padding=2 if a.tier=='preview' else 4
mat=ob.data.materials[0];assert mat.use_nodes
# Hold exact role material, source UV ownership and all occluding geometry.
bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
ob.data.uv_layers.active=ob.data.uv_layers['phb2LightUV']
assert sorted(set(a.passes))==sorted(a.passes) and sorted(set(a.seeds))==sorted(a.seeds)
batch=[]
for kind in a.passes:
 for seed in a.seeds:
  name=f'{a.bake}-{a.tier}-{kind}-seed{seed}-{a.samples}spp'
  file=a.out/(name+'-fixture-diffuse-linear.npy');meta=a.out/(name+'-report.json')
  # A partial/cancelled prior run may leave verified pass results; never overwrite
  # or adopt without metadata+SHA match and exact source inputs.
  if file.exists() and meta.exists():
   rr=json.loads(meta.read_text());assert rr['rawSHA256']==sha(file) and rr['packedSHA256']==p['packedSHA256'] and rr['uvAuditSHA256']==report['uvAuditSHA256'] and rr['role']==a.bake and rr['tier']==a.tier and rr['samples']==a.samples and rr['seed']==seed and rr['passKind']==kind
   batch.append(rr);print('VERIFIED EXISTING',name,flush=True);continue
  assert not file.exists() and not meta.exists(),'Incomplete previous raw output; move aside or explicitly recover'
  image=bpy.data.images.new('PHB2 source rig '+name,width=W,height=H,alpha=True,float_buffer=True);image.colorspace_settings.name='Non-Color';image.generated_color=(0,0,0,0)
  node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=image;mat.node_tree.nodes.active=node
  s.cycles.seed=seed;s.render.bake.use_pass_direct=kind=='direct';s.render.bake.use_pass_indirect=kind=='indirect';s.render.bake.use_pass_color=False;s.render.bake.use_clear=True;s.render.bake.margin=padding;s.render.bake.margin_type='EXTEND'
  print('HQ START',name,flush=True);start=time.monotonic();bpy.ops.object.bake(type='DIFFUSE',pass_filter={kind.upper()},margin=padding,use_clear=True,uv_layer='phb2LightUV')
  values=np.empty(W*H*4,np.float32);image.pixels.foreach_get(values);values=values.reshape(H,W,4)
  assert np.isfinite(values).all();valid=values[:,:,3]>.5;assert valid.sum()>0 and valid.sum()<W*H,'Bake alpha must provide a non-empty bounded coverage mask'
  rgb=values[:,:,:3][valid];assert (rgb>=-1e-6).all(),'Unexpected negative diffuse transport'
  # Physically valid zero is acceptable, notably direct in correctly occluded charts.
  temp=a.out/(name+'.tmp.npy');np.save(temp,values);temp.replace(file)
  result={**report,'baked':True,'role':a.bake,'tier':a.tier,'size':[W,H],'samples':a.samples,'seed':seed,'threads':a.threads,'seconds':time.monotonic()-start,'sourceRelativeAreaRadiantPower':total_energy,'worldStrength':0.,'sourceStreetLightsDisabled':10,'pass':'DIFFUSE '+kind.upper()+' only, COLOR disabled','passKind':kind,'paddingPixels':padding,'rawLinearRGBCoverage':int(valid.sum()),'positiveCoveredTexels':int((rgb.max(-1)>1e-8).sum()),'rgbMedian':np.median(rgb,axis=0).tolist(),'rgbP95':np.percentile(rgb,95,axis=0).tolist(),'min':float(rgb.min()),'max':float(rgb.max()),'rawSHA256':sha(file),'rawBytes':file.stat().st_size,'origin':'Bottom-left, Blender raw float RGBA; alpha coverage; source-relative units not measured.','lightTree':bool(s.cycles.use_light_tree),'adaptiveSamplingSetting':bool(s.cycles.use_adaptive_sampling),'adaptiveThreshold':float(s.cycles.adaptive_threshold),'sourceSampleClampDirect':float(s.cycles.sample_clamp_direct),'sourceSampleClampIndirect':float(s.cycles.sample_clamp_indirect),'independentSeedRequested':True}
  tmp=a.out/(name+'.report.tmp');tmp.write_text(json.dumps(result,indent=2)+'\n');tmp.replace(meta);batch.append(result);print('HQ COMPLETED',name,json.dumps(result),flush=True)
  mat.node_tree.nodes.remove(node);bpy.data.images.remove(image)
(a.out/(a.bake+'-'+a.tier+'-hq-batch-report.json')).write_text(json.dumps({'batches':batch,'allCompleted':True},indent=2))
