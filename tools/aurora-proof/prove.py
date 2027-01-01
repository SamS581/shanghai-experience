"""One sequential exact native Aurora page. Run only with root renderer slot."""
import argparse,functools,http.server,json,threading,urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
for n in ['serve-root','out']:ap.add_argument('--'+n,required=True,type=Path)
for n in ['page','asset','sign','panel']:ap.add_argument('--'+n,required=True)
ap.add_argument('--chromium',default='/tmp/chromium');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(a.serve_root.resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}';err=[];fail=[];ext=[];warn=[];report={'views':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':800,'height':720},device_scale_factor=1)
  p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else warn.append(e.text) if e.type=='warning' else None);p.on('requestfailed',lambda r:fail.append(r.url));p.on('request',lambda r:ext.append(r.url) if not r.url.startswith(url+'/') and not r.url.startswith(('data:','blob:')) else None)
  try:
   p.goto(url+a.page+'?'+urllib.parse.urlencode({'asset':a.asset,'sign':a.sign,'panel':a.panel}),timeout=90000);p.wait_for_function('auroraProofReady===true',timeout=120000)
   report.update(p.evaluate('({revision:auroraProof.revision,metrics:auroraProof.metrics,scope:auroraProof.scope})'))
   for m,view in [('day','reveal'),('day','translated'),('night','midriver')]:
    for v in ['baseline','candidate']:
     q=p.evaluate('([v,m,x])=>auroraProof.draw(v,m,x)',[v,m,view]);p.locator('canvas').screenshot(path=str(a.out/f'{v}-{m}-{view}.png'),timeout=90000);report['views'].append(q);print(q,flush=True)
   p.evaluate('auroraProof.finish()');report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'report.json').write_text(json.dumps(report,indent=2));assert not err and not fail and not ext,(err,fail,ext)
  except Exception:
   report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'failed-report.json').write_text(json.dumps(report,indent=2));raise
  finally:b.close()
finally:server.shutdown()
