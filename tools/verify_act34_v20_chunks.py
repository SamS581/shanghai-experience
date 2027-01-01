"""Actual matched V20 culling review with precise same scene/camera/lighting.
One page, reversible static chunks, full renderer, direct framebuffer.
Local irradiance probe disabled only to isolate the static geometry change.
"""
from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--plan',choices=['grid','longitudinal'],default='grid');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={'plan':a.plan,'scope':'V20 full scene with V19 options, no local probe, V7 dark-media OFF; static chunks exact reversible.'}
err=[];failed=[];external=[]
flags='connector=f03b&terminals=f02&frontage=v10&blueglass=1&stalecontext=1&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&people=1&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&ferrypassengers=f07&bootonly=1&probe=0&chunks=review'+('&chunkplan=longitudinal' if a.plan=='longitudinal' else '')
def save():
 (a.out/'report.json').write_text(json.dumps({**out,'errors':err,'failedRequests':failed,'externalRequests':external},indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:(err.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(err.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v20.html?'+flags);p.wait_for_function('!!window.act34Review',timeout=200000);p.wait_for_load_state('networkidle');out['boot']=p.evaluate('window.act34BootTrace');out['chunks']=p.evaluate('act34Review.auditChunks()');print('BOOT',out['boot'],'CHUNKS',out['chunks'],flush=True);assert out['chunks']['exact'] and out['chunks']['sourceMeshes']>0;save()
  def audit():
   x=p.evaluate('({connector:act34Review.auditConnectorNative(),terminal:act34Review.auditTerminalIntegration(),context:act34Review.auditSouthernClearance(),people:act34Review.auditPeople(),ferryPassengers:act34Review.ferryPassengerAudit()})');assert x['connector']['failed']==x['terminal']['failed']==x['context']['failed']==0;return x
  out['nativeBaseline']=audit();p.evaluate('act34Review.setChunks(true)');out['nativeChunks']=audit();assert out['nativeBaseline']==out['nativeChunks'];print('Native audit exact',flush=True);save()
  out['views']={}
  def capture(tag,enabled,camera):
   p.evaluate('(on)=>act34Review.setChunks(on)',enabled);t=time.monotonic()
   if camera=='west':res=p.evaluate("act34Review.select('centralWest','dusk',.35)")
   else:res=p.evaluate("pudongReview.drawPose(223.10560520069103,591.495366263105,1.4699999928474408,227.64797516916678,3,'dusk',51,2.2)")
   (a.out/f'{tag}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));out['views'][tag]={'render':res,'softwareWallSeconds':time.monotonic()-t,'chunks':enabled};print(tag,res['triangles'],res['calls'],flush=True);save()
  capture('west-original',False,'west');capture('west-chunks',True,'west');capture('reverse-chunks',True,'reverse');capture('reverse-original',False,'reverse')
  out['comparison']={}
  for k in ('west','reverse'):
   x=np.array(Image.open(a.out/f'{k}-original.png').convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/f'{k}-chunks.png').convert('RGB')).astype(np.int16);d=np.abs(x-y);o=out['views'][f'{k}-original']['render'];c=out['views'][f'{k}-chunks']['render'];out['comparison'][k]={'equal':bool(np.array_equal(x,y)),'maxRGB':int(d.max()),'maeRGB':float(d.mean()),'changedPixels':int((d.max(2)>0).sum()),'trianglesOriginal':o['triangles'],'trianglesChunks':c['triangles'],'callsOriginal':o['calls'],'callsChunks':c['calls']};print(k,out['comparison'][k],flush=True)
  save();assert not err and not failed and not external;b.close()
finally:
 srv.shutdown();save()
