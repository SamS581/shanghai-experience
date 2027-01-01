"""Actual native scene ID masks for conditional source views and real walking views."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--pose4',type=Path,required=True);ap.add_argument('--pose3',type=Path,required=True);ap.add_argument('--pose2',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
pose4=json.loads(a.pose4.read_text())['variants']['architecture'][0];pose3=json.loads(a.pose3.read_text());pose2=json.loads(a.pose2.read_text())
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[]
  for n,pose in [('source2',pose2),('source3',pose3),('source4',pose4)]:
   p=b.new_page(viewport={'width':pose['width'],'height':pose['height']});p.on('pageerror',lambda e:err.append(str(e)))
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-context-diagnostic.html?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   v=p.evaluate('(c)=>pudongReview.drawPhysicalCamera(c,"day")',pose);p.screenshot(path=str(a.out/f'{n}-geometry.png'),timeout=180000)
   names=p.evaluate('pudongReview.contextMask()');p.screenshot(path=str(a.out/f'{n}-id.png'),timeout=180000);result[n]={'names':names,'view':v}
   print(n,len(names),flush=True);p.close()
  result['errors']=err;assert not err,err;b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
