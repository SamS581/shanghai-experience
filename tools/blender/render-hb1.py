"""Scoped native Cycles visual proof, not integrated city view. Render-only diagnostic surround."""
import bpy,math,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=True
s.render.threads_mode='FIXED';s.render.threads=6
s.render.resolution_x=720;s.render.resolution_y=480;s.render.resolution_percentage=100
s.view_settings.view_transform='AgX';s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.24,.32,.45,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
# Visible source wall is not part of this asset; diagnostic backing is confined to its actual aperture.
m=bpy.data.materials.new('Diagnostic neutral surrounding granite');m.diffuse_color=(.42,.37,.31,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.42,.37,.31,1);m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.78
def box(name,loc,scale):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=scale;o.data.materials.append(m)
box('Diagnostic left facade',(-4.9,.35,4.0),(4.34,.62,8))
box('Diagnostic right facade',(4.9,.35,4.0),(4.34,.62,8))
box('Diagnostic above opening',(0,.35,7.40),(5.50,.62,1.48))
# Arch spandrel ring fill exact hole, slightly behind trim.
r=2.725;spring=3.935
for j in range(40):
    x0=-r+j*2*r/40;x1=-r+(j+1)*2*r/40;mid=(x0+x1)/2;h=spring+math.sqrt(max(0,r*r-mid*mid));box('Diagnostic arch exterior wall', (mid,.35,(6.67+h)/2),(x1-x0+.002,.62,max(.002,6.67-h)))
box('Diagnostic stone walk',(0,-3,-.08),(18,15,.16))
def light(name,position,energy,size,color,target):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color;o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=position;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
light('Broad overcast street',(-4,-7,7),1100,8,(.68,.78,1),(0,0,3))
light('Warm hotel reflection',(3,-3,3),220,3,(1,.73,.43),(0,0,2.2))
for q in [-1,0,1]:light('authored soffit fill',(q*1.9,-1.25,3.43),22,1.15,(1,.72,.44),(q*1.9,-1.0,0))
cam=bpy.data.objects.new('Native 1.65m eye',bpy.data.cameras.new('Native 1.65m eye'));s.collection.objects.link(cam);s.camera=cam;cam.data.lens=29
for key,pose,target in [('front',(0,-8.7,1.65),(0,0,3.35)),('oblique',(-3.7,-5.4,1.65),(0,-.8,2.45))]:
    cam.location=pose;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=str(out/(key+'.png'));bpy.ops.render.render(write_still=True)
