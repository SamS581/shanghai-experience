"""Actual paired camera water region study, source2 train, source3 and source4 reserve.
Observe the real reflection, not recreating actual source photo."
"""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--poses',type=Path,required=True);ap.add_argument('--sources',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
poses=json.loads(a.poses.read_text())['views']
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&contextarchitecture=1&riverchop&riverhero2&banklife=1&blueglass=1&stalecontext=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('baseline',''),('v4','&waterv4=1'),('v4-strong','&waterv4=strong')]:
   errors=[];failed=[];external=[];views={}
   p=b.new_page(viewport={'width':960,'height':600});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-water-v4.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   for name,args in [
      ('eye-night',[12.550708,-132.59435,1.65,95,9,'night',42,4.2]),
      ('eye-night-shift',[14.216,7,1.65,83,9,'night',42,4.2]),
      ('eye-dusk',[12.550708,-132.59435,1.65,95,9,'dusk',42,4.2])
   ]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   for n in [2,3,4]:
    pose=poses[f'multi-view{n}']['camera'];p.set_viewport_size({'width':pose['width'],'height':pose['height']});p.evaluate('c=>{let R=pudongReview;R.renderer.setSize(c[0],c[1]);R.composer?.setSize(c[0],c[1]);R.camera.aspect=c[0]/c[1];R.camera.updateProjectionMatrix()}',[pose['width'],pose['height']])
    name=f'conditional-night{n}';views[name]=p.evaluate('(q)=>pudongReview.drawPhysicalCamera(q,"night")',pose);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   result[variant]={'views':views,'water':p.evaluate('pudongReview.waterV4?.audit()||null'),'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external);p.close()
  b.close()
  # Conditional poses are imperfect. Bottom 8–12% selected to be water in all
  # actual references and renders, no screen-pixel matching or exact radiometry.
  # The source photos are used for statistics only.
  result['metrics']={}
  for n in [2,3,4]:
   pose=poses[f'multi-view{n}']['camera'];w,h=pose['width'],pose['height']
   # #2 training ROI exact earlier 650:720, x80:1120. #3/4 fixed lower band.
   box=(80,650,1120,720) if n==2 else (80,int(h*.88),w-80,int(h*.97))
   def measure(im):
    x0,y0,x1,y1=box;z=np.asarray(im.convert('RGB'))[y0:y1,x0:x1];L=(z*np.array([.2126,.7152,.0722])).sum(-1)
    return {'rgbMedian':np.median(z,axis=(0,1)).tolist(),'lumaQuantiles':np.percentile(L,[10,25,50,75,90,95]).tolist(),'lumaStd':float(np.std(L)),'verticalDiff':float(np.abs(np.diff(L,axis=0)).mean()),'horizontalDiff':float(np.abs(np.diff(L,axis=1)).mean())}
   src=next(a.sources.glob(f'*({n}).jpg'))
   m={'box':box,'reference':measure(Image.open(src).resize((w,h)))}
   for v in ['baseline','v4','v4-strong']:m[v]=measure(Image.open(a.out/f'{v}-conditional-night{n}.png'))
   result['metrics'][str(n)]=m
  print(result['metrics'],flush=True)
  result['duskExact']={v:bool(np.array_equal(np.asarray(Image.open(a.out/'baseline-eye-dusk.png')),np.asarray(Image.open(a.out/f'{v}-eye-dusk.png')))) for v in ['v4','v4-strong']}
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
