"""Actual matched V8/V9 visual audit, run from disposable exact V8 checkout."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--with-baseline',action='store_true');ap.add_argument('--traffic-off',action='store_true');ap.add_argument('--html',default='act34-heritage-v10.html');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  variants=[('frontage9','?frontage=v9')] if a.with_baseline else []
  variants+=[('frontage10','?frontage=v10'+('&traffic=0' if a.traffic_off else ''))]
  for variant,qs in variants:
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/{a.html}{qs}');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   audit=p.evaluate('act34Review.auditJoinedRoute()');trafficAudit=p.evaluate('act34Review.auditTraffic()');print('NATIVE V9',audit,trafficAudit,flush=True);views={}
   for name,c in [('heritage',['heritage','dusk',.35]),('centralWest',['centralWest','dusk',.35]),('centralWestShift',['centralWestShift','dusk',.35])]:
    views[name]=p.evaluate('(c)=>act34Review.select(...c)',c);assert abs(views[name]['eyeHeight']-1.65)<1e-8;p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,views[name],flush=True)
   if False and trafficAudit.get('enabled'):
    p.evaluate("act34Review.select('centralWest','dusk',.35)");p.evaluate('act34Review.trafficProbe(3.0)');p.screenshot(path=str(a.out/'frontage9-centralWest-traffic3s.png'),timeout=180000)
   result[variant]={'views':views,'audit':audit,'traffic':trafficAudit,'light':p.evaluate('act34Review.auditHeritageLight()'),'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external);p.close()
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
