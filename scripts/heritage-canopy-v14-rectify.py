import numpy as np,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import map_coordinates
p=Path('private');src=p/'source';o=p/'rectified';W,H=1000,600;f=750.
controls=json.load(open('../../dusk-combined/private-assets/heritage-v6/v4-sources/street-controls.json'))
rows=json.load(open(src/'pose-split.json'))['views'];targets=controls['trees'][4:7]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def project(q,C):
  d=q-C;u=W/2-d[...,2]/(-d[...,0])*f;v=H/2-d[...,1]/(-d[...,0])*f
  return np.stack([u,v],-1)
def world_ray():
 x,y=np.meshgrid((np.arange(W)+.5-W/2)/f,-(np.arange(H)+.5-H/2)/f)
 return np.stack([-np.ones_like(x),y,-x],axis=-1)
d=world_ray()
for row in rows:
 C=np.array(row['pose']['cameraLocalM']);Q=np.array(row['pose']['rotationCameraToWorld']);id=row['id'];im=np.asarray(Image.open(src/(id+'.webp')).convert('RGB'))
 h,w,_=im.shape;cam=d@Q;norm=np.linalg.norm(cam,axis=-1);u=(np.arctan2(cam[:,:,0],-cam[:,:,2])%(2*np.pi))*w/(2*np.pi)-.5;v=(.5-np.arcsin(cam[:,:,1]/norm)/np.pi)*h-.5
 pic=np.stack([map_coordinates(im[:,:,k],[v,u],order=1,mode='wrap') for k in range(3)],-1).astype('u1')
 f0=Image.fromarray(pic);f0.save(o/(id+'.png'));g=f0.copy();draw=ImageDraw.Draw(g)
 for j,t in enumerate(targets):
  e,y,s=t['center'];h=t['h'];R=t['radius'];q=np.array([e,y,s]);pts=np.array([q,q+[0,h,0],q+[0,h*.6,-R],q+[0,h*.6,R]])
  pp=project(pts,C);color=['#00ffde','#ffcc44','#ff6688'][j]
  draw.line([tuple(pp[0]),tuple(pp[1])],fill=color,width=3);draw.line([tuple(pp[2]),tuple(pp[3])],fill=color,width=3)
  xy=pp[1];draw.text((xy[0]+4,xy[1]),f'T{j+4} {h:.1f}m',font=font,fill=color)
 draw.text((10,10),f"{row['newRole']} {id} src C={C.round(2)}",font=font,fill='white',stroke_width=1,stroke_fill='black')
 g.save(o/(id+'-controls.png'))
# visual source overview
out=Image.new('RGB',(1400,1750),(25,31,34));draw=ImageDraw.Draw(out)
for i,row in enumerate(sorted(rows,key=lambda a:a['pose']['cameraLocalM'][2])):
 img=Image.open(o/(row['id']+'-controls.png'));img.thumbnail((690,414));# crop vertical content around horizon
 crop=img.crop((0,100,690,342));x=(i%2)*700;y=(i//2)*345
 out.paste(crop,(x,y+35));draw.text((x+10,y+9),f"{row['newRole']} s {row['pose']['cameraLocalM'][2]:.2f} {row['id']}",font=font,fill='white')
out.save(o/'source-controls-grid.jpg',quality=90)
