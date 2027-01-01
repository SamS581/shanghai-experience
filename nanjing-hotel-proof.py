"""Actual paired HN1 west-only native WebGL views. Use one browser slot."""
import argparse,base64,json,http.server,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',default='private/proofs');ap.add_argument('--views',default='start,translated,peaceEntry,palaceEntry');ap.add_argument('--candidate-only',action='store_true');a=ap.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
report={}
def save(): (out/'report.json').write_text(json.dumps(report,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in ([True] if a.candidate_only else [False,True]):
   key='candidate' if candidate else 'baseline';res=report[key]={'errors':[],'failed':[],'external':[],'views':[]}
   p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda e:(res['errors'].append(str(e)),print('PAGE ERROR',e,flush=True)));p.on('console',lambda msg:res['errors'].append(msg.text) if msg.type=='error' else None);p.on('response',lambda r:res['failed'].append(r.url) if r.status>=400 else None);p.on('requestfailed',lambda r:res['failed'].append(r.url));p.on('request',lambda r:res['external'].append(r.url) if not r.url.startswith((base,'data:','blob:')) else None)
   try:
    p.goto(base+'/nanjing-hotel-review.html?candidate='+str(int(candidate)),wait_until='domcontentloaded',timeout=120000);p.wait_for_function('!!window.hn1Review',timeout=160000)
    res['native']=p.evaluate('hn1Review.audit()');print(key,'NATIVE',res['native'],flush=True);assert not res['native']['fail']
    for name in a.views.split(','):
     pose=p.evaluate('n=>hn1Review.render(n)',name);assert abs(pose['eyeHeight']-1.65)<.002
     res['views'].append(pose);file=out/f'{key}-{name}.png';file.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));print(key,'RENDER',name,pose,flush=True);save()
    assert not res['errors'] and not res['failed'] and not res['external'],res
   finally:save();p.close()
  b.close()
 if not a.candidate_only:
  for a,c in zip(report['baseline']['views'],report['candidate']['views']):assert a['worldEN']==c['worldEN'] and abs(a['eyeHeight']-c['eyeHeight'])<1e-8
finally:s.shutdown();save()
