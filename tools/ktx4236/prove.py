"""One local Chromium page sequentially loads native JPEG, UASTC, ETC1S.
No full root city, no external traffic, same actual native camera geometry."""
import argparse,functools,http.server,json,threading,urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--serve-root',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);ap.add_argument('--page',required=True);ap.add_argument('--decoder-root',required=True);ap.add_argument('--jpeg',required=True);ap.add_argument('--uastc',required=True);ap.add_argument('--etc1s',required=True);ap.add_argument('--chromium',default='/tmp/chromium');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(a.serve_root.resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}';err=[];fail=[];ext=[];warn=[];report={'variants':{}}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':820,'height':560},device_scale_factor=1)
  p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else warn.append(e.text) if e.type=='warning' else None);p.on('requestfailed',lambda r:fail.append(r.url));p.on('request',lambda r:ext.append(r.url) if not r.url.startswith(url+'/') and not r.url.startswith(('data:','blob:')) else None)
  try:
   p.goto(url+a.page+'?decoderRoot='+urllib.parse.quote(a.decoder_root,safe='/'),timeout=90000);p.wait_for_function('ktxReady===true',timeout=120000)
   report.update(p.evaluate('({revision:ktxProof.revision,decoderSingleton:ktxProof.decoderSingleton,glRenderer:ktxProof.glRenderer,extensions:ktxProof.extensions,decoderRoot:ktxProof.decoderRoot})'))
   for kind,f in [('jpeg',a.jpeg),('uastc',a.uastc),('etc1s',a.etc1s)]:
    result=p.evaluate('([kind,url])=>ktxProof.loadVariant(kind,url)',[kind,f]);print(kind,result['texture'],flush=True)
    views=[]
    for view in ['day','night','grazing','crop']:
     q=p.evaluate('view=>view==="crop"?ktxProof.crop():ktxProof.draw(view)',view);p.locator('canvas').screenshot(path=str(a.out/f'{kind}-{view}.png'),timeout=90000);views.append(q)
    result['views']=views;report['variants'][kind]=result
   p.evaluate('ktxProof.finish()');report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'report.json').write_text(json.dumps(report,indent=2));assert not err and not fail and not ext,(err,fail,ext)
  except Exception:
   report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'failed-report.json').write_text(json.dumps(report,indent=2));raise
  finally:b.close()
finally:server.shutdown()
