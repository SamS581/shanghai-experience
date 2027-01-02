"""Blender BVH local irradiance bake from native F05 triangle export, not source photography.
Usage: blender --background --python terminal-canopy-floor-bake-v1.py -- PREFIX OUTPUT_DIRECTORY
The source geometry remains exactly unchanged; output is an optional linear RGBA8 receiver atlas.
"""
import sys, pathlib, json, hashlib, math, array, random, struct, statistics
from mathutils import Vector
from mathutils.bvhtree import BVHTree
argv=sys.argv[sys.argv.index('--')+1:]
prefix=pathlib.Path(argv[0]); out=pathlib.Path(argv[1]);out.mkdir(parents=True,exist_ok=True)
j=json.loads(prefix.with_suffix('.json').read_text()); raw=prefix.with_suffix('.f32').read_bytes()
assert hashlib.sha256(raw).hexdigest()==j['triangleSoupSHA256']
assert j['source']=='7d947be316fffeb4e9d88257c05543cd63be4319' and j['triangleCount']==90350 and j['receiverCount']==7
coords=array.array('f');coords.frombytes(raw)
assert sys.byteorder=='little'
vertices=[Vector(coords[i:i+3]) for i in range(0,len(coords),3)]
faces=[(i,i+1,i+2) for i in range(0,len(vertices),3)]
receivers=[]
for r in j['records']:
    if r['receiver']:
        receivers.extend(faces[r['firstTriangle']:r['firstTriangle']+r['triangles']])
# Full physical native occluder mesh (including railings and frame) and separate
# receiver-only floor geometry. Existing native mesh source has no texture-alpha masks
# modeled as obstacles here; sign planes conservatively occlude.
bvh=BVHTree.FromPolygons(vertices,faces,all_triangles=True,epsilon=0.0)
floor=BVHTree.FromPolygons(vertices,receivers,all_triangles=True,epsilon=0.0)
W,H=256,128
X0,X1=-12.0,12.0
Z0,Z1=-4.0,11.0
Y0,Y1=-.8,.1
DOWN=Vector((0,-1,0));UP=Vector((0,1,0))
lights=j['points'];assert len(lights)==10 and all(abs(l['intensity']-12)<1e-8 and abs(l['decay']-2)<1e-8 and abs(l['distance']-4.7)<1e-8 for l in lights)
lamps=[Vector(x['position']) for x in lights]
assert all(x['colorLinear']==lights[0]['colorLinear'] for x in lights)
cone=math.cos(math.radians(50));penumbra=math.cos(math.radians(50*(1-.35)))
stats={'samples':0,'valid':0,'beamRays':0,'blockedRays':0}
def sample(x,z,count=True):
    if count:stats['samples']+=1
    pos,n,face,d=floor.ray_cast(Vector((x,.2,z)),DOWN,1.3)
    if pos is None or abs(n.y)<.8: return None
    if n.y<0:n=-n
    if not(Y0-1e-5<=pos.y<=Y1+1e-5):raise ValueError((x,z,pos.y))
    if count:stats['valid']+=1
    total=0.;start=pos+n*.005
    for lp,l in zip(lamps,lights):
        vec=lp-pos;dist=vec.length
        if dist>=l['distance']:continue
        L=vec/dist;cosA=L.y
        if cosA<=cone:continue
        t=max(0.,min(1.,(cosA-cone)/(penumbra-cone)));spot=t*t*(3-2*t)
        ndotl=max(0.,n.dot(L))
        att=(1/max(dist**l['decay'],.01))*max(0.,1-(dist/l['distance'])**4)**2
        e=l['intensity']*att*spot*ndotl
        if e<=1e-6:continue
        direction=lp-start;D=direction.length
        if count:stats['beamRays']+=1
        oc=bvh.ray_cast(start,direction.normalized(),max(0.,D-.015))[0]
        if oc is not None:
            if count:stats['blockedRays']+=1
            continue
        total+=e
    return (total,pos.y)
# Four independent samples per pixel give stable antialiasing of rail shadows.
values=[];dx=(X1-X0)/W;dz=(Z1-Z0)/H
for iz in range(H):
    for ix in range(W):
        hit=[sample(X0+(ix+a)*dx,Z0+(iz+b)*dz) for a,b in [(0.25,.25),(.25,.75),(.75,.25),(.75,.75)]]
        good=[v for v in hit if v is not None]
        if good: values.append((sum(v[0] for v in good)/4,sum(v[1] for v in good)/len(good),len(good)/4))
        else: values.append((0.,Y0,0.))
