"""Actual native east-only matched baseline/physical selective bloom
comparison. Same geometry and cameras; water + skyline retained, no western
buildings or ferry decorations. This tests only bloom/sky occlusion, not
new materials or physical FPS."""
from pathlib import Path
import argparse,threading,http.server,json,base64,time,os
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start()
out={'scope':'east-only V29/V30 same native source skyline and MAP waterfront V3; actual river reflection; no western extras','views':[],'errors':[],'failed':[],'external':[]}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)));p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{srv.server_port}/','data:','blob:')) else None)
  flags='blueglass=1&stalecontext=1&waterfront=v3&venttower=v4&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&puresky=overcast&waterv4=1&infiniteSky=1&lighting30=review'
  try:
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-lighting-v30-review.html?'+flags,wait_until='domcontentloaded')
   p.wait_for_function('!!window.pudongReview',timeout=240000);p.wait_for_load_state('networkidle');out['rig']=p.evaluate('pudongReview.physicalLighting30.audit()');print('BOOT',flush=True);save()
   for mode in ['day','dusk','night']:
    for active in (False,True):
     tag=f'{mode}-'+('selective' if active else 'baseline');t=time.monotonic()
     v=p.evaluate("([mode,active])=>{const R=pudongReview;R.physicalLighting30.setOptions({ibl:false,ao:false,sun:false,bloom:active});const d=R.drawPose(14.216666666666669,7,1.65,95,5,mode,51,4.2);return {render:d,lighting:R.physicalLighting30.audit()};}",[mode,active])
     (a.out/f'{tag}.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
     out['views'].append({'tag':tag,**v,'softwareWallSeconds':time.monotonic()-t});print(tag,v['render'],flush=True);save();assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close();b.close()
finally:srv.shutdown();save()
