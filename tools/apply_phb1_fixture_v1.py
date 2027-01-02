"""Optional equal-power physical area-rig hypothesis for PHB1 revised bay.
Run after matched unchanged source physical rig proof. Saves variant scene;
never renders. Source photo shows broad pale fascia and warm return wash,
not surveyed luminaires/watts. Split only source segment overlapping pilot;
outside placement/direction and radiant power per physical length retained.
"""
import bpy,sys,math,argparse,json,time
from pathlib import Path
from mathutils import Vector
ap=argparse.ArgumentParser();ap.add_argument('--export',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);s=json.loads((a.export/'scene.json').read_text());assert s.get('PHB1'),'PHB1 native export required';design=s['PHB1']['sourceAudit']['source'];X0,X1=design['bounds'];frame=s['frame'];A,U,N,org=[Vector(frame[k]) for k in ['A','U','N','origin']]
def world(x,y,z):
 p=A+x*U+z*N-org;p.y=y+frame['grade'];return Vector((p.x,-p.z,p.y))
def local(p):
 q=Vector((p.x,p.z,-p.y))+org-A;return q.dot(U),q.y-frame['grade'],q.dot(N)
scene=bpy.context.scene
before=[o for o in scene.objects if o.type=='LIGHT' and o.name.startswith('V85 band')]
assert len(before)==306,'Expected unchanged original source 306 area fixtures'
orig_total=sum(o.data.energy for o in before);audit=[];changed=0
# source reproduced original area Power; no gain changes. Target revised
# profile source bounds z<=.59; trial aperture fixtures remain z>=.65.
for ob in before[:]:
 x,y,z=local(ob.location);j=int(ob.name.split('band')[1].split(' ')[0]);D=[6.10,10.35,14.60,18.85,23.10,28.28][j]
 if D not in design['friezeDatums']:continue
 w=ob.data.size;l=x-w/2;r=x+w/2
 if r<=X0 or l>=X1:continue
 kind=ob.name.split()[2].rstrip('0123456789');qt=ob.rotation_euler.to_quaternion();forward=qt@Vector((0,0,-1));data=ob.data;power=data.energy;sum_new=0;segments=[]
 for left,right,active in [(l,min(r,X0),False),(max(l,X0),min(r,X1),True),(max(l,X1),r,False)]:
  if right-left<=1e-6:continue
  k=(left+right)/2;en=power*(right-left)/w;clone=data.copy();clone.energy=en;clone.size=right-left;name=ob.name+(' PHB1' if active else ' source-retained');ob2=bpy.data.objects.new(name,clone);scene.collection.objects.link(ob2)
  if active:
   # Near outward lip, inferred not measured. Same original source power
   # and color per length. Broad pale facing and upper wall target.
   if kind=='wash':Y,Z,ty,tz=D+.055,.69,D+1.24,.03
   elif kind=='fill':Y,Z,ty,tz=D+.015,.66,D+.34,.34
   elif kind=='return':Y,Z,ty,tz=D-.04,.66,D-.38,.25
   else:raise ValueError(kind)
   ob2.location=world(k,Y,Z);aim=world(k,ty,tz);ob2.rotation_euler=(aim-ob2.location).to_track_quat('-Z','Y').to_euler();assert Z-.59>=.06-1e-8
  else:
   ob2.location=world(k,y,z);ob2.rotation_euler=qt.to_euler();aim=ob2.location+forward
  sum_new+=en;segments.append({'activeLocalHypothesis':active,'xBoundsM':[left,right],'energyRelativeW':en,'origin':list(ob2.location),'aim':list(aim),'physicalWidthM':right-left})
 assert abs(sum_new-power)<1e-5
 audit.append({'originalName':ob.name,'originalRelativeW':power,'segments':segments});bpy.data.objects.remove(ob,do_unlink=True);changed+=1
after=[o for o in scene.objects if o.type=='LIGHT' and o.name.startswith('V85 band')];after_total=sum(o.data.energy for o in after);assert abs(after_total-orig_total)<1e-5
a.out.mkdir(parents=True,exist_ok=True);scene['PHB1_local_fixture_hypothesis']='Equal original area-rig relative power per length; changed aim/origin over local bay only; no photometry claim.';bpy.ops.wm.save_as_mainfile(filepath=str(a.out/'Palace-PHB1-Cycles-local-fixture-review.blend'),compress=True)
(a.out/'fixture-audit.json').write_text(json.dumps({'sourceFixtures':len(before),'candidateFixtures':len(after),'originalRelativePowerW':orig_total,'candidateRelativePowerW':after_total,'sourceSegmentsSplit':changed,'localHypothesis':audit,'newGeometryMaxReliefM':.59,'minFixtureClearanceM':.06,'actualRenderPending':True,'limits':'Source observed broad pale strip and raised window return wash; precise fixture positions, aims and photometry authored not surveyed. No extra light energy or changed geometry.'},indent=2))
