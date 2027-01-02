"""Actual offline native-vs-layered source crown angle checks, not WebGL frame proof."""
from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,sys,json,hashlib
root=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
p=root/'angular';bake=root/'bake'; result={'independentDirections':[],'axisSlabChecks':[],'method':'Blender actual orthographic emission renders from true native source LOD1 and fixed layered planes. Image alpha threshold .28 on composited pixels, not browser per-plane alphaTest. Compare exact source proxy only, no claim compared with Shanghai photograph.'}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for az,el in [(45,0),(135,0),(225,0),(315,0),(45,27),(210,-12)]:
 src=p/f'{az}-{el}-source.png'; dst=p/f'{az}-{el}-layered.png'
 r={'azimuthDeg':az,'elevationDeg':el,'nativeSHA256':digest(src),'layeredSHA256':digest(dst),'resolutionTests':[]}
 a=Image.open(src).convert('RGBA');b=Image.open(dst).convert('RGBA')
 for n in [480,64,32,16,8]:
  f=lambda x:np.asarray(x.getchannel('A').resize((n,n),Image.Resampling.BOX))/255
  A=f(a);B=f(b);aa=A>=.28;bb=B>=.28
  r['resolutionTests'].append({'renderPixels':n,'nativeAlphaCoverage':float(aa.mean()),'layeredAlphaCoverage':float(bb.mean()),'coverageRatio':float(bb.sum()/max(1,aa.sum())),'silhouetteIoU':float((aa&bb).sum()/max(1,(aa|bb).sum())),'meanAlphaRatio':float(B.mean()/A.mean())})
 result['independentDirections'].append(r)
for ax in 'xyz':
 a,b,full=[np.asarray(Image.open(bake/f'{ax}{i}.png').convert('RGBA'))[:,:,3]/255 for i in [0,1,2]]
 c=a+(1-a)*b;A=full>=.28;B=c>=.28
 result['axisSlabChecks'].append({'axis':ax,'coverageRatio':float(B.sum()/A.sum()),'silhouetteIoU':float((A&B).sum()/(A|B).sum()),'compositeAlphaMAE':float(np.abs(c-full).mean())})
(out/'bank-foliage-v91-angular-proof.json').write_text(json.dumps(result,indent=2))
sheet=Image.new('RGB',(960,3*545),(32,35,39));d=ImageDraw.Draw(sheet)
for i,(az,el) in enumerate([(45,0),(135,0),(45,27)]):
 y=i*545
 for j,typ in enumerate(['source','layered']):
  im=Image.open(p/f'{az}-{el}-{typ}.png').convert('RGBA')
  bg=Image.new('RGBA',im.size,(113,135,156,255));bg.alpha_composite(im);sheet.paste(bg.convert('RGB'),(j*480,y+35))
  d.text((j*480+8,y+9),f'{az} deg / {el} deg · '+('actual native source' if j==0 else 'actual fixed depth slabs'),fill='white')
sheet.save(out/'bank-foliage-v91-source-proof.jpg',quality=92)
print('six directions',[(x['azimuthDeg'],x['elevationDeg'],round(x['resolutionTests'][0]['coverageRatio'],3),round(x['resolutionTests'][0]['silhouetteIoU'],3),round(x['resolutionTests'][2]['coverageRatio'],3)) for x in result['independentDirections']]);print('axis',result['axisSlabChecks'])
