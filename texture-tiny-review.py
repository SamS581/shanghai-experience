from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={};errors=[];failed=[];external=[]
def save():(a.out/'report.json').write_text(json.dumps({**out,'errors':errors,'failedRequests':failed,'externalRequests':external},indent=2))
def image_equal(a,b):return bool(np.array_equal(np.array(Image.open(a)),np.array(Image.open(b))))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':640,'height':400});p.on('pageerror',lambda x:(errors.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(errors.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/texture-tiny-review.html');p.wait_for_function('!!window.textureTiny',timeout=90000);out['verified']=p.evaluate('textureTiny.verified')
  for tag,en in [('baseline',False),('shared',True)]:
   r=p.evaluate('(on)=>textureTiny.run(on)',en)
   for k in ['orig','survivorBefore','survivorAfter','freshFrame']:
    (a.out/(tag+'-'+k+'.png')).write_bytes(base64.b64decode(r[k].pop('data').split(',')[1]))
   out[tag]=r;print(tag,r,flush=True);save()
  cmp={}
  for k in ['orig','survivorBefore','survivorAfter','freshFrame']:cmp[k]=image_equal(a.out/('baseline-'+k+'.png'),a.out/('shared-'+k+'.png'))
  cmp['sharedSurvivorUnchanged']=image_equal(a.out/'shared-survivorBefore.png',a.out/'shared-survivorAfter.png');cmp['sharedReloadUnchanged']=image_equal(a.out/'shared-orig.png',a.out/'shared-freshFrame.png')
  out['comparison']=cmp;save();print('COMPARE',cmp,flush=True)
  assert all(cmp.values()) and out['baseline']['orig']['textures']-out['baseline']['before']==3 and out['shared']['orig']['textures']-out['shared']['before']==2
  assert out['shared']['gpuReuse'] and out['shared']['distinctSampler'] and out['shared']['independent'] and out['shared']['freshShares'] and out['shared']['after']==out['shared']['before']
  assert not errors and not failed and not external;b.close()
finally:srv.shutdown();save()
