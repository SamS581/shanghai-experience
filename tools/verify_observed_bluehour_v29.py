"""Actual isolated V22 shader palette/sky geometry comparison. No city."""
from pathlib import Path
import argparse,base64,http.server,json,threading
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':640,'height':410});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.goto(f'http://127.0.0.1:{s.server_port}/sky-observed-v29-review.html');p.wait_for_function('!!window.skyReview',timeout=90000);out={}
  for k,q in [(f'{kind}-{az}',[kind=='fit',az,36,0,True]) for az in (20,90,240,300) for kind in ('prior','fit')]+[('shift-90',[True,90,36,80,True,True]),*[(f'masked-{az}',[True,az,36,0,True,True]) for az in (20,90,240,300)],('masked-glow',[True,240,36,0,True,True,True]),('no-bloom-glow',[True,240,36,0,False,True,True]),*[(f'no-bloom-{az}',[True,az,36,0,False]) for az in (20,90,240,300)]]:
   out[k]=p.evaluate('(q)=>skyReview.draw(...q)',q);(a.out/f'{k}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
  out['errors']=errors;(a.out/'report.json').write_text(json.dumps(out,indent=2));assert not errors;p.close();b.close()
finally:s.shutdown()
