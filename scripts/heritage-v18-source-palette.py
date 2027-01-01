"""Source garment UV albedo diagnostic, not photographed or rendered colors.
Area-weight source clothing triangle centroids by top/bottom native mesh Y.
This only exposes potentially repetitive source palette choices for visual QA;
never alters skin/garment texture or assigns real visitor attributes.
"""
from pathlib import Path
import argparse,struct,json,io
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
D={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4};records=[]
def srgb2lin(x):return np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4)
def lin2srgb(x):return np.where(x<.0031308,12.92*x,1.055*np.maximum(x,0)**(1/2.4)-.055)
for path in sorted(a.source.glob('*.glb')):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:];
 def acc(i):
  x=j['accessors'][i];v=j['bufferViews'][x['bufferView']];return np.frombuffer(raw,D[x['componentType']],offset=v.get('byteOffset',0)+x.get('byteOffset',0),count=x['count']*N[x['type']]).reshape(x['count'],N[x['type']])
 source=[]
 for node in j['nodes']:
  if node.get('name') not in ('Outfit_original','Outfit_formal','Top_shirt','Top_tee','Trousers','Shoes') or 'mesh' not in node:continue
  for pr in j['meshes'][node['mesh']]['primitives']:
   at=pr['attributes'];pos=acc(at['POSITION']);uv=acc(at['TEXCOORD_0']);ix=acc(pr['indices']).reshape(-1,3);q=pos[ix];cent=q.mean(1);triA=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)*.5;u=uv[ix].mean(1)%1;mat=j['materials'][pr['material']]['pbrMetallicRoughness'];tx=j['textures'][mat['baseColorTexture']['index']];im=j['images'][tx['extensions']['EXT_texture_webp']['source']];v=j['bufferViews'][im['bufferView']];off=v.get('byteOffset',0);pic=np.asarray(Image.open(io.BytesIO(raw[off:off+v['byteLength']])).convert('RGB'),dtype=float)/255;h,w,_=pic.shape;rgb=srgb2lin(pic[np.minimum(h-1,(u[:,1]*h).astype(int)),np.minimum(w-1,(u[:,0]*w).astype(int))]);rgb*=np.asarray(mat.get('baseColorFactor',[1,1,1,1]))[:3];
   if 'COLOR_0' in at:
    ca=j['accessors'][at['COLOR_0']];c=acc(at['COLOR_0']).astype(float);c=c/(255 if ca['componentType']==5121 else 65535 if ca['componentType']==5123 else 1);rgb*=c[ix].mean(1)[:,:3]
   source.append((cent[:,1],triA,np.clip(lin2srgb(rgb),0,1)))
 yy=np.concatenate([x[0] for x in source]);area=np.concatenate([x[1] for x in source]);rgb=np.concatenate([x[2] for x in source]);assert np.isfinite(rgb).all();rec={'model':path.stem,'sourceGarmentTriangleSamples':len(rgb),'yBoundsM':[float(yy.min()),float(yy.max())]}
 for label,mask in [('upper',(yy>=.92)),('lower',(yy<.92))]:
  if not np.any(mask):rec[label]={'colorRGB':None,'areaM2':0};continue
  colors=rgb[mask];w=area[mask];mean=np.average(colors,axis=0,weights=w);rec[label]={'colorRGB':[int(round(x*255)) for x in mean],'areaM2':float(w.sum())}
 records.append(rec);print(rec,flush=True)
(a.out/'source-palette-audit.json').write_text(json.dumps({'models':records,'note':'Source triangle area-weighted representative material UV colors; centroid sampled, not screen visible or actual illumination. Palette is diagnostic only; visually similar source identities still possible.'},indent=2));im=Image.new('RGB',(800,len(records)*44+36),(24,26,29));d=ImageDraw.Draw(im);d.text((12,10),'Source garment albedo diagnostic only (upper / lower); not screen renders',fill='white');
for i,r in enumerate(records):
 y=i*44+32;d.text((12,y+10),r['model'],fill=(235,235,235));
 for x,label in [(245,'upper'),(512,'lower')]:
  c=r[label]['colorRGB'];d.rectangle((x,y,x+170,y+34),fill=tuple(c) if c else (0,0,0));d.text((x+180,y+10),str(c),fill=(235,235,235))
im.save(a.out/'source-palette-audit.jpg',quality=95)
