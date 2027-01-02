"""One isolated actual renderer page for exact F05 west terminal, no global city.
Run only after root grants exclusive browser slot. Software timings are not hardware FPS.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
import argparse,base64,os,threading,http.server,json,time,traceback
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--pose',default='translatedLeft',choices=['pending','close','translatedLeft','translatedRight','floorNear'])
ap.add_argument('--mode',default='dusk',choices=['day','dusk','night'])
ap.add_argument('--all',action='store_true',help='optional extra translated/day and floor views')
ap.add_argument('--size',default='960x620')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
W,H=map(int,a.size.split('x'))
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
out={'frames':[],'errors':[],'failed':[],'external':[],'comparisons':[],'scope':'isolated exact source west F05 + original connector; no skyline/city/ferry/water/mirror/postprocessing. No full integration/performance selection.'}
def save(): (a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(x-y)
 return {'pixels':len(x)*len(x[0]),'maeRGBChannel8Bit':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool(np.array_equal(x,y))}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':W,'height':H});p.set_default_timeout(120000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/terminal-canopy-scoped-review-v1.html',wait_until='domcontentloaded')
   p.wait_for_function('!!window.terminalScopedReview',timeout=120000);p.wait_for_load_state('networkidle')
   out['boot']=p.evaluate('terminalScopedReview.verify()');assert out['boot']['baked']['receivers']==7 and out['boot']['baked']['fixtureIntensitySum']==120;save()
   def shot(variant,mode,pose):
    label=f'{mode}-{pose}-{variant}';t=time.monotonic();v=p.evaluate('p=>terminalScopedReview.draw(...p)',[variant,mode,pose]);f=a.out/(label+'.png')
    f.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    out['frames'].append({'label':label,'native':v,'softwareWallSeconds':time.monotonic()-t});save()
    print(label,v['triangles'],v['calls'],v['eyeHeightM'],flush=True)
    return f,v
   def actual_pair(mode,pose):
    first,v0=shot('baseline',mode,pose)
    before=a.out/f'{mode}-{pose}-before.png';first.rename(before)
    f1,v1=shot('baked',mode,pose)
    r,v2=shot('baseline',mode,pose);restored=a.out/f'{mode}-{pose}-restored.png';r.rename(restored)
    assert v0['camera']==v1['camera']==v2['camera'] and v0['quaternion']==v1['quaternion']==v2['quaternion']
    assert v1['bake']['enabled'] and v1['bake']['fixtureIntensitySum']==0 and v1['bake']['addedGlobalSpotLights']==0 and v2['bake']['fixtureIntensitySum']==120
    assert abs(v1['eyeHeightM']-1.65)<.045
    out['comparisons'].append({'mode':mode,'pose':pose,'candidate':image_stats(before,f1),'restore':image_stats(before,restored),'submittedTrianglesDelta':v1['triangles']-v0['triangles'],'submittedCallsDelta':v1['calls']-v0['calls']});save()
    assert v0['triangles']==v1['triangles']==v2['triangles'] and not out['errors'] and not out['failed'] and not out['external']
   actual_pair(a.mode,a.pose)
   if a.all:
    actual_pair('dusk','translatedRight');actual_pair('day','translatedLeft');actual_pair('dusk','floorNear')
   out['visualStatus']='actual isolated A/B rendered, selection pending visual review';save()
  except Exception:
   out['failure']=traceback.format_exc();save();raise
  finally:b.close()
finally:s.shutdown()
