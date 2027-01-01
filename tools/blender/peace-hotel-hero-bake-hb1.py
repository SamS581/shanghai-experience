"""Resume HB1 exact source master without rebuilding geometry.
blender -b HB1-source.blend -t 6 --python tools/blender/peace-hotel-hero-bake-hb1.py -- --output PATH --samples 64 --resolution 1024
"""
import bpy,sys,json
from pathlib import Path
import argparse
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
p=argparse.ArgumentParser();p.add_argument('--output',required=True);p.add_argument('--samples',type=int,default=64);p.add_argument('--resolution',type=int,default=2048);a=p.parse_args(argv)
out=Path(a.output).resolve();out.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
scene.cycles.samples=a.samples;scene.cycles.device='CPU';scene.cycles.use_denoising=True
scene.render.threads_mode='FIXED';scene.render.threads=6
o=bpy.data.objects['HB1 source-conditioned central portal'];mesh=o.data
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
uv0=mesh.uv_layers['UV0_metric'];uv1=mesh.uv_layers['UV1_unique'];mesh.uv_layers.active=uv1;uv1.active_render=True
# Bake base-color texture from authored shader; preserve per-material scalar metal/roughness and emission.
def bake(name,typ,colorspace):
    im=bpy.data.images.new(name,a.resolution,a.resolution,alpha=False);im.colorspace_settings.name=colorspace
    for m in o.data.materials:
        n=m.node_tree.nodes;node=n.new('ShaderNodeTexImage');node.name='HB1_BAKE_TARGET';node.image=im;n.active=node
    scene.render.bake.margin=4
    if typ=='DIFFUSE':bpy.ops.object.bake(type=typ,pass_filter={'COLOR'})
    else:bpy.ops.object.bake(type=typ)
    im.filepath_raw=str(out/(name+'.png'));im.file_format='PNG';im.save()
    for m in o.data.materials:
        n=m.node_tree.nodes;n.remove(n.get('HB1_BAKE_TARGET'))
    return im
# Diffuse color misses metallic-only materials: use emission override for exact authored base-color only.
for m in o.data.materials:
    n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF');output=n.get('Material Output');em=n.new('ShaderNodeEmission');em.name='HB1_EMIT_COLOR';source=bs.inputs['Base Color'];em.inputs[0].default_value=source.default_value
    if source.is_linked:l.new(source.links[0].from_socket,em.inputs[0])
    l.new(em.outputs[0],output.inputs['Surface'])
base=bake('HB1-albedo','EMIT','sRGB')
for m in o.data.materials:
    n=m.node_tree.nodes;l=m.node_tree.links;l.new(n.get('Principled BSDF').outputs[0],n.get('Material Output').inputs['Surface']);n.remove(n.get('HB1_EMIT_COLOR'))
ao=bake('HB1-ao','AO','Non-Color')
scene.render.bake.normal_space='TANGENT'
normal=bake('HB1-normal','NORMAL','Non-Color')
# Blender glTF exporter recognizes standard glTF Material Output group Occlusion input.
grp=bpy.data.node_groups.new('glTF Material Output','ShaderNodeTree');grp.interface.new_socket(name='Occlusion',in_out='INPUT',socket_type='NodeSocketFloat')
for m in o.data.materials:
    n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF');uv=n.new('ShaderNodeUVMap');uv.uv_map='UV1_unique'
    al=n.new('ShaderNodeTexImage');al.image=base;l.new(uv.outputs[0],al.inputs[0]);l.new(al.outputs['Color'],bs.inputs['Base Color'])
    oc=n.new('ShaderNodeTexImage');oc.image=ao;l.new(uv.outputs[0],oc.inputs[0]);g=n.new('ShaderNodeGroup');g.node_tree=grp;l.new(oc.outputs['Color'],g.inputs['Occlusion'])
    for link in list(bs.inputs['Normal'].links):l.remove(link)
    nt=n.new('ShaderNodeTexImage');nt.image=normal;l.new(uv.outputs[0],nt.inputs[0]);nm=n.new('ShaderNodeNormalMap');nm.uv_map='UV1_unique';nm.inputs['Strength'].default_value=.65;l.new(nt.outputs['Color'],nm.inputs['Color']);l.new(nm.outputs['Normal'],bs.inputs['Normal'])
mesh.uv_layers.active=uv0;uv0.active_render=True
bpy.ops.export_scene.gltf(filepath=str(out/'HB1-hero.glb'),export_format='GLB',export_texcoords=True,export_normals=True,export_materials='EXPORT',export_yup=True,export_apply=True,export_cameras=False,export_lights=False)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'HB1-baked.blend'))
