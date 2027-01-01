"""One sequential local page; exact V1 restore/switch to separate V2 shader."""
from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
result={'city':False,'nativeShadows':False,'actualMirrorWater':True,'views':{},'errors':[],'failedRequests':[],'externalRequests':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':560,'height':364})
  def err(e):result['errors'].append(str(e));print('BROWSER ERROR',str(e),flush=True)
  p.on('pageerror',err);p.on('console',lambda e:err(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:result['failedRequests'].append(r.url));p.on('request',lambda r:result['externalRequests'].append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f09-v2-review.html?capture=1&lite=1&city=0'
  p.goto(url,timeout=150000);p.wait_for_function('!!window.f05Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  views=[('aft','aft',41,0),('aft-translated','aft',43,1.15),('cargo','cargo',31.7,0),('far','far',41,0)]
  for v2 in [False,True]:
   p.evaluate('x=>f05Review.selectV2(x)',v2)
   for label,which,t,shift in views:
    info=p.evaluate('([which,t,shift])=>f05Review.wakeView(which,t,shift)',[which,t,shift]);assert abs(info['eyeHeight']-1.65)<1e-8
    name=f'{label}-v{2 if v2 else 1}';result['views'][name]=info;p.screenshot(path=str(a.out/f'{name}.png'),timeout=180000);print(name,flush=True)
  result['domain']=p.evaluate('f05Review.f09Audit()')
  assert not result['errors'] and not result['failedRequests'] and not result['externalRequests'],result
  p.close();b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
