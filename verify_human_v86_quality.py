#!/usr/bin/env python3
"""Actual same-light native-character isolated comparisons. Run only on granted visual slot."""
import argparse, contextlib, functools, hashlib, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageChops

def main():
 p=argparse.ArgumentParser()
 p.add_argument('--root',default='.')
 p.add_argument('--out',required=True)
 p.add_argument('--chrome',default=os.getenv('CHROME'))
 p.add_argument('--quick',action='store_true')
 p.add_argument('--lossless',action='store_true',help='compare native PNG vs exact-decoded WebP at same poses; require identical RGB pixels')
 a=p.parse_args()
 root=Path(a.root).resolve();out=Path(a.out).resolve();out.mkdir(parents=True,exist_ok=True)
 handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root))
 with contextlib.ExitStack() as stack:
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
  stack.callback(server.server_close)
  t=threading.Thread(target=server.serve_forever,daemon=True);t.start();stack.callback(server.shutdown)
  url=f'http://127.0.0.1:{server.server_port}'
  cases=[(3,0,'walk',.43),(3,35,'stand',.18),(8,0,'walk',.72),(25,0,'walk',.43)]
  if a.quick: cases=cases[:1]
  reports=[];errors=[];external=[];failed=[];parity=[]
  with sync_playwright() as pw:
   browser=pw.chromium.launch(executable_path=a.chrome,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
   page=browser.new_page(viewport={'width':960,'height':640},device_scale_factor=1)
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('request',lambda r:external.append(r.url) if not r.url.startswith((url,'blob:','data:')) else None)
   page.on('requestfailed',lambda r:failed.append({'url':r.url,'failure':r.failure}))
   page.goto(url+'/human-v86-quality-review.html',wait_until='load',timeout=120000)
   page.wait_for_function('Boolean(window.humanV86Review)',timeout=120000)
   for mood in ('day','dusk'):
    for id in ('a','b'):
     for distance,angle,pose,phase in cases:
      row=[]
      for source in (('candidate','lossless') if a.lossless else ('baseline','candidate')):
       params=dict(id=id,source=source,mood=mood,pose=pose,phase=phase,distance=distance,angle=angle)
       report=page.evaluate('(q)=>humanV86Review.render(q)',params)
       tag=f'{mood}-{id}-{distance}m-{angle}deg-{pose}-{source}.png';path=out/tag
       page.locator('canvas').screenshot(path=str(path),timeout=120000)
       report.update(file=tag,sha256=hashlib.sha256(path.read_bytes()).hexdigest());reports.append(report)
       row.append(Image.open(path).convert('RGB'))
      sheet=Image.new('RGB',(1920,678),'#171b20');sheet.paste(row[0],(0,38));sheet.paste(row[1],(960,38))
      pen=ImageDraw.Draw(sheet);pen.text((12,10),'V86 native PNG source' if a.lossless else 'Existing Rocketbox | original pinned native model',fill='white');pen.text((972,10),'V86 exact decoded WebP candidate' if a.lossless else 'V86 MakeHuman / native CC BY 100STYLE source motion',fill='white')
      if a.lossless:
       d=ImageChops.difference(*row);h=d.histogram();rgbmae=sum((i%256)*count for i,count in enumerate(h))/(row[0].width*row[0].height*3);parity.append(dict(mood=mood,id=id,distance=distance,angle=angle,pose=pose,phase=phase,frameRGBIdentical=d.getbbox() is None,rgbMAE=rgbmae,maxRGBDifference=max(max(channel) for channel in d.getextrema())))
      sheet.save(out/f'{mood}-{id}-{distance}m-{angle}deg-{pose}-comparison.jpg',quality=96,subsampling=0)
   browser.close()
  audit={'renderedViews':len(reports),'errors':errors,'failed':failed,'external':external,'reports':reports,'exactWebPFramebufferParity':parity,'renderer':'Chromium software SwiftShader; frame timing is not hardware performance','scope':'isolated same-camera/source/lighting/material comparison; not integrated city nor claim of photorealism'}
  (out/'native-human-browser-audit.json').write_text(json.dumps(audit,indent=2))
  assert not errors and not failed and not external and len(reports)==8*len(cases),audit
  if a.lossless:assert len(parity)==4*len(cases) and all(x['frameRGBIdentical'] for x in parity),'WebP browser parity failed; original stays canonical'
if __name__=='__main__':main()
