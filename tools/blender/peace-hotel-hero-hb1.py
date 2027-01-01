"""HB1 source-conditioned, physically authored Peace Hotel middle entrance.
Run blender -b -t 6 --python ... -- --output PATH --samples 64 --resolution 1024.
No private source pixels in asset. X along facade, Blender Y points inward, Z up.
"""
import bpy,bmesh,math,sys,json,os
from pathlib import Path
from mathutils import Vector
import argparse
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
p=argparse.ArgumentParser();p.add_argument('--output',required=True);p.add_argument('--samples',type=int,default=64);p.add_argument('--resolution',type=int,default=2048);p.add_argument('--geometry-only',action='store_true');p.add_argument('--cjk-font');a=p.parse_args(argv)
out=Path(a.output).resolve();out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=a.samples;scene.cycles.use_denoising=True
scene.render.threads_mode='FIXED';scene.render.threads=6
# Physically controlled authored material values: shader noise, not photographed pixels.
def material(name,color,rough=.7,metal=0,speckle=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*color,1)
    n=m.node_tree.nodes;l=m.node_tree.links;bs=n.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1);bs.inputs['Roughness'].default_value=rough;bs.inputs['Metallic'].default_value=metal
    if speckle:
        tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=65;tex.inputs['Detail'].default_value=3;tex.inputs['Roughness'].default_value=.73
        co=n.new('ShaderNodeTexCoord');l.new(co.outputs['Object'],tex.inputs['Vector'])
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.17;ramp.color_ramp.elements[1].position=.83
        ramp.color_ramp.elements[0].color=tuple(c*(1-speckle) for c in color)+(1,);ramp.color_ramp.elements[1].color=tuple(min(1,c*(1+speckle)) for c in color)+(1,)
        l.new(tex.outputs['Fac'],ramp.inputs[0]);l.new(ramp.outputs[0],bs.inputs['Base Color'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.18;bump.inputs['Distance'].default_value=.008;l.new(tex.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs[0],bs.inputs['Normal'])
    return m
stone=material('HB1 warm granite',(.49,.43,.34),.75,0,.25);trim=material('HB1 dressed granite',(.58,.51,.42),.72,0,.18);threshold=material('HB1 polished threshold',(.29,.27,.25),.42,0,.27)
metal=material('HB1 dark iron',(.048,.054,.047),.43,.68);bronze=material('HB1 weathered bronze',(.23,.135,.066),.38,.68,.18);gold=material('HB1 sign metal',(.73,.45,.17),.30,.68)
green=material('HB1 green cloth',(.022,.095,.049),.81,0,.12);edge=material('HB1 cream embroidery',(.65,.62,.47),.75);glass=material('HB1 dark reflective glass',(.055,.078,.09),.16,.0);glass.node_tree.nodes.get('Principled BSDF').inputs['IOR'].default_value=1.48
back=material('HB1 interior stone',(.092,.075,.051),.8);lamp=material('HB1 frosted lamps',(.88,.7,.42),.23);lbs=lamp.node_tree.nodes.get('Principled BSDF');lbs.inputs['Emission Color'].default_value=(1,.76,.44,1);lbs.inputs['Emission Strength'].default_value=3.0
red=material('HB1 red flag',(.62,.018,.022),.75);white=material('HB1 ivory flag',(.78,.76,.68),.85)
objs=[]
def xyz(x,h,d):return (x,-d,h)
def attach(o,m,name,bevel=0):
    o.name=name;o.data.materials.append(m);objs.append(o)
    if bevel:
        bpy.context.view_layer.objects.active=o;o.select_set(True);mod=o.modifiers.new('scaled edge radius','BEVEL');mod.width=bevel;mod.segments=2
        bpy.ops.object.modifier_apply(modifier=mod.name);o.select_set(False)
    return o
def box(name,m,x,h,d,sx,sy,sz,b=.015):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(x,h,d));o=bpy.context.object;o.scale=(sx,sz,sy);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return attach(o,m,name,min(b,sx/4,sy/4,sz/4))
def extrude(name,m,poly,d0,d1,b=.008):
    N=len(poly);v=[xyz(x,z,d) for d in (d0,d1) for x,z in poly];faces=[tuple(reversed(range(N))),tuple(range(N,2*N))]
    faces += [(j,(j+1)%N,(j+1)%N+N,j+N) for j in range(N)]
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(v,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    return attach(o,m,name,b)
def tube(name,m,points,r=.018,segments=3):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=1;cu.bevel_depth=r;cu.bevel_resolution=segments;cu.use_fill_caps=True
    closed=math.dist(points[0],points[-1])<1e-7
    if closed:points=points[:-1]
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1);sp.use_cyclic_u=closed
    for pt,(x,h,d) in zip(sp.points,points):pt.co=(*xyz(x,h,d),1)
    o=bpy.data.objects.new(name,cu);scene.collection.objects.link(o);o.data.materials.append(m)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');objs.append(bpy.context.object);return bpy.context.object
def arch_sector(name,m,ra,rb,a0,a1,d0,d1,b=.008):
    N=max(2,int((a1-a0)*30));th=[a0+(a1-a0)*i/N for i in range(N+1)]
    poly=[(ra*math.cos(t),spring+ra*math.sin(t)) for t in th]+[(rb*math.cos(t),spring+rb*math.sin(t)) for t in reversed(th)]
    return extrude(name,m,poly,d0,d1,b)
W=5.45;R=W/2;spring=6.66-R;low=.18
# True arch aperture and segmental joints; no overlay on the preserved wall slab.
for sign in [-1,1]:
    box('jamb rear lining',stone,sign*(R-.065),(spring+low)/2,-.31,.13,spring-low,.64,.018)
    for j in range(8):
        y=low+(spring-low)*(j+.5)/8
        box('cut dressed jamb block',trim,sign*(R+.10),y,.065,.30,(spring-low)/8-.009,.30,.015)
    # Continuous slender outer and inner mouldings.
    box('inner bronze vertical rim',bronze,sign*(R-.18),(spring+low)/2,-.18,.065,spring-low,.095,.009)
    box('outer raised granite bead',stone,sign*(R+.30),(spring+low)/2,.095,.065,spring-low,.12,.012)
for j in range(21):
    lo=math.pi*j/21+.003;hi=math.pi*(j+1)/21-.003
    arch_sector('granite voussoir',trim,R-.02,R+.24,lo,hi,-.095,.20,.012)
    arch_sector('curved deep reveal',stone,R-.10,R+.015,lo,hi,-.65,-.10,.009)
arch_sector('continuous outer granite molding',stone,R+.23,R+.29,0,math.pi,.12,.265,.008)
arch_sector('continuous bronze fanlight bead',bronze,R-.18,R-.10,0,math.pi,-.23,-.13,.006)
# Real setback, fanlight glass physically behind narrow radial bronze rods.
poly=[(-R+.13,spring),(R-.13,spring)]+[((R-.13)*math.cos(t),spring+(R-.13)*math.sin(t)) for t in [i*math.pi/48 for i in range(1,49)]]
extrude('arched reflective glass fanlight',glass,poly,-.55,-.52,.003)
for j in range(1,12):
    th=math.pi*j/12
    tube('radiating metal tracery',bronze,[(0,spring,-.47),((R-.16)*math.cos(th),spring+(R-.16)*math.sin(th),-.47)],.024,2)
box('fanlight transom',metal,0,spring-.03,-.39,W-.22,.13,.16,.012)
# Three-dimensional double entry with two side panes; visible dark inner vestibule is an authored non-traversable pocket.
box('threshold stone slab',threshold,0,.09,-.23,W+.08,.18,1.04,.018)
for q in [-1,1]:
    box('side bronze upright',bronze,q*2.50,2.0,-.52,.11,3.54,.18,.011)
    box('side glass',glass,q*1.98,2.02,-.58,.89,3.43,.032,.005)
    for x in [q*1.50,q*.055]:
        box('door leaf frame',bronze,x,1.99,-.48,.10,3.51,.19,.012)
    for h in [.26,1.06,3.68]:
        box('door rail',bronze,q*.777,h,-.48,1.47,.10,.17,.012)
    box('door upper glass',glass,q*.777,2.37,-.56,1.36,2.49,.045,.006)
    box('lower kick plate',metal,q*.777,.65,-.50,1.36,.68,.14,.012)
    tube('door pull',gold,[(q*.16,1.10,-.31),(q*.16,1.10,-.18),(q*.16,1.61,-.18),(q*.16,1.61,-.31)],.026,3)
box('vestibule back masonry',back,0,1.96,-1.30,5.25,3.55,.14,.015)
box('vestibule ceiling',back,0,3.60,-.89,5.25,.12,.8,.01)
# Cantilever canopy, no fabricated support columns.
CW=6.35;D=2.24;Y=3.64
box('roof waterproof folded deck',metal,0,Y,D/2,CW,.16,D,.026)
box('recessed warm soffit panel',bronze,0,Y-.11,D*.52,CW-.13,.06,D-.13,.011)
for q in [-1,1]:
    box('side structural fascia',metal,q*(CW/2-.05),Y+.24,D*.52,.12,.36,D-.07,.014)
    tube('cantilever tension stay',metal,[(q*2.57,Y+.18,.08),(q*2.57,Y+1.23,.10),(q*2.57,Y+.20,D*.79)],.035,3)
for d in [.13,D-.06]:
    box('fascia top rail',metal,0,Y+.43,d,CW,.10,.10,.008)
    box('fascia bottom rail',metal,0,Y+.12,d,CW,.085,.10,.008)
    # Closed scroll grille rather than flat texture; each repeated unit is a real thin bent iron strip.
    for j in range(19):
        x=-CW/2+.18+j*(CW-.36)/18
        pts=[(x+.11*math.cos(t),Y+.275+.105*math.sin(t),d+.045) for t in [2*math.pi*k/24 for k in range(25)]]
        tube('wrought fascia oval',bronze,pts,.015,2)
        tube('wrought fascia stem',metal,[(x,Y+.13,d),(x,Y+.42,d)],.013,2)
box('front lettering panel',metal,0,Y+.27,D+.005,CW*.78,.29,.055,.01)
# Scalloped textile valance with a continuous physically curved thickness edge.
for j in range(40):
    x=-CW/2+(j+.5)*CW/40;half=CW/80
    poly=[(x-half,Y-.10),(x+half,Y-.10),(x+half,Y-.36)]+[(x+half*math.cos(t),Y-.36-.068*math.sin(t)) for t in [k*math.pi/12 for k in range(1,13)]]
    extrude('scalloped dark green awning',green,poly,D-.06,D+.018,.003)
    pts=[(x+half*math.cos(t),Y-.36-.068*math.sin(t),D+.024) for t in [k*math.pi/12 for k in range(13)]]
    tube('warm cream awning edge',edge,pts,.007,1)
for q in [-1,1]:box('side green valance',green,q*(CW/2-.05),Y-.23,D*.49,.105,.28,D-.13,.008)
for j in range(12):
    for k in range(3):
        x=-2.83+j*5.66/11;d=.36+k*.67
        bpy.ops.mesh.primitive_cylinder_add(vertices=18,radius=.052,depth=.03,location=xyz(x,Y-.156,d));attach(bpy.context.object,lamp,'frosted recessed soffit light',.006)
# Raised serif lettering, native geometry rather than a copied logo/image.
def raised_text(body,m,h,d,width,height,fontpath=None):
    cu=bpy.data.curves.new('typeset '+body,'FONT');cu.body=body;cu.align_x='CENTER';cu.align_y='CENTER';cu.extrude=.004;cu.bevel_depth=.0012
    if fontpath and Path(fontpath).exists():
        try: cu.font=bpy.data.fonts.load(fontpath)
        except RuntimeError: pass
    o=bpy.data.objects.new('typeset '+body,cu);scene.collection.objects.link(o);o.rotation_euler=(math.pi/2,0,0);o.location=xyz(0,h,d);cu.materials.append(m)
    bpy.context.view_layer.update();dims=o.dimensions;scale=min(width/max(dims.x,1e-4),height/max(dims.z,1e-4));o.scale=(scale,scale,scale)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');objs.append(bpy.context.object)
font='/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf'
raised_text('PEACE HOTEL',gold,Y+.27,D+.048,3.98,.24,font)
raised_text('Fairmont',edge,Y-.20,D+.029,1.20,.12,font)
# The project reference shows the actual bilingual hotel name. Local OFL font is extracted, never shipped.
if a.cjk_font: raised_text('和平饭店',gold,Y+.92,.22,2.4,.48,a.cjk_font)
# Middle three poles and red/ivory fluttering cloth observed; ivory flag markings unverified.
for j,q in enumerate([-1,0,1]):
    x=q*2.22;tube('flagstaff',bronze,[(x,Y+.88,.20),(x,Y+2.35,.90)],.028,3)
    v=[];f=[];nx=20;nz=12
    for iy in range(nz+1):
        for ix in range(nx+1):
            u=ix/nx;w=iy/nz;v.append(xyz(x+1.08*u,Y+2.36-.72*w,.90+.12*u*math.sin(u*math.pi*3+w*2.5)))
    for iy in range(nz):
        for ix in range(nx):
            i=iy*(nx+1)+ix;f.append((i,i+1,i+nx+2,i+nx+1))
    me=bpy.data.meshes.new('flag cloth');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('source visible flag, authored cloth',me);scene.collection.objects.link(o);attach(o,red if q==0 else white,'cloth')
    # Actual red field/yellow stars as small authored geometric emblems on the center flag, not a photo.
    if q==0:
        for xx,zz,r in [(x+.23,Y+2.19,.072),(x+.36,Y+2.29,.024),(x+.41,Y+2.23,.024),(x+.40,Y+2.14,.024),(x+.34,Y+2.09,.024)]:
            poly=[(xx+math.sin(k*math.pi/5)*r*(1 if k%2==0 else .40),zz+math.cos(k*math.pi/5)*r*(1 if k%2==0 else .40)) for k in range(10)]
            extrude('flag gold star',gold,poly,.91,.917,.001)
# Join one constrained atlas across opaque cluster. Basic metric UV0 and unique UV1.
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.select_set(True)
bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name='HB1 source-conditioned central portal'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
mesh=o.data
# Dissolve collapsed bevel/cap edges before unique UV generation; 10µm threshold, no alteration of intact detail.
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.dissolve_degenerate(bm,dist=.00001,edges=list(bm.edges));bm.to_mesh(mesh);bm.free();mesh.update()
while len(mesh.uv_layers):mesh.uv_layers.remove(mesh.uv_layers[0])
uv0=mesh.uv_layers.new(name='UV0_metric')
for poly in mesh.polygons:
    n=poly.normal;axis=max(range(3),key=lambda q:abs(n[q]));axes=[q for q in range(3) if q!=axis]
    for li in poly.loop_indices:
        v=mesh.vertices[mesh.loops[li].vertex_index].co;uv0.data[li].uv=(v[axes[0]],v[axes[1]])
uv1=mesh.uv_layers.new(name='UV1_unique');mesh.uv_layers.active=uv1;uv1.active_render=True
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.003,area_weight=.15);bpy.ops.object.mode_set(mode='OBJECT')
# Separate material data textures; AO is independent illumination, not baked daylight.
audit=dict(blender=bpy.app.version_string,vertices=len(mesh.vertices),polygons=len(mesh.polygons),bounds=[[min(v.co[k] for v in mesh.vertices),max(v.co[k] for v in mesh.vertices)] for k in range(3)],uv_layers=[x.name for x in mesh.uv_layers],materials=[m.name for m in o.data.materials],samples=a.samples,resolution=a.resolution,mode='geometry-only' if a.geometry_only else 'baked',limits='source-conditioned dimensions and shapes, authored hidden interior; non-traversable; one fixed middle entrance; not photoreal claim')
(out/'HB1-geometry-audit.json').write_text(json.dumps(audit,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'HB1-source.blend'))
if a.geometry_only:sys.exit(0)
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
