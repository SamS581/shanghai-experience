"""Actual WebGL crown/shore comparison under the geotag-constrained camera.
Use same candidate-fitted camera for both. Conditional, not surveyed pixel match.
"""
import json,argparse,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--audit',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default='/tmp/chromium');ap.add_argument('--coverage',action='store_true');ap.add_argument('--balance',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
cfg=json.loads(a.audit.read_text())['variants']['architecture'];srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for name in (['architecture'] if a.coverage or a.balance else ['prior','architecture']):
  p=b.new_page(viewport={'width':1200,'height':800});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);query='meshopt&context&nightpanels&riverheroes&atmosphere&planting'+('&architecture' if name=='architecture' else '')+('&daybalance&waterstudy' if a.balance else '')
  p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-preview.html?{query}');p.wait_for_function('!!window.pudongReview',timeout=120000);print(name,p.evaluate('(c)=>pudongReview.photoCoverage(c,true)' if a.coverage else '(c)=>pudongReview.drawPhysicalCamera(c,"day")',cfg),flush=True);p.screenshot(path=str(a.out/(f'{name}-day-'+('coverage.png' if a.coverage else 'render.png'))),timeout=180000);p.close()
 b.close()
srv.shutdown();(a.out/'report.json').write_text(json.dumps({'errors':errors}));assert not errors,errors
