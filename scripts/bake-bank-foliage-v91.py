"""Render normalized source-native Poly Haven Tree Small 02 crown, no baked scene light."""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Vector, Matrix
root=Path(sys.argv[sys.argv.index('--')+1]); out=root/'bake';out.mkdir(exist_ok=True)
o=bpy.data.objects['tree_small_02_LOD1']; m=o.data
m.calc_loop_triangles()
leafids=set(v for p in m.polygons if p.material_index==1 for v in p.vertices)
coords=[m.vertices[i].co for i in leafids]
lo=Vector([min(v[i] for v in coords) for i in range(3)]);hi=Vector([max(v[i] for v in coords) for i in range(3)])
mid=(lo+hi)*.5; half=(hi-lo)*.5
print('CROWN source LOD1',lo,hi,'native leaf vertex count',len(leafids),flush=True)
# create clean render-only scene, exact original source vertex / polygon mesh and UVs unchanged
sc=bpy.data.scenes.new('Bank source crown proof'); bpy.context.window.scene=sc;sc.collection.objects.link(o)
o.matrix_world=Matrix.Diagonal(Vector((1/half.x,1/half.y,1/half.z,1))) @ Matrix.Translation(-mid)
for i,mat in enumerate(o.data.materials):
 n=mat.node_tree.nodes; l=mat.node_tree.links; outnode=n.get('Material Output')
 for e in list(outnode.inputs['Surface'].links):l.remove(e)
 if i==2:
  t=n.new('ShaderNodeBsdfTransparent');l.new(t.outputs['BSDF'],outnode.inputs['Surface']);continue
 # Preserve original source image nodes and original UV transform; diffuse emitted directly, no lighting baked.
 rgb=n.get('Image Texture.001'); em=n.new('ShaderNodeEmission');l.new(rgb.outputs['Color'],em.inputs['Color'])
 if i==1:
  t=n.new('ShaderNodeBsdfTransparent'); mix=n.new('ShaderNodeMixShader')
  alpha=n.get('Image Texture.004');l.new(alpha.outputs['Color'],mix.inputs[0]);l.new(t.outputs['BSDF'],mix.inputs[1]);l.new(em.outputs['Emission'],mix.inputs[2]);l.new(mix.outputs[0],outnode.inputs['Surface'])
 else:l.new(em.outputs['Emission'],outnode.inputs['Surface'])
# Blender source path image references use original 8k filenames; local 1k canonical source maps supplied explicitly.
for i in bpy.data.images:
 p=i.filepath
 if 'tree_small_02' not in p:continue
 matches=list((root/'textures').glob(i.name.rsplit('.',1)[0]+'_1k.*'))
 if matches:
  i.filepath=str(matches[0]);i.reload()
 print('IMAGE',i.name,i.filepath,tuple(i.size),flush=True)
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.cycles.use_denoising=False
sc.cycles.max_bounces=2;sc.cycles.transparent_max_bounces=32;sc.render.film_transparent=True
sc.render.resolution_x=sc.render.resolution_y=512;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.color_depth='8'
sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.view_settings.exposure=0;sc.view_settings.gamma=1
sc.render.threads_mode='FIXED';sc.render.threads=4
camera=bpy.data.cameras.new('Source orthographic axis');cam=bpy.data.objects.new('Source axis cam',camera);sc.collection.objects.link(cam);sc.camera=cam;camera.type='ORTHO';camera.ortho_scale=2
# Camera direction +X, +Y, +Z; planes have in-world basis right/up exactly captured. Two disjoint normalized depth slabs each.
info={'source':'Tree Small 02, CC0, Poly Haven. LOD1 source geometry and source UV/emission, no scene light','nativeBounds':[list(lo),list(hi)],'sourceLeafVertices':len(leafids),'sourceTrianglesByMaterial':[sum(t.material_index==k for t in m.loop_triangles) for k in range(3)],'tiles':[]}
poses=[('x',Vector((1,0,0)),Vector((0,0,1))),('y',Vector((0,1,0)),Vector((0,0,1))),('z',Vector((0,0,1)),Vector((0,1,0)))]
for name,d,up in poses:
 right=(-d).cross(up).normalized(); rot=Matrix((right,up,d)).transposed()
 cam.location=d*4;cam.rotation_mode='QUATERNION';cam.rotation_quaternion=rot.to_quaternion()
 for layer,clips in enumerate([(3.00001,4),(4.00001,5),(3.00001,5)]):
  camera.clip_start,camera.clip_end=clips
  fn=f'{name}{layer}.png';sc.render.filepath=str(out/fn);bpy.ops.render.render(write_still=True)
  info['tiles'].append({'file':fn,'axis':list(d),'right':list(right),'up':list(up),'offset':[.5,-.5,None][layer],'clips':clips})
(out/'bake.json').write_text(json.dumps(info,indent=2))
