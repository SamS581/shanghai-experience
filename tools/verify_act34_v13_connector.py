"""Actual integrated root connector candidate. Geometry, no teleport/fold; F01 deck unchanged."""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v13.html?connector=f03&terminals=f02');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  out['native']=p.evaluate('act34Review.auditConnectorNative()')
  print('NATIVE',out['native'],flush=True)
  assert out['native']['failed']==0 and out['native']['centerSeamM']<1e-6 and out['native']['heightSeamM']<.045
  out['start']=p.evaluate("act34Review.roam.startLandRoam('end','dusk')");p.evaluate('act34Review.roam.setGuide(true)')
  out['join']=p.evaluate('act34Review.roam.advanceRoam(.1,{},true)')
  assert out['join']['state']['area']=='connector' and out['join']['nativeConnectorSupported'],out['join']
  p.screenshot(path=str(a.out/'root-join.png'),timeout=180000)
  # Logical time acceleration in test only; runtime walking is 1.35m/s.
  for name,dt in [('old-deck',130),('new-deck',100),('tower',160),('pier',64)]:
   out[name]=p.evaluate('dt=>act34Review.roam.advanceRoam(dt,{},true)',dt)
   print(name,out[name]['state'],flush=True)
   p.screenshot(path=str(a.out/f'{name}.png'),timeout=180000)
  out['end']=p.evaluate('act34Review.roam.state()')
  assert out['end']['area']=='terminal' and out['end']['stage']=='west' and out['end']['arc']>=0
  assert out['end']['blockedMoves']==0
  out.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(out,indent=2))
