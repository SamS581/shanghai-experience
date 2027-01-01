import urllib.parse,urllib.request,json,hashlib,time
from pathlib import Path
from PIL import Image,ImageOps,ExifTags
D=Path(__file__).parent;P=D/'private'
files=[*(f'Wukang Mansion 20260418 ({i}).jpg' for i in [1,2,3]),*(f'Wukang Mansion 20250504-{i}.jpg'for i in [1,2,3]),'2026-10-02 Wukang Mansion 上海武康大楼 01.jpg','Wukang Mansion 20251128.jpg']
url='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','prop':'imageinfo','iiprop':'url|size|sha1|extmetadata','titles':'|'.join('File:'+x for x in files)})
ua='ShanghaiDuskToNeonResearch/1.0 (small-scale public image reference verification)'
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':ua}),timeout=30).read()
r=json.loads(get(url));out=[]
for ix,page in enumerate(r['query']['pages'].values()):
 e=page['imageinfo'][0];title=page['title'];meta=e['extmetadata'];lic=meta.get('LicenseShortName',{}).get('value','');url=e['url'].split('?')[0];row={'title':title,'page':e['descriptionurl'],'license':lic,'licenseURL':meta.get('LicenseUrl',{}).get('value'),'artist':meta.get('Artist',{}).get('value'),'date':meta.get('DateTimeOriginal',{}).get('value'),'url':url,'width':e['width'],'height':e['height'],'size':e['size']}
 if lic not in ['CC0','CC BY 4.0']:print(title,'not downloaded',lic);out.append(row);continue
 name=f'photo-{ix:02}.jpg';f=P/name
 if not f.exists():
  try:f.write_bytes(get(url))
  except Exception as x:print('fetch failed',title,x);out.append(row);continue
 try:
  im=Image.open(f);im.verify();im=Image.open(f);ex=im.getexif();gps=ex.get_ifd(34853);eg={}
  for k,v in gps.items():
   try:eg[str(k)]=[float(x)for x in v]if isinstance(v,tuple)else float(v)
   except:eg[str(k)]=str(v)
  preview=ImageOps.exif_transpose(im);preview.thumbnail((800,800));preview.save(P/f'preview-{ix:02}.jpg')
  row.update({'privateFilename':name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'actualWidth':im.width,'actualHeight':im.height,'gpsExif':eg})
  print(title,lic,im.size,name)
 except Exception as x:print('bad file',title,x)
 out.append(row);time.sleep(.4)
(P/'photo-register-private.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
