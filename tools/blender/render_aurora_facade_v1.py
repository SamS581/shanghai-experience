"""Actual CPU Cycles look-development of exact native Aurora curved front. Not the city or WebGL shader."""
import bpy,math,json,sys,hashlib
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];native,profile,sign,hdrdir,out=map(Path,args);out=out.resolve();out.mkdir(parents=True,exist_ok=True)
N=json.loads(native.read_text());P=json.loads(profile.read_text());A=P['authoredInferred'];L=N['arcLengthM'];lo,hi=N['exactNativeHeight'];H=hi-lo
assert N['sourceTriangles']==14 and N['nativeScopeSHA256']=='a406244de5c980a582618a06537877ac7b11398bfcbd13a721769d4a3bd651e3'
assert hashlib.sha256(sign.read_bytes()).hexdigest()=='3f62bb9ec2a34cbf419bdc3e6c8f523f66aa23f55af85deb8f219433d82d1440'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene;scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
# Exact native front positions (translated into local metric east/south axes;
# same silhouette and 7 geometric planar intervals, no unqualified rear mesh).
origin=N['ring'][3]['native'];verts=[];uvs=[]
for i,q in enumerate(N['ring']):
 e,s=q['native'];arc=L if i==len(N['segments']) else N['segments'][i]['arcFrom']
 for z in [0,H]:verts.append((e-origin[0],origin[1]-s,z));uvs.append((arc,z))
faces=[(2*i,2*i+1,2*(i+1)+1,2*(i+1)) for i in range(7)]
mesh=bpy.data.meshes.new('exact native seven section gold facade');mesh.from_pydata(verts,[],faces);mesh.update();uv=mesh.uv_layers.new(name='Aurora metric arc-height')
for poly in mesh.polygons:
 poly.use_smooth=True
 for idx in poly.loop_indices:uv.data[idx].uv=uvs[mesh.loops[idx].vertex_index]
obj=bpy.data.objects.new('Aurora native exact front, isolated test',mesh);scene.collection.objects.link(obj)
mat=bpy.data.materials.new('Aurora clean low-e coated gold and blue glass');mat.use_nodes=True;nt=mat.node_tree;nd=nt.nodes;link=nt.links.new;bs=nd.get('Principled BSDF');obj.data.materials.append(mat)
def socket(x,t):
 if isinstance(x,(float,int,tuple)):t.default_value=x
 else:link(x,t)
def op(mode,x,y=None):
 n=nd.new('ShaderNodeMath');n.operation=mode;socket(x,n.inputs[0]);
 if y is not None:socket(y,n.inputs[1])
 return n.outputs[0]
def add(x,y):return op('ADD',x,y)
def mul(x,y):return op('MULTIPLY',x,y)
def sub(x,y):return op('SUBTRACT',x,y)
def div(x,y):return op('DIVIDE',x,y)
def clamp(x):return op('MINIMUM',op('MAXIMUM',x,0),1)
def mix(f,a,b):
 n=nd.new('ShaderNodeMixRGB');socket(f,n.inputs[0]);socket(a,n.inputs[1]);socket(b,n.inputs[2]);return n.outputs[0]
def window(x,l,h):return mul(op('GREATER_THAN',x,l),op('LESS_THAN',x,h))
def period(x,d):
 z=op('FRACT',add(x,.5))
 return mul(op('GREATER_THAN',z,.5-.5*d),op('LESS_THAN',z,.5+.5*d))
