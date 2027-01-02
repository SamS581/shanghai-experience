"""Actual V55 source-pinned reflection footprint candidate-first A/B. Only run with explicit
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
ap.add_argument('--station',choices=['nanjingMid','nanjingStart','terminalWest','ferryEast'],default='nanjingMid')
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--candidate-only',action='store_true')
ap.add_argument('--after-bake',action='store_true',help='Only after exact prior reference or same-page parity, use V54 source light for a wide scene diagnostic')
ap.add_argument('--look',type=float,nargs=2)
ap.add_argument('--range',action='store_true')
ap.add_argument('--reference',type=Path)
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&reflectionFootprint=review'
if a.range:q+='&reflectionRange=v1'
pins=json.load(open('reference/peace-upper-light-v4-pins.json'))
for name,sz,sha in [(pins['texture'],pins['textureBytes'],pins['sha256']),(pins['uv'],pins['uvBytes'],pins['uvSHA256'])]:
 data=(Path('peace-light-v4-assets')/name).read_bytes()
 assert len(data)==sz and hashlib.sha256(data).hexdigest()==sha
out={'scope':'all','station':a.station,'mode':a.mode,'range':a.range,'errors':[],'failed':[],'external':[],'frames':[],'nativeQualified':False,'visualSelected':False}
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
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v55-reflection-footprint.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('''()=>{const A=act34Review;return {footprint:A.reflectionFootprintAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),skyline:A.skylineAudit()}}''')
   n=out['native'];assert sorted(n['footprint']['shaderPins'])==['waterV44','wetV35'] and n['footprint']['enabled']==False
   assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail']
   assert not out['errors'] and not out['failed'] and not out['external']
   out['nativeQualified']=True;save();print('V55 REFLECTION NATIVE BOOT',flush=True)
   assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
   look=a.look or None;out['view']=look
   if a.station.startswith('nanjing'):
    coords=p.evaluate('s=>act34Review.landStations[s]',a.station);out['nativeCameraEN']=coords[:3];look=look or coords[3:5]
   for i,enabled in enumerate([True] if a.candidate_only else [True,False,True]):
    start=time.monotonic()
    row=p.evaluate('''([s,m,look,on])=>{const A=act34Review;A.setPeaceBake(false);A.setReflectionFootprint(on);A.resetExactRange();A.resetReflectionFootprint();const view=A.select(s,m,.35,look);return {view,footprint:A.reflectionFootprintAudit(),range:A.exactRangeAudit()}}''',[a.station,a.mode,look,enabled])
    assert abs(row['view']['eyeHeight']-1.65)<.002
    row['enabled']=enabled;row['softwareWallSeconds']=time.monotonic()-start
    img=a.out/f'frame-{i}.png';img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    if i:row['difference']=image_stats(a.out/'frame-0.png',img)
    if a.reference and i==0:row['earlierReferenceDifference']=image_stats(a.reference,img)
    out['frames'].append(row);save();print('V55 FRAME',i,row['view']['triangles'],row['view']['calls'],row.get('difference'),row.get('earlierReferenceDifference'),flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   if len(out['frames'])==3:
    out['exactRestoration']=out['frames'][2]['difference']['exact']
    out['actualPairQualified']=out['frames'][1]['difference']['exact'] and out['exactRestoration']
   save()
   if a.after_bake:
    earlier=out['frames'][0].get('earlierReferenceDifference',{}).get('exact',False)
    if out.get('actualPairQualified',False) or earlier:
     out['afterBakePairBasis']='actual same-page exact' if out.get('actualPairQualified',False) else 'earlier exact matched native PNG (weaker than same-page)'
     for variant in ['warm','restore']:
      row=p.evaluate('''([s,m,look,on])=>{const A=act34Review;A.setReflectionFootprint(true);A.setPeaceGain(96);A.setPeaceBake(on);A.resetExactRange();A.resetReflectionFootprint();const view=A.select(s,m,.35,look);return {view,footprint:A.reflectionFootprintAudit(),bake:A.peaceBakeAudit()}}''',[a.station,a.mode,look,variant=='warm'])
      img=a.out/f'after-bake-{variant}.png';img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
      row['variant']=variant;row['difference']=image_stats(a.out/'frame-0.png',img)
      out.setdefault('afterBakeFrames',[]).append(row);save();print('V55 AFTER BAKE',variant,row['difference'],flush=True)
     out['afterBakeRestored']=out['afterBakeFrames'][-1]['difference']['exact']
     save()
    else:out['afterBakeSkipped']='candidate not exact; no visual comparison on disqualified optimization';save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