mx=max(v[0] for v in values);scale=math.ceil(mx*8)/8
assert 0.1<scale<20
outdata=bytearray(W*H*4)
quant=[]
for i,(E,y,a) in enumerate(values):
    red=round(E/scale*255);green=round((y-Y0)/(Y1-Y0)*255)
    assert 0<=red<=255 and 0<=green<=255
    q=red/255*scale
    quant.append(abs(E-q))
    outdata[4*i:4*i+4]=bytes((red,green,0,round(a*255)))
p=out/'terminal-f05-canopy-floor-irradiance-v1.rgba';p.write_bytes(outdata)
def interp(x,z):
    fx=(x-X0)/dx-.5;fz=(z-Z0)/dz-.5;ix=math.floor(fx);iz=math.floor(fz)
    fx-=ix;fz-=iz
    R=G=A=0.
    for ox,oz,w in [(0,0,(1-fx)*(1-fz)),(1,0,fx*(1-fz)),(0,1,(1-fx)*fz),(1,1,fx*fz)]:
        k=(min(H-1,max(0,iz+oz))*W+min(W-1,max(0,ix+ox)))*4
        R+=outdata[k]*w/255;G+=outdata[k+1]*w/255;A+=outdata[k+3]*w/255
    return R*scale,Y0+G*(Y1-Y0),A
r=random.Random(741);errors=[];heightErrors=[];validated=0;worst=[]
for _ in range(1800):
    x=r.uniform(X0+.15,X1-.15);z=r.uniform(Z0+.15,Z1-.15)
    exact=sample(x,z,False)
    pred,yp,a=interp(x,z)
    if exact is None or a<.99:continue
    e,y=exact;err=abs(e-pred);errors.append(err);heightErrors.append(abs(y-yp))
    worst.append([err,x,z,e,pred]);validated+=1
q=lambda a,p:sorted(a)[min(len(a)-1,int(p*len(a)))]
report={
  'sourceSHA256':j['triangleSoupSHA256'],'scope':j['scope'],'sourceGeometryRecords':j['records'],
  'receiverCount':j['receiverCount'],'receiverTriangleCount':j['receiverTriangleCount'],'nativeTriangleCount':j['triangleCount'],
  'width':W,'height':H,'xRange':[X0,X1],'zRange':[Z0,Z1],'yRange':[Y0,Y1],'irradianceScale':scale,'maxIrradiance':mx,
  'rowOrder':'local z ascending; DataTexture.flipY=false','channelLayout':'R=normalized Lambert incident irradiance, G=normalized support height, B=0, A=area coverage',
  'colorLinear':lights[0]['colorLinear'],'fixturePoints':j['points'],'beamHalfAngleDeg':50,'penumbra':.35,'formula':'exact Three r188 distance falloff and smoothstep cone; N dot L; single fixture-center visibility BVH, four texel subpixels',
  'areaTexels':len(values),'litTexels':sum(v[0]>0 for v in values),'validTexels':sum(v[2]>=1 for v in values),
  'rawBytes':len(outdata),'sha256':hashlib.sha256(outdata).hexdigest(),'stats':stats,
  'maxQuantizationAbsIrradianceError':max(quant),'meanQuantizationAbsIrradianceError':statistics.mean(quant),
  'independentContinuousSamples':validated,'independentMeanIrradianceMAE':statistics.mean(errors),'independentP95IrradianceAbsError':q(errors,.95),'independentP99IrradianceAbsError':q(errors,.99),'independentWorstIrradianceAbsError':max(errors),'independentP95SupportHeightErrorM':q(heightErrors,.95),'independentMaxSupportHeightErrorM':max(heightErrors),'largestFiveErrors':sorted(worst,reverse=True)[:5],
  'limitations':'authored fixture intensity/cone, not survey/IES; baked local native static floor only, no dynamic human shadows or specular bounce; no lighting allocated outside selected floor; actual visual A/B pending'
}
assert stats['beamRays']>stats['blockedRays']>0 and validated>1000
assert report['maxQuantizationAbsIrradianceError']<=scale/510+1e-8
assert report['independentP95SupportHeightErrorM']<.01
# Report discontinuity error next to native rails/occluders honestly. Mean interpolation error is constrained.
assert report['independentMeanIrradianceMAE']<.04*scale
(out/'terminal-f05-canopy-floor-irradiance-v1.report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k not in ('sourceGeometryRecords','fixturePoints')},indent=2))
