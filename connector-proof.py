"""Actual offline WebGL F03 proof, route native support and translated views."""
import argparse,os,json,threading,base64
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--review',default='private-review');ap.add_argument('--lite',action='store_true');ap.add_argument('--flat',action='store_true');ap.add_argument('--heritage',action='store_true');ap.add_argument('--no-city',action='store_true');ap.add_argument('--baseline',action='store_true');ap.add_argument('--names',default='root,waterfront,promenade,signalApproach,signalView,signalShift,pierApproach,terminalSeam');ap.add_argument('--size',default='768,512');a=ap.parse_args();out=Path(a.review);out.mkdir(exist_ok=True,parents=True)
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}';proof={'screens':[],'errors':[],'failed':[],'external':[],'lite':a.lite,'flat':a.flat,'heritage':a.heritage,'city':not a.no_city,'baseline':a.baseline}
with sync_playwright() as pt:
 b=pt.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox'])
 w,h=map(int,a.size.split(','));p=b.new_page(viewport={'width':w,'height':h});p.on('pageerror',lambda e:(proof['errors'].append(str(e)),print('PAGE ERROR',e,flush=True)));p.on('requestfailed',lambda r:proof['failed'].append(r.url));p.on('request',lambda r:proof['external'].append(r.url) if not(r.url.startswith(base) or r.url.startswith('blob:'+base+'/')) else None);p.on('console',lambda msg:print('CONSOLE',msg.type,msg.text,flush=True) if msg.type in ['error','warning'] else None)
 p.goto(base+f'/connector-review.html?capture=1&lite={int(a.lite)}&flat={int(a.flat)}&heritage={int(a.heritage)}&city={int(not a.no_city)}&baseline={int(a.baseline)}');p.wait_for_function('window.f03Review != null',timeout=120000);print('READY',flush=True)
 if not a.baseline:
  proof['audit']=p.evaluate('f03Review.audit()');print('NATIVE AUDIT',proof['audit'],flush=True)
 for name in a.names.split(','):
  v=p.evaluate('n=>f03Review.view(n)',name);print('DRAWN',name,v,flush=True);img=p.evaluate("document.querySelector('canvas').toDataURL('image/png')");file=('baseline-' if a.baseline else 'candidate-')+name+'.png';(out/file).write_bytes(base64.b64decode(img.split(',',1)[1]));proof['screens'].append({'name':name,'file':file,'view':v});print('RENDER',name,flush=True)
 if not a.baseline:
  proof['movement']=p.evaluate("""()=>{let V=f03Review,records=[];V.traversal.inspect({arc:0,lateral:0,stage:'connector'});for(let n=0;n<1225;n++){let st=V.advance(.5,n===8?.35:0);if(st.blocked)throw Error('blocked '+n);if(n%240===0||n===1224)records.push(st)};if(V.traversal.state.stage!=='west-terminal')throw Error('endpoint not reached');records.push(V.liveDraw());return records}""");print('MOVEMENT',proof['movement'],flush=True)
 b.close()
(out/('baseline-proof.json' if a.baseline else 'proof.json')).write_text(json.dumps(proof,indent=2));srv.shutdown()
print('DONE',proof['errors'],proof['failed'],proof['external'],flush=True)
if proof['errors'] or proof['failed'] or proof['external']:raise SystemExit(2)
if not a.baseline:
 v=proof['audit'];assert [j['canTransition'] for j in v['joins']]==[True,True,False] and all(j['nativeSupport'] and j['nativeHeightDifference']<.04 for j in v['joins'] if j['canTransition']);assert not v['fail'] and v['seam']<.015 and v['centerJoin']<.001 and v['maxDelta']<.08 and not v['map']['fail']
