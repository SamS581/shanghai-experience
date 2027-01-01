import urllib.parse,urllib.request,json,hashlib,time,re
from pathlib import Path
from PIL import Image,ImageOps
D=Path(__file__).parent;P=D/'private';P.mkdir(exist_ok=True)
files=[
('Shanghai IFC with Shanghai Tower at background 20260418 (1).jpg','ring-night-train'),
('Shanghai IFC with Shanghai Tower at background 20260418 (2).jpg','ring-night-train'),
('Shanghai IFC with Shanghai Tower at background 20260418 (3).jpg','ring-night-holdout'),
('Shanghai Tower at night 20260418.jpg','ring-night-train'),
('Shanghai Tower at night 20260418 (2).jpg','avenue-night-holdout'),
('Roundabout Lujiazui 1.jpg','ring-aerial-independent-reference'),
('Walkway over Lujiazui central roundabout.jpg','ring-walk-historical-reference'),
('Shanghai, overpass.jpg','unlocated-reference-candidate'),
('Shanghai Tower (74449).jpg','observation-view-2025-training'),
('Shanghai Tower (40402).jpg','observation-view-2025-training'),
('Shanghai Tower (81630).jpg','observation-view-2025-holdout'),
('View on the observatory level of Shanghai Tower.jpg','observation-south-reference'),
('Shanghai Tower Aussichtsplattform.jpg','observation-interior-reference'),
('View from the Shanghai Tower observatory deck.jpg','observation-night-independent-holdout'),
]
download_allowed=True
roles={'File:'+name:role for name,role in files}
url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','prop':'imageinfo','iiprop':'url|size|sha1|extmetadata','titles':'|'.join(roles)})
ua='ShanghaiDuskToNeonResearch/1.0 (small-scale public image reference verification)'
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':ua}),timeout=35).read()
r=json.loads(get(url));out=[]
for ix,page in enumerate(sorted(r['query']['pages'].values(),key=lambda x:x['title'])):
 e=page['imageinfo'][0];title=page['title'];meta=e['extmetadata'];lic=meta.get('LicenseShortName',{}).get('value','');url=e['url'].split('?')[0];row={'title':title,'role':roles[title],'page':e['descriptionurl'],'license':lic,'licenseURL':meta.get('LicenseUrl',{}).get('value'),'artist':meta.get('Artist',{}).get('value'),'date':meta.get('DateTimeOriginal',{}).get('value'),'url':url,'width':e['width'],'height':e['height'],'size':e['size']}
 if lic not in ['CC0','CC BY 4.0','CC BY-SA 4.0','CC BY-SA 3.0']:print(title,'not downloaded',lic,flush=True);out.append(row);continue
 name=f'photo-{ix:02}.jpg';f=P/name
 if not download_allowed and not f.exists():print('metadata only after rate limit',title,flush=True);out.append(row);continue
 if not f.exists():
  try:f.write_bytes(get(url))
  except Exception as x:
   print('fetch failed',title,x,flush=True)
   if getattr(x,'code',None)==429:download_allowed=False
   out.append(row);continue
 try:
  im=Image.open(f);im.verify();im=Image.open(f);ex=im.getexif();gps=ex.get_ifd(34853);eg={}
  for k,v in gps.items():
   try:eg[str(k)]=[float(x)for x in v]if isinstance(v,tuple)else float(v)
   except:eg[str(k)]=str(v)
  preview=ImageOps.exif_transpose(im);oriented=preview.size;preview.thumbnail((800,800));preview.save(P/f'preview-{ix:02}.jpg')
  row.update({'privateFilename':name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'actualWidth':im.width,'actualHeight':im.height,'orientedWidth':oriented[0],'orientedHeight':oriented[1],'gpsExif':eg})
  print(title,lic,im.size,name,flush=True)
 except Exception as x:print('bad file',title,x,flush=True)
 out.append(row);time.sleep(.4)
(P/'photo-register-private.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
