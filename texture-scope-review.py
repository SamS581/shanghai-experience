from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={'scope':'Exact V10 heritage + V6 ground, F03C southern with native F03B connector, fixed PBR lighting. Not full V32.'};errors=[];failed=[];external=[]
def save():(a.out/'report.json').write_text(json.dumps({**out,'errors':errors,'failedRequests':failed,'externalRequests':external},indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2','--js-flags=--expose-gc']);p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:(errors.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(errors.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/texture-scope-review.html');p.wait_for_function('!!window.textureScope',timeout=150000);out['verified']=p.evaluate('textureScope.verified');print('VERIFY',out['verified'],flush=True)
  for tag,en in [('baseline',False),('shared',True)]:
   out[tag]={'build':p.evaluate('(on)=>textureScope.build(on)',en),'views':{}};print(tag,'BUILD',out[tag]['build'],flush=True);save()
   for station in ['heritage','southwest','northeast']:
    r=p.evaluate('(station)=>textureScope.draw(station)',station);out[tag]['views'][station]=r;(a.out/(tag+'-'+station+'.png')).write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));print(tag,station,r,flush=True);save()
   out[tag]['dispose']=p.evaluate('textureScope.dispose()');print(tag,'DISPOSE',out[tag]['dispose'],flush=True);save()
  cmp={}
  for k in ['heritage','southwest','northeast']:
   x=np.array(Image.open(a.out/('baseline-'+k+'.png')).convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/('shared-'+k+'.png')).convert('RGB')).astype(np.int16);d=np.abs(x-y);cmp[k]={'equal':bool(np.array_equal(x,y)),'maxRGB':int(d.max()),'maeRGB':float(d.mean()),'changedPixels':int((d.max(2)>0).sum())}
  out['comparison']=cmp;save();print('COMPARE',cmp,flush=True)
  assert all(v['equal'] for v in cmp.values()) and not errors and not failed and not external
  assert out['shared']['views']['northeast']['inventory']['rendererAllocations']<out['baseline']['views']['northeast']['inventory']['rendererAllocations']
  assert out['shared']['dispose']['rendererAllocations']==out['baseline']['dispose']['rendererAllocations'] and all(out[tag]['dispose']['liveStatic']==0 and out[tag]['dispose']['geometries']==0 and out[tag]['dispose']['disposedReflectorTargets']==1 for tag in ['baseline','shared']);b.close()
finally:srv.shutdown();save()
