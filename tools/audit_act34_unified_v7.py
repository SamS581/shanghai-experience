"""Actual integrated source-pinned diagnostic audit; not a real street navigation certification."""
from pathlib import Path
import argparse,threading,http.server,json,os
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));ap.add_argument('--variants',nargs='+',default=['baseline','source-light']);ap.add_argument('--views',action='store_true');ap.add_argument('--size',type=int,nargs=2,default=[1000,650]);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start()
results={};cases=[('streetApproach','dusk',.35),('crossing','dusk',.35),('reveal','dusk',.35),('heritage','dusk',.35),('centralWest','dusk',.35),('centralWestShift','dusk',.35),('centralEast','dusk',.35),('ferryEast','night',.35)]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant in a.variants:
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{server.server_port}/') and not r.url.startswith(('data:','blob:')) else None);p.goto(f'http://127.0.0.1:{server.server_port}/act34-unified-v7.html?west=v6&east={variant}')
   try:
    p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
    audit=p.evaluate('act34Review.auditJoinedRoute()');print('NATIVE AUDIT',variant,json.dumps(audit),flush=True)
    results[variant]={'audit':audit,'views':{},'errors':errors,'failedRequests':failed,'externalRequests':external}
    (a.out/f'{variant}-audit.json').write_text(json.dumps(results[variant],indent=2))
    if a.views:
     for n,m,t in cases:
      k=f'{n}-{m}-{int(t*100)}';stat=p.evaluate('([n,m,t])=>act34Review.select(n,m,t)',[n,m,t]);p.screenshot(path=str(a.out/(variant+'-'+k+'.png')),timeout=180000)
      assert abs(stat['eyeHeight']-1.65)<1e-8,stat
      results[variant]['views'][k]=stat;print(variant,k,stat,flush=True)
      (a.out/f'{variant}-audit.json').write_text(json.dumps(results[variant],indent=2))
    assert not errors and not failed and not external,(errors,failed,external)
   except:
    print('FAIL',variant,errors,failed,flush=True);raise
   finally:p.close()
  b.close()
finally:
 server.shutdown();(a.out/'report.json').write_text(json.dumps(results,indent=2))
