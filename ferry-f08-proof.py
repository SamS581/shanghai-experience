"""One sequential local WebGL page. All views use native F04 upper-deck floor."""
from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--full-city',action='store_true');ap.add_argument('--flat',action='store_true');ap.add_argument('--quick',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
result={'city':a.full_city,'flat':a.flat,'views':{},'errors':[],'failedRequests':[],'externalRequests':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':520 if a.quick else 700,'height':338 if a.quick else 455});p.on('pageerror',lambda e:result['errors'].append(str(e)));p.on('console',lambda e:result['errors'].append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:result['failedRequests'].append(r.url));p.on('request',lambda r:result['externalRequests'].append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f08-review.html?capture=1&lite=1'+('' if a.full_city else '&city=0')+('&flat=1' if a.flat else '')
  p.goto(url,timeout=150000);p.wait_for_function('!!window.f05Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  views=[('open-near','dry500-north',31.7,0),('covered-pass','dry1000-south',15.8,-1.2)]
  for label,actor,t,shift in views:
   for candidate in [True,False] if (not a.quick or label=='open-near') else [True]:
    p.evaluate('x=>f05Review.trafficVisible(x)',candidate)
    info=p.evaluate('([actor,t,shift])=>f05Review.trafficView(actor,t,shift)',[actor,t,shift]);assert abs(info['eyeHeight']-1.65)<1e-8
    suffix='traffic' if candidate else 'blank';name=f'{label}-{suffix}';result['views'][name]=info;p.screenshot(path=str(a.out/f'{name}.png'),timeout=180000);print(name,flush=True)
  p.evaluate('f05Review.trafficVisible(true)');v=result['views']['open-near-traffic'];motion=p.evaluate('([actor,t,shift,head])=>f05Review.trafficView(actor,t,shift,head)', ['dry500-north',33.7,.85,v['head']]);assert abs(motion['eyeHeight']-1.65)<1e-8
  assert abs(motion['actor']['speed']-v['actor']['speed'])<1e-8
  result['views']['open-translated-2s']=motion;p.screenshot(path=str(a.out/'open-translated-2s.png'),timeout=180000);print('open-translated-2s',flush=True)
  assert not result['errors'] and not result['failedRequests'] and not result['externalRequests'],result
  p.close();b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
