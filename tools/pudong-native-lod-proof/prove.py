"""One sequential actual native WebGL page; run only after renderer slot grant."""
import argparse,functools,http.server,json,threading,urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
for n in ['serve-root','out']:ap.add_argument('--'+n,required=True,type=Path)
for n in ['page','asset','patch','panel']:ap.add_argument('--'+n,required=True)
ap.add_argument('--chromium',default='/tmp/chromium');ap.add_argument('--short',action='store_true',help='Only NanjingMid day and ferryNorth dusk (verified V44 native scope)');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(a.serve_root.resolve())))
threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}';err=[];fail=[];ext=[];warn=[];report={'views':[],'pairs':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
  p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else warn.append(e.text) if e.type=='warning' else None);p.on('requestfailed',lambda r:fail.append(r.url));p.on('request',lambda r:ext.append(r.url) if not r.url.startswith(url+'/') and not r.url.startswith(('data:','blob:')) else None)
  try:
   p.goto(url+a.page+'?'+urllib.parse.urlencode({'asset':a.asset,'patch':a.patch,'panel':a.panel}),timeout=90000);p.wait_for_function('window.nativeLodReady===true',timeout=120000)
   report.update(p.evaluate('({revision:nativeLodProof.revision,scope:nativeLodProof.scope})'))
   for m,view in ([('day','nanjingMid'),('dusk','ferryNorth')] if a.short else [('day','nanjingMid'),('night','revealMirror'),('dusk','ferryNorth'),('day','ferrySouth'),('day','dongchang')]):
    for v in ['baseline','cluster','lod']:
     q=p.evaluate('([v,m,x])=>nativeLodProof.draw(v,m,x)',[v,m,view]);p.locator('canvas').screenshot(path=str(a.out/f'{v}-{m}-{view}.png'),timeout=90000);report['views'].append(q);print(v,m,view,q['triangles'],q['calls'],flush=True)
    imgs={v:np.array(Image.open(a.out/f'{v}-{m}-{view}.png').convert('RGB')).astype(np.int16) for v in ['baseline','cluster','lod']}
    d=np.abs(imgs['baseline']-imgs['cluster']);l=np.abs(imgs['baseline']-imgs['lod']);pair={'mode':m,'view':view,'exactClusterPixelIdentical':bool(np.max(d)==0),'exactClusterMaxDifference':int(d.max()),'lodMeanRGBCodeError':float(l.mean()),'lodPixelsChangedGT8':int((l.max(2)>8).sum()),'lodPixelsChangedAny':int((l.max(2)>0).sum())};report['pairs'].append(pair);print(pair,flush=True)
   p.evaluate('nativeLodProof.finish()');report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'report.json').write_text(json.dumps(report,indent=2));assert not err and not fail and not ext,(err,fail,ext);assert all(x['exactClusterPixelIdentical'] for x in report['pairs'])
  except Exception:
   report['browser']={'errors':err,'failed':fail,'external':ext,'warnings':warn};(a.out/'failed-report.json').write_text(json.dumps(report,indent=2));raise
  finally:b.close()
finally:server.shutdown()