inp=nd.new('ShaderNodeTexCoord');sep=nd.new('ShaderNodeSeparateXYZ');link(inp.outputs['UV'],sep.inputs[0]);arc,z=sep.outputs['X'],sep.outputs['Y'];U=div(arc,L);F=div(sub(z,14.5),A['floorPitchM'])
blue=mul(period(F,A['blueBandDuty']),window(z,12.5,145.9))
mech=op('MAXIMUM',window(z,145.5,149.5),window(z,152.6,157.9))
opening=mul(window(U,.29,.71),window(z,151.7,160))
seam=op('MAXIMUM',period(div(arc,A['paneWidthM']),.017),period(div(z,A['floorPitchM']/3),.018))
pod=op('LESS_THAN',z,12.6)
# Physical coated surface palette, not calibrated albedo.
c=mix(blue,(.175,.139,.055,1),(.070,.115,.155,1));c=mix(op('MAXIMUM',mech,mul(opening,.75)),c,(.027,.043,.053,1));c=mix(mul(seam,.73),c,(.039,.032,.022,1));c=mix(pod,c,(.24,.182,.115,1))
comb=nd.new('ShaderNodeCombineXYZ');socket(div(sub(sub(1,U),.085),.83),comb.inputs[0]);socket(div(sub(z,160.8),21),comb.inputs[1]);sg=nd.new('ShaderNodeTexImage');sg.image=bpy.data.images.load(str(sign.resolve()));sg.image.colorspace_settings.name='Non-Color';sg.extension='CLIP';link(comb.outputs[0],sg.inputs['Vector']);sr=nd.new('ShaderNodeSeparateColor');link(sg.outputs['Color'],sr.inputs[0])
phase=nd.new('ShaderNodeValue');phase.name='Aurora controlled phase';phase.outputs[0].default_value=0
signmask=clamp(add(sr.outputs[0],mul(sr.outputs[1],phase.outputs[0])));c=mix(signmask,c,(.23,.012,.014,1));link(c,bs.inputs['Base Color'])
r=add(.17,mul(max(0,.28-.17),op('MAXIMUM',blue,mech)));r=add(r,mul(pod,.52));link(clamp(r),bs.inputs['Roughness']);met=mul(sub(.39,mul(.29,blue)),sub(1,mul(op('MAXIMUM',mech,pod),.9)));link(met,bs.inputs['Metallic']);bs.inputs['IOR'].default_value=1.5;bs.inputs['Coat Weight'].default_value=.32;bs.inputs['Coat Roughness'].default_value=.17
envelope=mul(window(U,A['mediaArcMarginEachFraction'],1-A['mediaArcMarginEachFraction']),window(z,*A['mediaRangeM']))
lines=period(div(sub(z,A['mediaRangeM'][0]),A['mediaLinePitchM']),A['mediaDuty']);nightLed=mul(envelope,lines)
w=add(.5,mul(.5,op('SINE',add(mul(U,8.2),mul(sub(z,80),.065)))));ledColor=mix(w,(.12,.10,.95,1),(.044,.54,.79,1));e=mix(signmask,mix(nightLed,(0,0,0,1),ledColor),(1.38,.025,.014,1));link(e,bs.inputs['Emission Color']);link(phase.outputs[0],bs.inputs['Emission Strength'])
# Full-height isolated native frontage viewed at 1.65 m from actual metric
# river-like distance. Matched camera and physically reflected source HDRI,
# camera backdrop kept neutral so it is clearly not a city render.
world=bpy.data.worlds.new('Aurora controlled HDR lookdev') if scene.world is None else scene.world;scene.world=world;world.use_nodes=True;wn=world.node_tree.nodes;wl=world.node_tree.links;wn.clear();env=wn.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(str((hdrdir/'day-relative.hdr').resolve()));bg=wn.new('ShaderNodeBackground');wl.new(env.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.7
cameraBG=wn.new('ShaderNodeBackground');cameraBG.inputs[0].default_value=(.24,.27,.32,1);cameraBG.inputs[1].default_value=.6;path=wn.new('ShaderNodeLightPath');mx=wn.new('ShaderNodeMixShader');wl.new(path.outputs['Is Camera Ray'],mx.inputs[0]);wl.new(bg.outputs[0],mx.inputs[1]);wl.new(cameraBG.outputs[0],mx.inputs[2]);wo=wn.new('ShaderNodeOutputWorld');wl.new(mx.outputs[0],wo.inputs[0])
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=16;scene.cycles.use_denoising=False;scene.render.threads_mode='FIXED';scene.render.threads=2;scene.render.resolution_x=720;scene.render.resolution_y=720;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.render.image_settings.file_format='PNG'
camd=bpy.data.cameras.new('isolated Aurora eye-height camera');cam=bpy.data.objects.new('isolated Aurora eye-height camera',camd);scene.collection.objects.link(cam);scene.camera=cam;camd.lens=107;camd.clip_end=1600
def pose(s):
 cam.location=(-720,-s,1.65);cam.rotation_euler=(Vector((0,7,H*.53))-cam.location).to_track_quat('-Z','Y').to_euler()
sunD=bpy.data.lights.new('physical afternoon solar contribution','SUN');sunD.energy=2.5;sunD.angle=math.radians(.53);sunD.color=(1,.91,.77);sun=bpy.data.objects.new('physical afternoon solar contribution',sunD);scene.collection.objects.link(sun);sun.rotation_euler=Vector((.91,-.10,-.40)).to_track_quat('-Z','Y').to_euler()
pose(15);bpy.ops.wm.save_as_mainfile(filepath=str(out/'aurora-isolated-lookdev-source.blend'))
records=[]
for mode,s in [('day',15),('day-translated',-105),('night',15)]:
 pose(s);night=mode=='night';phase.outputs[0].default_value=1 if night else 0;hd=hdrdir/('night-relative.hdr' if night else 'day-relative.hdr');env.image=bpy.data.images.load(str(hd.resolve()),check_existing=True);bg.inputs[1].default_value=.7 if night else 3.1;sunD.energy=.02 if night else 2.5;cameraBG.inputs[0].default_value=(.031,.037,.06,1) if night else (.24,.27,.32,1)
 scene.render.filepath=str(out/('aurora-'+mode+'-cpu-private.png'));bpy.ops.render.render(write_still=True);records.append({'mode':mode,'cameraLocalXYZ':list(cam.location),'hdrSHA256':hashlib.sha256(hd.read_bytes()).hexdigest(),'renderSHA256':hashlib.sha256(Path(scene.render.filepath).read_bytes()).hexdigest()})
mesh.calc_loop_triangles();report={'status':'Actual controlled isolated CPU Cycles look-development, not WebGL and not a city render or installed selection','nativeScopeSHA256':N['nativeScopeSHA256'],'nativeTriangles':len(mesh.loop_triangles),'nativeVertices':len(mesh.vertices),'metricArcM':L,'metricHeightM':H,'renderer':bpy.app.version_string,'samples':scene.cycles.samples,'resolution':[720,720],'authoredSignSHA256':hashlib.sha256(sign.read_bytes()).hexdigest(),'outputs':records}
(out/'aurora-cpu-lookdev-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
