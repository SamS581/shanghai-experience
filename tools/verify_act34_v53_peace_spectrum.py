"""Actual optional V53 same-source spectral comparison, translated native camera poses. Only run with explicit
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
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--poses',nargs='+',choices=['midRoute','startRoute','midFacade','startFacade'],default=['midRoute','startRoute','startFacade'])
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
import math
source=json.load(open('reference/nanjing-hotel-approach-hn1.json'))['peace']
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review'
for v in [2,3]:
 pins=json.load(open(f'reference/peace-upper-light-v{v}-pins.json'))
 for name,sz,sha in [(pins['texture'],pins['textureBytes'],pins['sha256']),(pins['uv'],pins['uvBytes'],pins['uvSHA256'])]:
  data=(Path(f'peace-light-v{v}-assets')/name).read_bytes()
  assert len(data)==sz and hashlib.sha256(data).hexdigest()==sha
out={'scope':'all','mode':a.mode,'poses':{},'errors':[],'failed':[],'external':[],'nativeQualified':False,'visualSelected':False}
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
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v53-peace-spectrum.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('''()=>{const A=act34Review;return {bake:A.peaceBakeAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),skyline:A.skylineAudit()}}''')
   n=out['native'];assert n['bake']['enabled']==False and n['bake']['targetMeshes']==4 and n['bake']['sourceTriangles']==25416 and n['bake']['unchangedGeometry']
   assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail']
   assert not out['errors'] and not out['failed'] and not out['external']
   out['nativeQualified']=True;save();print('V53 NATIVE BOOT',flush=True)
   assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
   for label in a.poses:
    s='nanjingStart' if label.startswith('start') else 'nanjingMid'
    coords=p.evaluate('s=>act34Review.landStations[s]',s)
    if label.endswith('Route'): look=coords[3:5]
    else:
     f=.78 if label.startswith('mid') else .65
     target=[source['fromEN'][j]+f*(source['toEN'][j]-source['fromEN'][j]) for j in (0,1)]+[15.]
     de=target[0]-coords[0];ds=target[1]-coords[1];dy=target[2]-coords[2]
     look=[math.degrees(math.atan2(de,-ds))%360,math.degrees(math.atan2(dy,math.hypot(de,ds)))]
    record={'station':s,'cameraEN':coords[:3],'look':look,'frames':[]};out['poses'][label]=record;save()
    for variant in ['off','neutral','warm','restore']:
     enabled=variant in ['neutral','warm'];spectrum='neutral' if variant=='neutral' else 'warm'
     start=time.monotonic()
     row=p.evaluate('''([s,m,look,on,spectrum])=>{const A=act34Review;A.setPeaceSpectrum(spectrum);A.setPeaceGain(96);A.setPeaceBake(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,bake:A.peaceBakeAudit(),range:A.exactRangeAudit()}}''',[s,a.mode,look,enabled,spectrum])
     row['variant']=variant;row['softwareWallSeconds']=time.monotonic()-start
     assert row['bake']['enabled']==enabled and row['bake']['spectrum']==spectrum and row['bake']['normalizedGain']==96 and row['bake']['unchangedGeometry']
     assert abs(row['view']['eyeHeight']-1.65)<.002
     img=a.out/f'{label}-{variant}.png';img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     if variant!='off':row['difference']=image_stats(a.out/f'{label}-off.png',img)
     if variant=='warm':row['neutralDifference']=image_stats(a.out/f'{label}-neutral.png',img)
     if variant=='restore':assert row['difference']['exact']
     record['frames'].append(row);save();print('V53 FRAME',label,variant,row['view']['triangles'],row['view']['calls'],row.get('neutralDifference',row.get('difference')),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    assert len({(r['view']['triangles'],r['view']['calls']) for r in record['frames']})==1
    # Some route views legitimately do not see a target. Preserve all views and report unchanged frames rather than rebias camera.
    record['actualPairQualified']=True;save()
   out['actualPairQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
