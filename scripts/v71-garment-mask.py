"""Conservative source-atlas garment-only mask authoring; never skin/face style."""
import os,sys,json,struct,io,hashlib
import numpy as np
from scipy.ndimage import binary_fill_holes, label
from PIL import Image,ImageFilter,ImageDraw
src,out=sys.argv[1:];os.makedirs(out,exist_ok=True)
pins=json.load(open('heritage-v19-source-pins.json'))['webp']
# Rectangles are author-inspected conservative UV-island regions from exact
# licensed source textures, then a fabric-specific chroma predicate excludes
# exposed skin and neutral holes. Not an image of real Shanghai visitors.
spec={
 'carlos_casual':('m011_body',[(.33,.025,.67,.87),(.0,.44,.30,.68),(.70,.44,1,.68)],'red'),
 'emma_casual':('f001_body',[(.325,.03,.68,.94),(.0,.27,.15,.57),(.85,.27,1,.57)],'pink'),
 'mei_casual':('f003_body',[(.32,.02,.68,.31),(.28,.44,.72,.95)],'purple'),
 'olivia_smart':('f018_body',[(.30,.025,.70,.70),(.0,.26,.30,.43),(.70,.26,1,.43)],'blue'),
 'andre_casual':('m007_body',[(.025,.03,.97,.72),(.33,.72,.68,.96)],'denim')
}
def sha(b):return hashlib.sha256(b).hexdigest()
reports=[];tiles=[]
for model,(material,rects,kind) in spec.items():
 f=os.path.join(src,model+'.glb');b=open(f,'rb').read();assert sha(b)==pins[model]['sha256'];n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:];m=next(t for t in j['materials'] if t['name']==material)
 tex=j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']];view=j['bufferViews'][j['images'][tex['extensions']['EXT_texture_webp']['source']]['bufferView']];image=raw[view.get('byteOffset',0):view.get('byteOffset',0)+view['byteLength']]
 im=Image.open(io.BytesIO(image)).convert('RGBA');A=np.asarray(im).astype(np.int16);h,w=A.shape[:2];R,G,B=A[:,:,0],A[:,:,1],A[:,:,2];area=np.zeros((h,w),bool)
 for l,t,r,d in rects:area[int(t*h):int(d*h),int(l*w):int(r*w)]=True
 if kind=='red':fabric=(R>G+35)&(R>B+30)&(G<=B+14)&(R>90)
 elif kind=='pink':fabric=(R>G+22)&(B>G+8)&(R>B+5)&(R>75)
 elif kind=='purple':fabric=(R>G+18)&(B>G+18)&(B>72)
 elif kind=='blue':fabric=(B>R+12)&(B>G+6)&(B>52)
 else:fabric=(B>R+7)&(B>G+2)&(B>45)&(G>30)
 seed=area&fabric&(A[:,:,3]>250)
 # A garment color threshold must not stipple cloth folds. Fill enclosed
 # dark-fold holes and close small within-island gaps. Explicit warm-exposed
 # skin rejection and conservative island boundary still constrain result.
 closed=np.asarray(Image.fromarray((seed*255).astype(np.uint8),'L').filter(ImageFilter.MaxFilter(19)).filter(ImageFilter.MinFilter(19)))>0
 merged=binary_fill_holes(closed)&area&~((R>G+18)&(G>B+15))&(A[:,:,3]>250)
 lab,n=label(merged);counts=np.bincount(lab.ravel());valid=counts>=1200;valid[0]=False
 maskImage=Image.fromarray((valid[lab]*255).astype(np.uint8),'L').filter(ImageFilter.MinFilter(11))
 # Preserve a hard protected buffer even with linear/mipmap filtering. No
 # downsampling or mip bleed across source garment/skin atlas boundaries.
 mask=np.asarray(maskImage)>0;assert mask.sum()>w*h*.025
 fmask=os.path.join(out,model+'-garment-mask.png');maskImage.save(fmask,optimize=True)
 # Offline preview: recolor authorized selected fabric only; preserve exact
 # decoded source albedo bytes elsewhere, including skin and all alpha.
 rgb=A[:,:,:3].astype(np.float32)/255
 lin=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
 Y=lin@np.array([.2126,.7152,.0722]);previews=[]
 palettes=[[.20,.34,.23],[.26,.19,.38],[.48,.29,.12]]
 for palette in palettes:
  q=np.asarray(palette);goal=np.clip(Y[:,:,None]*(q/(q@np.array([.2126,.7152,.0722]))),0,1);outlin=lin*.22+goal*.78;v=np.where(outlin<=.0031308,outlin*12.92,1.055*outlin**(1/2.4)-.055);Z=A.copy();Z[:,:,:3][mask]=np.round(np.clip(v,0,1)*255).astype(np.int16)[mask];assert np.array_equal(Z[~mask],A[~mask]);assert np.array_equal(Z[:,:,3],A[:,:,3])
  previews.append(Image.fromarray(Z.astype(np.uint8),'RGBA'))
 # Private contact sheet overlay only; source image pixels never committed.
 overlay=np.array(im);overlay[mask,:3]=(overlay[mask,:3].astype(np.float32)*.45+np.array([0,255,90])*.55).astype(np.uint8)
 tiles.append((model,im,Image.fromarray(overlay),*previews))
 reports.append({'model':model,'sourceSHA256':sha(b),'sourceImageSHA256':sha(image),'material':material,'width':w,'height':h,'maskPixels':int(mask.sum()),'maskFraction':float(mask.mean()),'maskSHA256':sha(open(fmask,'rb').read()),'maskBytes':os.stat(fmask).st_size,'maskFile':os.path.basename(fmask),'rectangles':rects,'fabricPredicate':kind,'erosionPixels':5,'palettesLinear':palettes,'unchangedSourceRGBAOutsideMask':True,'alphaUnchanged':True})
W=160;sheet=Image.new('RGB',(5*W,len(tiles)*(W+20)),'#777');d=ImageDraw.Draw(sheet)
for i,t in enumerate(tiles):
 y=i*(W+20);d.text((3,y),t[0],fill='white')
 for k,im in enumerate(t[1:]):
  a=im.copy();a.thumbnail((W,W));sheet.paste(a,(k*W,y+20),a if a.mode=='RGBA' else None)
sheet.save(os.path.join(out,'review-only-contact.jpg'),quality=85)
json.dump({'models':reports,'limits':'Garment-only masks on original synthetic licensed texture atlas. Preserve all decoded nonmask RGBA and alpha. Actual native UV filtering, source mesh visual wardrobe variants and density integration pending.'},open(os.path.join(out,'wardrobe-mask-proof.json'),'w'),indent=2)
print(json.dumps([(x['model'],round(x['maskFraction'],3),x['maskBytes']) for x in reports]))
