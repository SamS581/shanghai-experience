from pathlib import Path
import threading,http.server,json
from playwright.sync_api import sync_playwright
out=Path('private-review/baseline');out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  errs=[];failed=[];external=[];p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda e:errs.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/ferry-f04-review.html?capture=1&baseline=1');p.wait_for_function('!!window.f04Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  for n in ['exteriorAft','upperInterior']:
   result[n]=p.evaluate('n=>f04Review.view(n)',n);p.screenshot(path=str(out/f'{n}.png'),timeout=180000);print(n,flush=True)
  result.update(errors=errs,failedRequests=failed,externalRequests=external);assert not errs and not failed and not external,(errs,failed,external);b.close()
finally:
 srv.shutdown();(out/'report.json').write_text(json.dumps(result,indent=2))
