import json,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start();r={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader']);errors=[];failed=[];external=[];p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{server.server_port}/') and not r.url.startswith(('data:','blob:')) else None);p.goto(f'http://127.0.0.1:{server.server_port}/act34-heritage-v10.html?frontage=v10');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  r['native']=p.evaluate('act34Review.auditJoinedRoute()');r['traffic']=p.evaluate('act34Review.auditTraffic()');r['dusk']=p.evaluate("act34Review.select('centralWest','dusk',.35)");r['motion']=p.evaluate('act34Review.trafficProbe(3.0)');r['day']=p.evaluate("act34Review.select('centralWest','day',.35)");r['night']=p.evaluate("act34Review.select('centralWest','night',.35)");
  # The root V8 keyboard/pointer input gate is already verified; check actual
  # runtime controller integration with the new time-driven vehicle updates.
  r['start']=p.evaluate("act34Review.roam.startLandRoam('centralWest','dusk')");r['step']=p.evaluate('act34Review.roam.advanceRoam(.55,{forward:1},true)');r['end']=p.evaluate('act34Review.roam.state()');r['light']=p.evaluate('act34Review.auditHeritageLight()');assert r['light']['probeCount']==3 and r['light']['localOnly'];p.evaluate('act34Review.roam.endLoop()');
  assert all(abs(r[k]['eyeHeight']-1.65)<1e-8 for k in ['dusk','day','night']);assert not errors and not failed and not external,(errors,failed,external);r.update(errors=errors,failed=failed,external=external);print(json.dumps(r),flush=True);b.close()
finally:
 server.shutdown();Path('../offline-audit.json').write_text(json.dumps(r,indent=2))
