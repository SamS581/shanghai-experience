"""Optional actual full-root V50 F05 entry gate, NOT run at native/compile checkpoint.
Run only during an explicit exclusive browser slot; use --native-only first.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import argparse, base64, json, os, threading, time, http.server, numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--native-only',action='store_true')
ap.add_argument('--size',default='640x410')
ap.add_argument('--station',choices=['terminalWest','terminalEast'],default='terminalWest')
args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
W,H=map(int,args.size.split('x'))
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&terminalEntry=v3-review'
out={'scope':'V50 full root optional diagnostic, no selection','mode':args.mode,'station':args.station,'nativeQualified':False,'actualQualified':False,'native':[],'frames':[],'errors':[],'failed':[],'external':[]}
def save(): (args.out/'report.json').write_text(json.dumps(out,indent=2))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=s.serve_forever,daemon=True).start()
def difference(x,y):
 a=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);b=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(a-b)
 return {'exact':bool((d==0).all()),'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':W,'height':H});p.set_default_timeout(120000)
  p.on('pageerror',lambda e:out['errors'].append(str(e)))
  p.on('console',lambda m:out['errors'].append(m.text) if m.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url))
  p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v50-terminal-entry-review.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review&&!!window.act34TerminalEntry',timeout=120000);p.wait_for_load_state('networkidle')
   out['boot']=p.evaluate('act34TerminalEntry.status()');save();assert out['boot']['error'] is None and out['boot']['controller']['state']=='baseline'
   for variant in ['baseline','combined','baseline']:
    a=p.evaluate('''v=>{const E=act34TerminalEntry,A=act34Review;E.setVariant(v);return {entry:E.status(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),wire:A.wireTextureAudit(),skyline:A.skylineAudit()}}''',variant)
    assert a['entry']['controller']['state']==variant
    assert a['connector']['n']==3672 and not a['connector']['failed']
    assert a['terminal']['probes']==1641 and not a['terminal']['failed']
    assert not a['nanjing']['fail']
    out['native'].append(a);save()
   for a in out['native'][1:]:
    assert a['connector']==out['native'][0]['connector'] and a['terminal']==out['native'][0]['terminal']
   assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save();print('V50 F05 native qualified',flush=True)
   if not args.native_only:
    assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('m=>act34Review.prepareAppearanceMode(m)',args.mode)
    for i,variant in enumerate(['baseline','canopy','combined','baseline']):
     start=time.monotonic()
     a=p.evaluate('''([s,m,v])=>{const E=act34TerminalEntry,A=act34Review;E.setVariant(v);A.resetExactRange();const view=A.select(s,m,.35);return {view,entry:E.status(),range:A.exactRangeAudit()}}''',[args.station,args.mode,variant])
     a['variant']=variant;a['softwareWallSeconds']=time.monotonic()-start;a['eyeHeight']=a['view']['eyeHeight']
     assert abs(a['eyeHeight']-1.65)<.002
     f=args.out/f'frame-{i}-{variant}.png';f.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     if i:a['difference']=difference(args.out/'frame-0-baseline.png',f)
     if i==3:assert a['difference']['exact']
     out['frames'].append(a);save();print('V50 F05 actual',variant,a['view']['triangles'],a['view']['calls'],flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    assert out['frames'][0]['view']['worldEN']==out['frames'][2]['view']['worldEN']
    out['actualQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown()
