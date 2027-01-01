"""Actual comparison of CC0 sky-only weather and optional haze. Fixed poses."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&contextarchitecture=1&riverchop&riverhero2&banklife=1&blueglass=1&stalecontext=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('puresky','&puresky=overcast'),('sky-haze','&puresky=overcast&skyhaze=1')]:
   errors=[];failed=[];external=[];views={}
   p=b.new_page(viewport={'width':960,'height':600});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-puresky-v1.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   for name,args in [
      ('east-dusk',[12.550708,-132.59435,1.65,95,9,'dusk',42,4.2]),
      ('east-2-dusk',[14.216,7,1.65,83,9,'dusk',42,4.2]),
      ('west-sky-dusk',[12.550708,-132.59435,1.65,265,14,'dusk',56,4.2]),
      ('east-night',[12.550708,-132.59435,1.65,95,9,'night',42,4.2])
   ]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   result[variant]={'views':views,'sky':p.evaluate('pudongReview.pureSky?.audit()||null'),'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external);p.close()
  b.close()
  changes={}
  for v in ['puresky','sky-haze']:
   changes[v]={}
   for n in result['baseline']['views']:
    aa=np.array(Image.open(a.out/f'baseline-{n}.png').convert('RGB')).astype('int16');bb=np.array(Image.open(a.out/f'{v}-{n}.png').convert('RGB')).astype('int16');d=np.abs(bb-aa)
    changes[v][n]={'allChange8':float((d.max(-1)>8).mean()),'MAE':float(d.mean()/255),'exact':bool(np.all(d==0))}
  result['changes']=changes;print(changes,flush=True)
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
