"""Actual paired 1.65 m eyes; conditional photo perspective separately.
No raw photos used as runtime input. Require same camera and no errors."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--pose2',type=Path,required=True);ap.add_argument('--pose3',type=Path,required=True);ap.add_argument('--pose4',type=Path,required=True);ap.add_argument('--conditional-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
poses={k:json.loads(v.read_text()) for k,v in [('source2',a.pose2),('source3',a.pose3),('source4',a.pose4)]};poses['source4']=poses['source4']['variants']['architecture'][0]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('context-architecture','&contextarchitecture=1')]:
   errors=[];failed=[];external=[];views={};geometry=[]
   def page(w,h):
    p=b.new_page(viewport={'width':w,'height':h});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
    p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-context-architecture.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
    geometry.append(p.evaluate('pudongReview.contextArchitecture?.stats||null'));return p
   if not a.conditional_only:
    p=page(1100,680)
    for name,args in [
      ('reveal-dusk',[12.550708,-132.59435,1.65,95,9,'dusk',42,4.2]),
      ('reveal-night',[12.550708,-132.59435,1.65,95,9,'night',42,4.2]),
      ('central-east-dusk',[14.216,7,1.65,83,9,'dusk',42,4.2]),
      ('central-north-night',[14.216,7,1.65,66,2,'night',29,4.2]),
      ('north-resolve-day',[14.216,7,1.65,66,2,'day',29,4.2])
    ]:
     views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
    p.close()
   for n,pose in poses.items():
    p=page(pose['width'],pose['height'])
    views[n]=p.evaluate('(c)=>pudongReview.drawPhysicalCamera(c,"night")',pose);p.screenshot(path=str(a.out/f'{variant}-{n}.png'),timeout=180000);print(variant,n,flush=True);p.close()
   result[variant]={'views':views,'geometry':geometry,'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external)
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
