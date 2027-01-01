"""Actual integrated geography camera verification; not navigation testing."""
from pathlib import Path
import argparse,threading,http.server,json,os
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start()
errors=[];results={};failed=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.goto(f'http://127.0.0.1:{server.server_port}/act34-joined-preview.html');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  for n,m,t in [('reveal','dusk',.35),('revealShift','dusk',.35),('heritage','dusk',.35),('street','dusk',.35),('customs','dusk',.35),('ferryEast','night',.20),('ferryWest','night',.20),('ferryEast','night',.60)]:
   k=f'{n}-{m}-{int(t*100)}';results[k]=p.evaluate('([n,m,t])=>act34Review.select(n,m,t)',[n,m,t]);p.screenshot(path=str(a.out/(k+'.png')),timeout=180000);print(k,results[k],flush=True);assert abs(results[k]['eyeHeight']-1.65)<1e-8
  b.close()
finally:
 server.shutdown();(a.out/'report.json').write_text(json.dumps({'views':results,'errors':errors,'failedRequests':failed},indent=2))
assert not errors and not failed and len(results)==8,(errors,failed)
