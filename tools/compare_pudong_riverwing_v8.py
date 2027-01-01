"""One sequential browser A/B, same exact V3/V4 native prior and conditional
source cameras; real translated 1.65m users and full-scene river reflections."""
import argparse,threading,http.server,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--day-pose',type=Path,required=True);ap.add_argument('--night-pose',type=Path,required=True);ap.add_argument('--chrome',default='/tmp/chromium');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
day=json.loads(a.day_pose.read_text())['variants']['architecture'];night=json.loads(a.night_pose.read_text())['views']['multi-view2']['camera']
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
query='?meshopt&architecture&context&nightpanels&riverheroes&atmosphere&planting&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance&bluehour&cfic=1&contextarchitecture=1&riverchop&riverhero2&banklife=1&blueglass=1&stalecontext=1&waterfrontquality=1&waterfrontvent=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant,qs in [('v6','&waterfrontmall=1&waterfrontpodium=1'),('v7','&waterfrontmall=1&waterfrontpodium=1&waterfrontdarkmedia=1'),('v8','&waterfrontmall=1&waterfrontpodium=1&waterfrontdarkmedia=1&riverwing=1')]:
   errors=[];failed=[];external=[];views={};scope=None
   p=b.new_page(viewport={'width':800,'height':500});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-preview.html{query}{qs}');p.wait_for_function('!!window.pudongReview',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   scope=p.evaluate('({mall:pudongReview.mallMetrics,podium:pudongReview.adjacentMetrics,hotel:pudongReview.riverWingMetrics})');print(variant,'scope',scope,flush=True)
   for name,args in [
      ('mall-west-dusk',[330,-65,1.65,118,5,'dusk',42,4.2]),
      ('mall-south-night',[400,90,1.65,95,6,'night',42,4.2])
   ]:
    views[name]=p.evaluate('(c)=>pudongReview.drawPose(...c)',args);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   for name,pose,mode in ([('conditional-20260417-day',day,'day'),('conditional-20260417-night2',night,'night')] if variant!='v6' else []):
    p.set_viewport_size({'width':pose['width'],'height':pose['height']});p.evaluate('c=>{let R=pudongReview;R.renderer.setSize(c[0],c[1]);R.composer?.setSize(c[0],c[1]);R.camera.aspect=c[0]/c[1];R.camera.updateProjectionMatrix()}',[pose['width'],pose['height']])
    views[name]=p.evaluate('(q)=>pudongReview.drawPhysicalCamera(q[0],q[1])',[pose,mode]);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000);print(variant,name,flush=True)
   p.close();result[variant]={'views':views,'scope':scope,'errors':errors,'failed':failed,'external':external};assert not errors and not failed and not external,(errors,failed,external)
  b.close()
  changes={}
  for first,second in [('v6','v7'),('v7','v8')]:
   changes[first+'-to-'+second]={}
   for n in result[first]['views']:
    base=np.array(Image.open(a.out/f'{first}-{n}.png').convert('RGB')).astype('int16');new=np.array(Image.open(a.out/f'{second}-{n}.png').convert('RGB')).astype('int16');d=np.abs(new-base);changes[first+'-to-'+second][n]={'changedPixelRatio8':float((d.max(-1)>8).mean()),'MAE':float(d.mean()/255)}
  result['changes']=changes;print(changes,flush=True)
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
