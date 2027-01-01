"""Fixed-eye temporal proof: water changes with elapsed seconds, skyline unchanged."""
import json,argparse,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default='/tmp/chromium');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1000,'height':600});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
 p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-preview.html?meshopt&context&nightpanels&riverheroes&atmosphere&planting&architecture&ifcpanels&projectedcharts&multicharts&skyfit&waterstudy&daybalance');p.wait_for_function('!!window.pudongReview',timeout=120000)
 for i,t in enumerate([0.,.9,1.8]):
  p.evaluate('(t)=>pudongReview.draw("native","night",null,t)',t);p.screenshot(path=str(a.out/f'time{i}.png'),timeout=180000)
 b.close()
srv.shutdown();images=[np.array(Image.open(a.out/f'time{i}.png').convert('RGB')).astype('int16') for i in range(3)];metrics=[]
for im in images[1:]:
 d=np.abs(im-images[0]);metrics.append({'skyline_top_330px_MAE':float(np.mean(d[:330])),'water_bottom_150px_MAE':float(np.mean(d[440:590])),'water_pixels_changed_over_4':float(np.mean(d[440:590].max(-1)>4))})
(a.out/'report.json').write_text(json.dumps({'errors':errors,'metrics':metrics,'times_seconds':[0,.9,1.8]},indent=2));print(metrics);assert not errors;assert all(m['skyline_top_330px_MAE']<.1 and m['water_bottom_150px_MAE']>1. for m in metrics)
