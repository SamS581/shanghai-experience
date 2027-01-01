"""Private Blender-to-glTF candidate export for the new Dusk to Neon project.
Run in a fresh Blender process on the owner's existing CP1424 source BLEND.
Never push the output or original photo to public Git. The source is not modified.
"""
import bpy, hashlib, json, math, os, struct, sys, tempfile, zlib
from collections import Counter
from pathlib import Path
from mathutils import Vector

args=sys.argv[sys.argv.index('--')+1:]
output=Path(args[0]).resolve(); output.parent.mkdir(exist_ok=True,parents=True)
source=Path(bpy.data.filepath); proof=dict(sourceName=source.name,sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest())
sel=[]
for o in bpy.context.scene.objects:
    if o.type!='MESH' or o.hide_render: continue
    pts=[o.matrix_world@Vector(v) for v in o.bound_box]
    if min(v.x for v in pts)>=350: sel.append(o)
assert any(o.name=='measured upperLandmarks' for o in sel)
assert any(o.name=='Pearl tower CP1415' for o in sel)
# Preserve source mesh vertices and UVs, compact into one material-batched draw group.
proof['objects']=len(sel);proof['faceCount']=sum(len(o.data.polygons) for o in sel);proof['vertexCount']=sum(len(o.data.vertices) for o in sel)
proof['visibleObjectBounds']={o.name:[[round(v,5) for v in row] for row in [[min((o.matrix_world@Vector(q))[i] for q in o.bound_box) for i in range(3)],[max((o.matrix_world@Vector(q))[i] for q in o.bound_box) for i in range(3)]]] for o in sel if o.name in ['measured upperLandmarks','Pearl tower CP1415','mapped far east land actual bank','actual far east retaining shoreline']}
materials={m for o in sel for m in o.data.materials if m};proof['materials']=[]

def srgb(x):
    x=max(0,min(1,x));return round(255*(12.92*x if x<=.0031308 else 1.055*x**(1/2.4)-.055))
def png(path,w,h,data):
    def chunk(tag,body):return struct.pack('>I',len(body))+tag+body+struct.pack('>I',zlib.crc32(tag+body)&0xffffffff)
    raw=b''.join(b'\x00'+data[y*w*3:(y+1)*w*3] for y in range(h))
    path.write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',w,h,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw))+chunk(b'IEND',b''))

