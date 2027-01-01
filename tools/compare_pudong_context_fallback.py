"""Actual paired eyes and temporal water comparison, independent of geometry study."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&contextarchitecture=1&riverchop=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('contextfallback','&contextfallback=1')]:
   err=[];failed=[];external=[];views={};p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-context-fallback.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   for name,args in [
      ('reveal-night0',[12.550708,-132.59435,1.65,95,9,'night',42,4.2]),
      ('reveal-night1',[12.550708,-132.59435,1.65,95,9,'night',42,5.1]),
      ('reveal-dusk',[12.550708,-132.59435,1.65,95,9,'dusk',42,4.2]),
      ('central-day',[14.216,7,1.65,83,9,'day',42,4.2]),
      ('ferry-night',[728.439497,712.783531,3.8,43,9,'night',42,4.2])
   ]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   result[variant]={'views':views,'errors':err,'failed':failed,'external':external};assert not err and not failed and not external,(err,failed,external);p.close()
  b.close()
  # Bottom 100 px water and upper city from actual fixed eyes.
  for k in ['baseline','contextfallback']:
   x=np.array(Image.open(a.out/f'{k}-reveal-night0.png').convert('RGB')).astype('int16');y=np.array(Image.open(a.out/f'{k}-reveal-night1.png').convert('RGB')).astype('int16');d=np.abs(x-y)
   result[k]['water_change_over4']=float(np.mean(d[-100:].max(2)>4));result[k]['skyline_MAE']=float(np.mean(d[:350]));print(k,result[k]['water_change_over4'],result[k]['skyline_MAE'])
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
