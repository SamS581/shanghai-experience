"""One east-only local browser; actual source-conditioned camera and native deck."""
from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--quick',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
result={'baseline':'pudong-preview-v24 east-only architecture/atmosphere/directional-water/riverchop/waterV4/bluehour source-light flags','views':{},'errors':[],'failedRequests':[],'externalRequests':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640 if a.quick else 760,'height':400 if a.quick else 474})
  def err(e):result['errors'].append(str(e));print('BROWSER ERROR',str(e),flush=True)
  p.on('pageerror',err);p.on('console',lambda e:err(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:result['failedRequests'].append(r.url));p.on('request',lambda r:result['externalRequests'].append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f10-v2-review.html?architecture=1&atmosphere=1&context=1&waterstudy=1&riverchop=1&waterv4=strong&bluehour=1&nightpanels=1&ifcpanels=1&projectedcharts=1&multicharts=1&skyfit=1'
  p.goto(url,timeout=150000);p.wait_for_function('!!window.f10Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  views=[('source2','sourceView',[]),('deck-dusk','deckView',[41,-4.42,1.8,40,-7,'dusk']),('deck-translated','deckView',[43,-4.42,2.95,40,-18,'dusk'])]
  for candidate in [True,False]:
   p.evaluate('x=>f10Review.selectV2(x?"v2":"old")',candidate)
   for label,method,args in views:
    info=p.evaluate('([method,args])=>f10Review[method](...args)',[method,args])
    if method=='deckView':assert abs(info['eyeHeight']-1.65)<1e-8
    name=f'{label}-'+('v2' if candidate else 'prior');result['views'][name]=info;p.screenshot(path=str(a.out/f'{name}.png'),timeout=180000);print(name,flush=True)
  result['domain']=p.evaluate('f10Review.domainAudit()')
  assert not result['errors'] and not result['failedRequests'] and not result['externalRequests'],result
  p.close();b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
