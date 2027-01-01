"""Conditional night camera visual study, independent observation not a texture projection."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--pose4',type=Path,required=True);ap.add_argument('--pose3',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
pose4=json.loads(a.pose4.read_text())['variants']['architecture'][0];pose3=json.loads(a.pose3.read_text())
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('cfic','&cfic=1')]:
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':1200,'height':673});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-cfic-study.html?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   views={}
   for n,pose in [('source4',pose4),('source3',pose3)]:
    if 'cameraSourceENY' not in pose: print('unsupported pose',list(pose));continue
    views[n]=p.evaluate('(c)=>pudongReview.drawPhysicalCamera(c,"night")',pose);p.screenshot(path=str(a.out/f'{variant}-{n}.png'),timeout=180000);print(variant,n,views[n],flush=True)
   result[variant]={'views':views,'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external);p.close()
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
