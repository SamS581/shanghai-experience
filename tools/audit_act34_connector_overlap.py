"""Read-only native overlap test of pre-existing root deck and exact F03 path."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':480,'height':310});p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v13-overlap.html?terminals=f02');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  r=p.evaluate('act34Review.auditConnectorOverlap()');r.update(errors=err,failedRequests=f,externalRequests=e)
  (a.out/'report.json').write_text(json.dumps(r,indent=2));print({k:v for k,v in r.items() if k!='rec'},flush=True)
  assert not err and not f and not e
  b.close()
finally:srv.shutdown()
