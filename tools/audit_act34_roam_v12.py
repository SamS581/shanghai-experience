"""Actual integrated V10 west lighting and blueglass east update at 1.65m."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];failed=[];external=[];p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/act34-roam-v12.html?frontage=v10&blueglass=1&terminals=f02'
  p.goto(url);p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  result['native']=p.evaluate('act34Review.auditJoinedRoute()');result['traffic']=p.evaluate('act34Review.auditTraffic()');result['terminal']=p.evaluate('act34Review.auditTerminalIntegration()')
  print('NATIVE OK',flush=True)
  result['views']={}
  for label,name,mode,t in [('west-dusk','centralWest','dusk',.35),('east-dusk','reveal','dusk',.35),('ferry-night','ferryEast','night',.35),('west-day','centralWest','day',.35)]:
   result['views'][label]=p.evaluate('c=>act34Review.select(...c)',[name,mode,t]);p.screenshot(path=str(a.out/f'{label}.png'),timeout=180000);print(label,flush=True)
  result['probe']=p.evaluate('act34Review.auditHeritageLight()')
  assert result['probe']['probeCount']==3 and result['probe']['localOnly']
  result.update(errors=err,failedRequests=failed,externalRequests=external);assert not err and not failed and not external,(err,failed,external);b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
