"""Actual paired riverbank lighting and distant context activity; native placement report."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&riverchop=1&contextarchitecture=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('banklife','&banklife=1')]:
   err=[];failed=[];external=[];views={};p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-bank-life.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   stats=p.evaluate('pudongReview.bankLife?.stats||null');print(variant,stats,flush=True)
   for name,args in [
      ('reveal-night',[12.550708,-132.59435,1.65,95,9,'night',42,4.2]),
      ('reveal-dusk',[12.550708,-132.59435,1.65,95,9,'dusk',42,4.2]),
      ('central-east-night',[14.216,7,1.65,83,9,'night',42,4.2]),
      ('river-close-night',[310,-63,3.8,90,3,'night',39,4.2]),
      ('river-close-night-motion',[310,-63,3.8,90,3,'night',39,6.2])
   ]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   result[variant]={'views':views,'stats':stats,'errors':err,'failed':failed,'external':external};assert not err and not failed and not external,(err,failed,external);p.close()
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
