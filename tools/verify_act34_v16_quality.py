"""Actual integrated scene with V3 waterfront, natural sky and physically mixed river.
Current verified F04/05 navigation unchanged. Source assets and all optional flags explicit.
"""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--boot-only',action='store_true');ap.add_argument('--no-probe',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:(err.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(err.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/act34-roam-v16.html?connector=f03b&terminals=f02&frontage=v10&blueglass=1&stalecontext=1&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&bootonly=1'+('&probe=0' if a.no_probe else '')
  out['scope']={'localProbeEnabled':not a.no_probe,'diagnosticBootOnly':True}
  p.goto(url);
  try:p.wait_for_function('!!window.act34Review',timeout=100000)
  except Exception:
   out['startup']=p.evaluate("({trace:window.act34BootTrace||null,preview:!!window.pudongReview,document:document.readyState,network:performance.getEntriesByType('resource').slice(-15).map(x=>[x.name,x.duration])})");print('STARTUP',out['startup'],flush=True);raise
  p.wait_for_load_state('networkidle',timeout=60000)
  out['bootTrace']=p.evaluate('window.act34BootTrace');print('BOOT',out['bootTrace'],flush=True)
  out['native']=p.evaluate('act34Review.auditConnectorNative()')
  out['terminal']=p.evaluate('act34Review.auditTerminalIntegration()')
  out['waterfront']=p.evaluate('pudongReview.waterfrontMetrics')
  assert out['native']['failed']==0 and out['terminal']['failed']==0
  print('NATIVE',out['native'],out['terminal'],out['waterfront'],flush=True)
  if a.boot_only:
   out.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
   b.close();raise SystemExit(0)
  out['views']={}
  for n,s,mode,t in [('west-dusk','centralWest','dusk',.35),('east-dusk','reveal','dusk',.35),('ferry-night','ferryEast','night',.50),('east-night','centralEast','night',.35)]:
   out['views'][n]=p.evaluate('(q)=>act34Review.select(...q)',[s,mode,t]);(a.out/f'{n}.png').write_bytes(__import__('base64').b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));print(n,flush=True)
  out['probe']=p.evaluate('act34Review.auditHeritageLight()')
  out['sky']=p.evaluate('pudongReview.pureSky.audit()')
  out['water']=p.evaluate('pudongReview.waterV4.audit()')
  out.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
  b.close()
finally:
 out.update(errors=locals().get('err',[]),failedRequests=locals().get('f',[]),externalRequests=locals().get('e',[]));srv.shutdown();(a.out/'report.json').write_text(json.dumps(out,indent=2))
