"""One local WebGL page, original vs F09 with identical native eye-height camera."""
from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--quick',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
result={'city':False,'nativeShadows':False,'actualMirrorWater':True,'views':{},'errors':[],'failedRequests':[],'externalRequests':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':560 if a.quick else 700,'height':364 if a.quick else 455})
  def err(e):result['errors'].append(str(e));print('BROWSER ERROR',str(e),flush=True)
  p.on('pageerror',err);p.on('console',lambda e:err(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:result['failedRequests'].append(r.url));p.on('request',lambda r:result['externalRequests'].append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f09-review.html?capture=1&lite=1&city=0'
  p.goto(url,timeout=150000);p.wait_for_function('!!window.f05Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  views=[('aft',41,0),('side',41,0),('cargo',31.7,0),('far',41,0)]
  if a.quick:views=[('aft',41,0),('cargo',31.7,0),('far',41,0)]
  for label,t,shift in views:
   for candidate in [True,False]:
    p.evaluate('x=>f05Review.selectWake(x)',candidate)
    info=p.evaluate('([which,t,shift])=>f05Review.wakeView(which,t,shift)',[label,t,shift]);assert abs(info['eyeHeight']-1.65)<1e-8
    suffix='f09' if candidate else 'old';name=f'{label}-{suffix}';result['views'][name]=info;p.screenshot(path=str(a.out/f'{name}.png'),timeout=180000);print(name,flush=True)
  p.evaluate('f05Review.selectWake(true)')
  info=p.evaluate('f05Review.wakeView("aft",43,1.15)');assert abs(info['eyeHeight']-1.65)<1e-8
  result['views']['aft-translated-2s']=info;p.screenshot(path=str(a.out/'aft-translated-2s.png'),timeout=180000);print('aft-translated-2s',flush=True)
  result['domain']=p.evaluate('f05Review.f09Audit()')
  assert not result['errors'] and not result['failedRequests'] and not result['externalRequests'],result
  p.close();b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
