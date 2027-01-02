"""Actual optional V46 source-native bounded two-face Palace glass A/B. Only run with explicit
exclusive browser slot. One pair by default; --restore adds exact reverse toggle.
All root geometry/lighting/near-eye camera unchanged; no global visual quality claim.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, base64, hashlib, http.server, json, os, threading, time
from PIL import Image
import numpy as np

ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid')
ap.add_argument('--source-x',type=float,default=40.)
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--restore',action='store_true')
ap.add_argument('--native-only',action='store_true')
ap.add_argument('--size',type=int,nargs=2,default=(880,570))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
import math
source=json.load(open('reference/nanjing-hotel-approach-hn1.json'))['palace']
probe=json.load(open('reference/native-storefront-partial-faces-v1-pins.json'))
assert probe['span'][0]<=a.source_x<=probe['span'][1]
L=math.dist(source['fromEN'],source['toEN']);fraction=a.source_x/L
target=[source['fromEN'][j]+fraction*(source['toEN'][j]-source['fromEN'][j]) for j in (0,1)]+[3.1]
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&partialreflection=review'
pins=json.load(open('reference/local-reflection-v46-pins.json'))
for row in pins['rows']:
 p=Path('local-reflection-v46-assets')/row['assetName'];data=p.read_bytes()
 assert len(data)==row['assetBytes'] and hashlib.sha256(data).hexdigest()==row['assetSHA256']
for row in probe['faces'].values():
 for pin in row.values():
  data=(Path('partial-storefront-v1-assets')/pin['path']).read_bytes()
  assert len(data)==pin['bytes'] and hashlib.sha256(data).hexdigest()==pin['sha256']
out={'scope':'all','station':a.station,'sourceX':a.source_x,'targetWorldEN':target,'mode':a.mode,
     'errors':[],'failed':[],'external':[],'frames':[],'nativeQualified':False,'visualSelected':False}
transfers=[]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_response(self,code,message=None):
  self.status_code=code;self.content_length=0;return super().send_response(code,message)
 def send_header(self,k,v):
  if k.lower()=='content-length':self.content_length=int(v)
  return super().send_header(k,v)
 def end_headers(self):
  transfers.append({'path':self.path,'status':self.status_code,'bytes':self.content_length})
  return super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=s.serve_forever,daemon=True).start()
def save():
 out['transfer']=transfers;(a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 d=np.abs(np.asarray(Image.open(x).convert('RGB')).astype(np.int16)-np.asarray(Image.open(y).convert('RGB')).astype(np.int16))
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)))
  p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url))
  p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v46-partial-reflection.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('''()=>{const A=act34Review;return {reflection:A.partialFacadeReflectionAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),skyline:A.skylineAudit()}}''')
   n=out['native'];assert n['reflection']['active']==False and n['reflection']['faces']==['+X','+Z'] and not n['reflection']['fullCube'] and not n['reflection']['pmrem']
   assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail']
   assert not out['errors'] and not out['failed'] and not out['external']
   coords=p.evaluate('s=>act34Review.landStations[s]',a.station);de=target[0]-coords[0];ds=target[1]-coords[1];dy=target[2]-coords[2];look=[math.degrees(math.atan2(de,-ds))%360,math.degrees(math.atan2(dy,math.hypot(de,ds)))];out['view']=look;out['nativeCameraEN']=coords[:3];out['nativeQualified']=True;save();print('V46 PARTIAL NATIVE REFLECTION BOOT',look,flush=True)
   if not a.native_only:
    assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
    for i,enabled in enumerate([False,True]+([False] if a.restore else [])):
     start=time.monotonic()
     row=p.evaluate('''([s,m,look,on])=>{const A=act34Review;A.setPartialFacadeReflection(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,reflection:A.partialFacadeReflectionAudit(),range:A.exactRangeAudit()}}''',[a.station,a.mode,look,enabled])
     row['enabled']=enabled;row['softwareWallSeconds']=time.monotonic()-start
     assert row['reflection']['active']==(enabled and a.mode=='dusk') and row['reflection']['mode']==a.mode
     assert abs(row['view']['eyeHeight']-1.65)<.002
     img=a.out/f'frame-{i}.png';img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     if i:row['difference']=image_stats(a.out/'frame-0.png',img)
     if i==2:assert row['difference']['exact']
     out['frames'].append(row);save();print('V46 PARTIAL REFLECTION FRAME',i,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    assert len({(r['view']['triangles'],r['view']['calls']) for r in out['frames']})==1
    # Candidate must affect actual image to pass; perceptual selection remains separate.
    out['visibleEffect']=not out['frames'][1]['difference']['exact'];assert a.mode=='dusk' or not out['visibleEffect']
    out['actualPairQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