with tempfile.TemporaryDirectory(prefix='pudong-pbr-') as td:
    for i,m in enumerate(sorted(materials,key=lambda x:x.name)):
        nodes=m.node_tree.nodes;links=m.node_tree.links
        p=next((x for x in nodes if x.type=='BSDF_PRINCIPLED'),None)
        if p is None:raise RuntimeError('No PBR basis for '+m.name)
        out=next(x for x in nodes if x.type=='OUTPUT_MATERIAL')
        base=p.inputs['Base Color'];em=p.inputs['Emission Color'];strength=p.inputs['Emission Strength']
        detail=dict(name=m.name,metallic=float(p.inputs['Metallic'].default_value),roughness=float(p.inputs['Roughness'].default_value),sourceEmission=float(strength.default_value))
        src=base.links[0].from_node if base.is_linked else None
        if src and src.type=='VECT_MATH':
            images=[x for x in nodes if x.type=='TEX_IMAGE' and x.image]
            if len(images)!=1: raise RuntimeError('Ambiguous observed photo: '+m.name)
            tex=images[0];uv=next((x for x in nodes if x.type=='UVMAP'),None)
            detail.update(mode='private observed image, simplified PBR',tint=list(src.inputs[1].default_value),sourceImage=tex.image.name,uv=uv.uv_map if uv else None)
            m['observedTint']=list(src.inputs[1].default_value)
            m['referenceAppearance']='day photograph; not a de-lit albedo or true night texture'
            links.new(tex.outputs['Color'],base); links.new(tex.outputs['Color'],em);strength.default_value=.45
        elif src and src.type=='MIX_RGB':
            # Reproduce repeating bay line widths and source base/trim colours; omit original 3D white noise/haze.
            v=next(x for x in nodes if x.type=='VECT_MATH' and x.operation=='SCALE');g=list(v.inputs[0].default_value);trim=list(src.inputs[2].default_value)[:3]
            xs=nodes.get('Math.001');ys=nodes.get('Math.003');shadow=nodes.get('Math.005')
            tx=float(xs.inputs[1].default_value) if xs else .075;ty=float(ys.inputs[1].default_value) if ys else .065;ts=float(shadow.inputs[1].default_value) if shadow else .25
            pixels=bytearray();w=h=64
            for yy in range(h):
                v=(h-yy-.5)/h
                for xx in range(w):
                    u=(xx+.5)/w;rgb=trim if u<tx or v<ty else [q*(.68 if v<ts else 1)*.92 for q in g]
                    pixels.extend(srgb(q) for q in rgb)
            target=Path(td)/f'bay-{i:03}.png';png(target,w,h,pixels);image=bpy.data.images.load(str(target));image.pack()
            tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='REPEAT';uv=next((x for x in nodes if x.type=='UVMAP'),None)
            if uv: links.new(uv.outputs['UV'],tex.inputs['Vector'])
            links.new(tex.outputs['Color'],base);links.new(tex.outputs['Color'],em);strength.default_value=min(float(strength.default_value),.3)
            detail.update(mode='source-conditioned repeated bay tile, approximate noise',baseLinear=g,trimLinear=trim,thresholds=[tx,ty,ts])
        elif src is None:
            detail.update(mode='source constant PBR',baseLinear=list(base.default_value))
        else: raise RuntimeError('Unsupported linked material '+m.name+' '+src.type)
        # The old camera-ray-specific daylight haze does not export. Real-time fog belongs to scene.
        links.new(p.outputs['BSDF'],out.inputs['Surface'])
        proof['materials'].append(detail)
    # Join in a scratch process, keeping exact transformed world coordinates and all material slots.
    bpy.ops.object.select_all(action='DESELECT')
    for o in sel: o.select_set(True)
    active=next(o for o in sel if o.name=='measured upperLandmarks');bpy.context.view_layer.objects.active=active
    bpy.ops.object.join();o=bpy.context.object;o.name='CP1424 Pudong shared city candidate'
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    proof['joinedVertexCount']=len(o.data.vertices);proof['joinedFaceCount']=len(o.data.polygons)
    assert proof['joinedFaceCount']==proof['faceCount'] and proof['joinedVertexCount']==proof['vertexCount']
    # The source preview has colour layers with zero values where no photo colour exists.
    # They are not consumed by the ported materials; exporting them would multiply all PBR colours.
    for layer in list(o.data.color_attributes): o.data.color_attributes.remove(layer)
    for layer in list(o.data.uv_layers):
        if layer.name not in {'IFC Surface','Bays'}: o.data.uv_layers.remove(layer)
    proof['uvLayers']=[u.name for u in o.data.uv_layers]
    assert set(proof['uvLayers'])=={'IFC Surface','Bays'}
    proof['activeUVsPreserved']=True
    bpy.ops.export_scene.gltf(filepath=str(output),export_format='GLB',use_selection=True,export_extras=True,export_yup=True,export_apply=True,export_materials='EXPORT',export_cameras=False,export_lights=False)
proof['glbSize']=output.stat().st_size;proof['glbSha256']=hashlib.sha256(output.read_bytes()).hexdigest()
proof['limits']='Private derived asset. Translated geometry is not full reconstruction of hidden surfaces. Photo colors are daylight-conditioned, not ground-truth material maps. Old camera-ray haze and lighting are omitted; web scene must supply lighting and atmosphere.'
output.with_suffix('.json').write_text(json.dumps(proof,indent=2)+'\n')
print('EXPORT DONE',proof['glbSize'],proof['glbSha256'],proof['objects'],proof['faceCount'])
