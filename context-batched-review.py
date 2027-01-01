from pathlib import Path
import argparse,threading,http.server,json,base64,time,os
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
out={'scope':'Exact F03C + west context and native connector, original local materials, fixed scoped PBR/shadow lights; not full integrated V29 runtime. Chromium SwiftShader.'};errors=[];failed=[];external=[]
def save():(a.out/'report.json').write_text(json.dumps({**out,'errors':errors,'failedRequests':failed,'externalRequests':external},indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:(errors.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(errors.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/context-batched-review.html');p.wait_for_function('!!window.batchedReview',timeout=150000);out['extension']=p.evaluate('batchedReview.extension');out['audit']=p.evaluate('batchedReview.audit()');print('BOOT',out['extension'],out['audit']['sourceMeshes'],flush=True);save();assert out['extension']
  out['views']={}
  for name,s,bearing,mirror in [('southwest',430,270,False),('northeast',540,20,False),('reverseMirror',540,270,True)]:
   for enabled in (False,True):
    tag=name+('-batched' if enabled else '-original');r=p.evaluate('([s,b,en,m])=>batchedReview.draw(s,b,en,m)',[s,bearing,enabled,mirror]);(a.out/(tag+'.png')).write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));out['views'][tag]=r;print(tag,r,flush=True);save()
   x=np.array(Image.open(a.out/(name+'-original.png')).convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/(name+'-batched.png')).convert('RGB')).astype(np.int16);d=np.abs(x-y);out.setdefault('comparison',{})[name]={'equal':bool(np.array_equal(x,y)),'maxRGB':int(d.max()),'maeRGB':float(d.mean()),'changedPixels':int((d.max(2)>0).sum())};print(name,out['comparison'][name],flush=True);save()
  b.close()
finally:
 srv.shutdown();save()
