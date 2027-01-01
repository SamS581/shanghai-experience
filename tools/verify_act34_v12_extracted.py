"""Fresh offline extracted V12 input and exact west dusk render."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();r={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda x:f.append(x.url));p.on('request',lambda x:e.append(x.url) if not x.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not x.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v12.html?frontage=v10&blueglass=1&terminals=f02')
  p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  r['pose']=p.evaluate("act34Review.select('centralWest','dusk',.35)");p.screenshot(path=str(a.out/'west-dusk.png'),timeout=180000)
  r['probe']=p.evaluate('act34Review.auditHeritageLight()')
  p.mouse.click(400,270);p.wait_for_timeout(150)
  r['before']=p.evaluate('act34Review.roam.state()')
  p.keyboard.down('w')
  p.wait_for_function("act34Review.roam.state().distanceM > .30",timeout=60000)
  p.keyboard.up('w');r['after']=p.evaluate('act34Review.roam.state()')
  p.keyboard.press('Escape')
  r.update(errors=err,failedRequests=f,externalRequests=e)
  assert r['after']['distanceM']>.30 and not err and not f and not e
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(r,indent=2))
