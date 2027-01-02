from pathlib import Path
from PIL import Image
import sys,hashlib,shutil,json
src,out=map(Path,sys.argv[1:]);out.mkdir(parents=True,exist_ok=True)
pins=json.load(open(src/'heritage-v12-assets/granite-asset-manifest.json'))
for p in pins['files']:assert hashlib.sha256((src/'heritage-v12-assets'/p['file']).read_bytes()).hexdigest()==p['sha256']
for n,s in [('granite-color','heritage-v12-assets/bund-granite-diff.webp'),('granite-normal','heritage-v12-assets/bund-granite-nor_gl.webp'),('granite-rough','heritage-v12-assets/bund-granite-rough.webp'),('wall-color','heritage-v7/sandstone_blocks_04_color.webp'),('wall-normal','heritage-v7/sandstone_blocks_04_normal.webp'),('wall-rough','heritage-v7/sandstone_blocks_04_roughness.webp')]:
 Image.open(src/s).convert('RGB').save(out/(n+'.png'))
for n,s in [('asphalt-color','clean_asphalt_Diffuse.jpg'),('asphalt-normal','clean_asphalt_nor_gl.jpg'),('asphalt-rough','clean_asphalt_Rough.jpg')]:shutil.copy(src/'asphalt'/s,out/(n+'.jpg'))
