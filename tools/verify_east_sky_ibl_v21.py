"""One actual east-only city/water browser, same camera/material exposure A/B.
Reference viewpoint is uncalibrated elevated, so do not equate any image
metric here with photorealism. Compare actual appearance and geometry counts.
"""
from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--narrow',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={'profile':'narrow' if a.narrow else 'all','scope':'actual east-only root-material scene; same source GLB and V3/4/5/6 geometry, V7 darkMedia=true, puresky analog; no west scenery/ferry extras. Dusk only, manual reference evaluation.'};err=[];failed=[];external=[]
def save(): (a.out/'report.json').write_text(json.dumps({**out,'errors':err,'failedRequests':failed,'externalRequests':external},indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda x:(err.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(err.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  flags='blueglass=1&stalecontext=1&waterfront=v3&venttower=v4&mall=v5&adjacent=v6&darkmedia=v7&puresky=overcast&waterv4=1&eastibl=review'+('&eastiblprofile=narrow' if a.narrow else '');p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-ibl-v{22 if a.narrow else 21}-review.html?'+flags);p.wait_for_function('!!window.pudongReview',timeout=200000);p.wait_for_load_state('networkidle');out['boot']=p.evaluate('pudongReview.eastSkyIBLAudit()');print('BOOT',out['boot'],flush=True);assert out['boot']['materialCount']>0;save()
  out['views']={}
  # World EN coordinates grounded in real mapped path, 1.65m above nominal
  # promenade model. Identical actual same perspective for each A/B.
  stations={'reveal':[12.550708083330177,-132.5943499999389,1.65,95,6],'central':[14.216666666666669,7,1.65,95,5]}
  for name,pose in stations.items():
   for enabled in (False,True):
    tag=f'{name}-'+('ibl' if enabled else 'base');p.evaluate('(on)=>pudongReview.setEastSkyIBL(on)',enabled);t=time.monotonic();res=p.evaluate('(a)=>pudongReview.drawPose(...a,\'dusk\',51,4.2)',pose);(a.out/f'{tag}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));out['views'][tag]={'render':res,'ibl':p.evaluate('pudongReview.eastSkyIBLAudit()'),'seconds':time.monotonic()-t};print(tag,res['triangles'],res['calls'],flush=True);save()
  out['comparison']={}
  for name in stations:
   x=np.array(Image.open(a.out/f'{name}-base.png').convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/f'{name}-ibl.png').convert('RGB')).astype(np.int16);d=np.abs(x-y);u=out['views'][f'{name}-base']['render'];v=out['views'][f'{name}-ibl']['render'];assert u['triangles']==v['triangles'];out['comparison'][name]={'changedPixels':int((d.max(2)>0).sum()),'pixelsOver8':int((d.max(2)>8).sum()),'maeRGB':float(d.mean()),'maxRGB':int(d.max()),'sameTriangles':u['triangles']==v['triangles'],'sameCalls':u['calls']==v['calls']};print(name,out['comparison'][name],flush=True)
  assert not err and not failed and not external;save();b.close()
finally:
 srv.shutdown();save()
