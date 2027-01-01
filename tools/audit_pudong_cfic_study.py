"""Actual matched eye-level and vessel-near north-bank facade comparisons."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('cfic','&cfic=1')]:
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-cfic-study.html?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   views={}
   for name,c in [('north-night',[14.216,7,1.65,66,2,'night',29,4.2]),('north-day',[14.216,7,1.65,66,2,'day',29,4.2]),('north-dusk',[14.216,7,1.65,66,2,'dusk',29,4.2]),('north-river-night',[600,-350,3.8,77,5,'night',38,4.2])]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',c);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,views[name],flush=True)
   result[variant]={'views':views,'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external);p.close()
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
