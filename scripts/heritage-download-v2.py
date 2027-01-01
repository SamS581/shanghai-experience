"""Fetch the exact public CC0 sources identified in the v2 research register."""
import argparse, urllib.request, urllib.parse, json, hashlib
from pathlib import Path
src={
 'peace':('File:Sassoon House 20250501.jpg','0a07389c09c95f5bbdc8ab2afc24aed505f756c176832166624da0aa433ad465'),
 'bank':('File:Bank of China Building, Shanghai 20250501.jpg','bfb197d68030b30325ea861353cc84bfdf0561e8d8e0aded662272b712c7657a'),
 'palace':('File:Shanghai Palace Hotel 20250501.jpg','62850f3a23303c4b358037b3deed4c84091b4fbc0240afab1159538d115073ea'),
 'bank-holdout':('File:Bank of China Building, Shanghai 20250503.jpg','a0a928a7c02596c202761bd3f62a9508bb2683b07772b3ad21b8bf32496b72a7')
}
arg=argparse.ArgumentParser();arg.add_argument('--out',type=Path,default=Path('private/v2-sources'));a=arg.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def request(url):
 return urllib.request.Request(url,headers={'User-Agent':'ShanghaiDuskToNeonResearch/1.0; Wikimedia source attribution'})
records=[]
for name,(title,expected) in src.items():
 q={'action':'query','format':'json','titles':title,'prop':'imageinfo','iiprop':'url|size|extmetadata'}
 with urllib.request.urlopen(request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(q)),timeout=30) as f:
  info=next(iter(json.load(f)['query']['pages'].values()))['imageinfo'][0]
 assert info['extmetadata']['LicenseShortName']['value']=='CC0',(name,'license changed')
 path=a.out/(name+'.jpg')
 if path.exists():b=path.read_bytes()
 else:
  with urllib.request.urlopen(request(info['url']),timeout=60) as f:b=f.read()
 actual=hashlib.sha256(b).hexdigest();assert expected==actual,(name,actual,'unexpected upstream revision')
 path.write_bytes(b)
 records.append({'name':name,'title':title,'photoUrl':info['descriptionurl'],'sourceURL':info['url'],'sha256':actual,'bytes':len(b),'license':'CC0 1.0','author':'Suicasmo','width':info['width'],'height':info['height']})
(a.out/'provenance.json').write_text(json.dumps(records,indent=2))
