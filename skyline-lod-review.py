from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--lod',choices=['2048','3072'],default='2048');ap.add_argument('--original',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={'scope':'Exact V31 east preview geometry and selected root east flags, scoped translated source-space cameras; no full V36 west/ferry route claim. Proxy then exact full atlas upgrade without second geometry.'};errors=[];failed=[];external=[]
def save():(a.out/'report.json').write_text(json.dumps({**out,'errors':errors,'failedRequests':failed,'externalRequests':external},indent=2))
flags='architecture=1&atmosphere=1&context=1&waterstudy=1&riverchop=1&waterv4=1&bluehour=1&nightpanels=1&ifcpanels=1&projectedcharts=1&multicharts=1&skyfit=1&waterfront=v3&planting=1&banklife=1&contextarchitecture=1&cfic=1&stalecontext=1&blueglass=1&puresky=overcast&venttower=v4&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&infiniteSky=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  def page(variant):
   p=b.new_page(viewport={'width':960,'height':600});p.on('pageerror',lambda x:(errors.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(errors.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/skyline-lod-review.html?lod={variant}&'+flags);p.wait_for_function('!!window.skylineLODReview',timeout=200000);out[variant]={'initial':p.evaluate('skylineLODReview.initial'),'views':{}};print('BOOT',variant,out[variant]['initial'],flush=True);save();return p
  def capture(p,variant,tag,station,mode):
   r=p.evaluate('([s,m])=>skylineLODReview.capture(s,m)',[station,mode]);(a.out/(tag+'.png')).write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));out[variant]['views'][tag]=r;print(tag,r,flush=True);save()
  stations=[('bund','dusk'),('midriver','day')]
  p=page(a.lod)
  for s,m in stations:capture(p,a.lod,'proxy-'+s+'-'+m,s,m)
  out['upgrade']=p.evaluate('skylineLODReview.full()');print('UPGRADE',out['upgrade'],flush=True);save()
  for s,m in stations:capture(p,a.lod,'upgraded-'+s+'-'+m,s,m)
  out['retire']=p.evaluate('skylineLODReview.retire()');print('RETIRE',out['retire'],flush=True);save();p.close()
  if a.original:
   p=page('original')
   for s,m in stations:capture(p,'original','original-'+s+'-'+m,s,m)
   p.close()
  for s,m in stations:
   for before,after in [('proxy','upgraded'),*([('original','upgraded')] if a.original else [])]:
    x=np.array(Image.open(a.out/(before+'-'+s+'-'+m+'.png')).convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/(after+'-'+s+'-'+m+'.png')).convert('RGB')).astype(np.int16);d=np.abs(x-y);out.setdefault('comparison',{})[before+'-'+after+'-'+s+'-'+m]={'equal':bool(np.array_equal(x,y)),'maxRGB':int(d.max()),'maeRGB':float(d.mean()),'changedPixels':int((d.max(2)>0).sum()),'changedOver8':int((d.max(2)>8).sum())}
  print('COMPARE',out.get('comparison'),flush=True);save();b.close()
finally:srv.shutdown();save()
