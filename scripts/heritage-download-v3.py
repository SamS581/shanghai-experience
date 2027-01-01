"""Fetch the exact public CC0 sources identified in the v3 research register."""
import argparse, urllib.request, urllib.parse, json, hashlib
from pathlib import Path
src={'customs1': ('File:Customs House, Shanghai 20250501-1.jpg', '44e55f52651bb497f06dd98ea70c065ea065ac340f21e9ff2232dafdecb584d4'), 'customs2': ('File:Customs House, Shanghai 20250501-2.jpg', 'e919fa6e8a35532e7f3d048ea21d27c263ada9963c48f4d06f7a5b0667a813a7'), 'hsbc1': ('File:HSBC Building, Shanghai 20250501-1.jpg', 'bbb15e71ba67f99daab1aa2827494db9c6af6f9b349a2f4ccea6f6609c9ec684'), 'hsbc2': ('File:HSBC Building, Shanghai 20250501-2.jpg', '43929099bd8db19b26a876b8368e5346bae6dad3a0f1aaff01c5cb3bee612abf'), 'hsbc3': ('File:HSBC Building, Shanghai 20250501-3.jpg', 'a72679970cb6e5559b789d4712f4b36c14694d7702bb83a4cb18ce8d1d325ef8'), 'communications': ('File:Bank of Communications Building, Shanghai 20250501.jpg', 'b768d0cf0099d3443b8d52b40830f3c983c96be846eea6e4e58a13e0844fe5d9'), 'russo': ('File:Former Russo-Chinese Bank Building, Shanghai 20250501.jpg', '4aaf6b17ea10d749d268dd6e48ca347daf3e3674a3432e4536103949c0f080d9'), 'bankpeace': ('File:Bank of China Building & Peach Hotel 20250501.jpg', 'ca1c7f2e32021c87a5d9db45116bde7f91f21c5ca30b8f02efb3fab67ccdfa70')}
arg=argparse.ArgumentParser();arg.add_argument('--out',type=Path,default=Path('private/v3-sources'));a=arg.parse_args();a.out.mkdir(parents=True,exist_ok=True)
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
