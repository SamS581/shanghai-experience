"""Actual root merged V10 eye-height and native support diagnostic.
F02 is explicitly opt-in: geographic Bund to pier gap not modeled.
Tests report exact duplicate context occlusion rather than suppressing it."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--terminals',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];failed=[];external=[];p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/act34-roam-v10.html'+('?terminals=f02' if a.terminals else '')
  p.goto(url);p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  result['native']=p.evaluate('act34Review.auditJoinedRoute()');result['traffic']=p.evaluate('act34Review.auditTraffic()');print('NATIVE',result['native'],'TRAFFIC',result['traffic'],flush=True)
  result['terminal']=p.evaluate('act34Review.auditTerminalIntegration()') if a.terminals else None;print('TERMINAL',result['terminal'],flush=True)
  result['views']={}
  stations=[('west','centralWest','dusk',.35),('east','centralEast','night',.35),('reveal','reveal','dusk',.35),('ferry','ferryEast','night',.35)] if not a.terminals else [('terminalWest','terminalWest','night',0),('terminalEast','terminalEast','night',1)]
  for label,name,mode,t in stations:
   result['views'][label]=p.evaluate('c=>act34Review.select(...c)',[name,mode,t]);p.screenshot(path=str(a.out/f'{label}.png'),timeout=180000);print(label,flush=True)
  result.update(errors=err,failedRequests=failed,externalRequests=external);assert not err and not failed and not external,(err,failed,external);b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
