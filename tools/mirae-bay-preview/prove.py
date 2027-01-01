import argparse,http.server,threading,functools,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',required=True,type=Path);ap.add_argument('--asset',default='/source/private-assets/mirae-edge36-two-tier-meshopt.glb');ap.add_argument('--serve-root',required=True,type=Path);ap.add_argument('--page',default='/source/tools/mirae-bay-preview/index.html');ap.add_argument('--chromium',default='/tmp/chromium');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(a.serve_root.resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}'
err=[];fail=[];ext=[];warn=[];report={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':920,'height':660},device_scale_factor=1)
  p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else warn.append(e.text) if e.type=='warning' else None);p.on('requestfailed',lambda r:fail.append(r.url));p.on('request',lambda r:ext.append(r.url) if not r.url.startswith(url+'/') and not r.url.startswith(('data:','blob:')) else None)
  try:
   p.goto(url+a.page+'?asset='+a.asset,timeout=90000);p.wait_for_function('window.miraeBayReady===true',timeout=120000)
   report=p.evaluate('({pilot:miraeBay.pilot,worldMatrix:miraeBay.worldMatrix,syntheticEnvironment:miraeBay.syntheticEnvironment,revision:miraeBay.revision})')
   cases=[]
   for view in ['front','grazing','detail']:
    for variant in ['prior','blender']:
     result=p.evaluate('([a,b])=>miraeBay.draw(a,b)',[variant,view]);p.locator('canvas').screenshot(path=str(a.out/f'{variant}-{view}.png'),timeout=45000);cases.append(result)
   result=p.evaluate("()=>miraeBay.draw('blender','detail',false)");p.locator('canvas').screenshot(path=str(a.out/'blender-detail-ao-off.png'),timeout=45000);cases.append(result)
   report['cases']=cases;assert len(cases)==7
   report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn}
   (a.out/'report.json').write_text(json.dumps(report,indent=2));assert not err and not fail and not ext,(err,fail,ext)
  except Exception:
   report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'failure.json').write_text(json.dumps(report,indent=2));raise
  finally:b.close()
finally:server.shutdown()
