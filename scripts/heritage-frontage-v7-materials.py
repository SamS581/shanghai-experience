"""Rectify clean CC0 stone swatches only. No entire facade, logos, windows or people embedded."""
from pathlib import Path
from PIL import Image,ImageOps,ImageFilter
import numpy as np, hashlib,json
src=Path('private/v7-sources');out=Path('private/texture');out.mkdir(exist_ok=True)
# Coordinates are manually selected clean masonry interiors in the orientation-corrected
# 800x1200 or 1200x800 source previews. Actual samples are taken at native resolution.
patches={'nia':([(482,575),(509,573),(509,603),(482,604)],(800,1200)),'taiwan':([(341,720),(385,719),(385,751),(341,751)],(800,1200)),'bund18':([(277,322),(302,323),(301,341),(276,341)],(1200,800))}
result=[]
for name,(corners,preview) in patches.items():
 p=src/(name+'.jpg');a=np.asarray(ImageOps.exif_transpose(Image.open(p)).convert('RGB')).astype(np.float32);h,w=a.shape[:2];points=np.array(corners,dtype=np.float32)*[w/preview[0],h/preview[1]];points=points.astype(np.float32)
 pw=max(64,int(np.linalg.norm(points[1]-points[0])));ph=max(64,int(np.linalg.norm(points[-1]-points[0])));dest=[[0,0],[pw-1,0],[pw-1,ph-1],[0,ph-1]];A=[];B=[]
 for (x,y),(u,v) in zip(dest,points):A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
 co=np.linalg.solve(A,B);patch=np.asarray(Image.fromarray(a.astype('uint8')).transform((pw,ph),Image.Transform.PERSPECTIVE,co,Image.Resampling.BICUBIC)).astype(np.float32);
 # Preserve source grain, not the incident daylight. Remove broad color cast and
 # vignette using a local blurred low-frequency divide, with limited correction.
 lin=(patch/255.)**2.2;low=np.stack([np.asarray(Image.fromarray(np.round(lin[:,:,i]*255).astype('uint8')).filter(ImageFilter.GaussianBlur(max(10,min(pw,ph)/5)))).astype(np.float32)/255 for i in range(3)],axis=2);target=np.median(lin,axis=(0,1));flat=np.clip(lin*np.clip(target/np.maximum(low,.008),.8,1.25),0,1);srgb=np.round(flat**(1/2.2)*255).astype('uint8');
 # Mirrored native tile avoids hard seams; 2x2 repeats represent material swatch,
 # not exact joint placement. Physical architecture provides large ashlar joints.
 tile=np.concatenate([srgb,srgb[:,::-1]],axis=1);tile=np.concatenate([tile,tile[::-1]],axis=0);file=out/f'frontage-{name}-v7.webp';Image.fromarray(tile).save(file,quality=95,method=6);result.append({'name':name,'sourceSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'previewCorners':corners,'previewDimensions':preview,'nativeCropDimensions':[pw,ph],'outputDimensions':[tile.shape[1],tile.shape[0]],'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'medianSrgb':np.median(srgb,axis=(0,1)).tolist(),'file':file.name});print(name,result[-1])
Path('private/v7-charts/materials.json').write_text(json.dumps(result,indent=2))
