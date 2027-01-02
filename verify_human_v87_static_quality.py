#!/usr/bin/env python3
"""Actual same-camera standing source comparisons; run only on granted visual slot."""
import argparse, contextlib, functools, hashlib, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

def main():
 p=argparse.ArgumentParser();p.add_argument('--root',default='.');p.add_argument('--out',required=True);p.add_argument('--chrome',default=os.getenv('CHROME'));p.add_argument('--quick',action='store_true');p.add_argument('--yaw-a',type=float,default=0);p.add_argument('--yaw-b',type=float,default=0);a=p.parse_args()
 root=Path(a.root).resolve();out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
 handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))
 with contextlib.ExitStack() as stack:
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler);stack.callback(server.server_close)
  threading.Thread(target=server.serve_forever,daemon=True).start();stack.callback(server.shutdown);url=f'http://127.0.0.1:{server.server_port}'
  # Identical V86 camera/ground/lighting. Compare static native poses, not gesture metrics.
  cases=[(3,0),(3,90),(3,180),(8,0),(15,0)]
  if a.quick:cases=[(3,0),(8,0)]
  reports=[];errors=[];external=[];failed=[]
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=a.chrome,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
   page=browser.new_page(viewport={'width':960,'height':640},device_scale_factor=1)
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
   page.on('response',lambda r:failed.append({'url':r.url,'status':r.status}) if r.status>=400 else None)
   page.on('request',lambda r:external.append(r.url) if not r.url.startswith((url,'blob:','data:')) else None)
   page.on('requestfailed',lambda r:failed.append({'url':r.url,'failure':r.failure}))
   page.goto(url+'/human-v87-static-quality-review.html',wait_until='load',timeout=120000);page.wait_for_function('Boolean(window.humanV87StaticReview)',timeout=120000)
   for mood in ('day','dusk'):
    for id in ('a','b'):
     for distance,angle in cases:
      row=[]
      for source in ('baseline','scan'):
       params=dict(id=id,source=source,mood=mood,phase=.001,distance=distance,angle=angle,scanYaw=a.yaw_a if id=='a' else a.yaw_b)
       report=page.evaluate('(q)=>humanV87StaticReview.render(q)',params);tag=f'{mood}-{id}-{distance}m-{angle}deg-{source}.png';path=out/tag
       page.locator('canvas').screenshot(path=str(path),timeout=120000);report.update(file=tag,sha256=hashlib.sha256(path.read_bytes()).hexdigest());reports.append(report);row.append(Image.open(path).convert('RGB'))
      sheet=Image.new('RGB',(1920,678),'#171b20');sheet.paste(row[0],(0,38));sheet.paste(row[1],(960,38));pen=ImageDraw.Draw(sheet)
      pen.text((12,10),'Existing Rocketbox | original standing source motion',fill='white')
      pen.text((972,10),'Consented HSRD-100 | captured stationary pose, modified CC BY 4.0',fill='white')
      sheet.save(out/f'{mood}-{id}-{distance}m-{angle}deg-comparison.jpg',quality=96,subsampling=0)
   browser.close()
  audit={'renderedViews':len(reports),'errors':errors,'failed':failed,'external':external,'reports':reports,'renderer':'Chromium software SwiftShader; no hardware claim','scope':'isolated same-camera/lighting native static source quality; no pose alignment, identity or biometric analysis, no city integration'}
  (out/'v87-static-browser-audit.json').write_text(json.dumps(audit,indent=2));assert not errors and not failed and not external and len(reports)==8*len(cases),audit
if __name__=='__main__':main()
