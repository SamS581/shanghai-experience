"""Actual software WebGL comparison and support audit; run from repo root."""
import argparse,os,json,threading,functools,base64
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--review',default='private-review');p.add_argument('--single',action='store_true');p.add_argument('--quick',action='store_true');p.add_argument("--no-city",action="store_true");p.add_argument("--small",action="store_true");p.add_argument("--lite",action="store_true");p.add_argument("--movement",action="store_true");p.add_argument("--repair",action="store_true");p.add_argument("--names",default="");a=p.parse_args();out=Path(a.review);out.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
proof={'screens':[],'errors':[],'failures':[],'external':[],'city':not a.no_city,'lite':a.lite,'repair':a.repair}
with sync_playwright() as pt:
 browser=pt.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-sandbox'])
 for mode in ([0] if a.single else [1,0]):
  page=browser.new_page(viewport={'width':640 if a.small else 900,'height':410 if a.small else 570});page.set_default_timeout(120000)
  page.on('pageerror',lambda e:(proof['errors'].append(str(e)),print('PAGE ERROR',e,flush=True)));page.on('console',lambda msg:print('CONSOLE',msg.type,msg.text,flush=True) if msg.type in ['error','warning'] else None);page.on('requestfailed',lambda r:proof['failures'].append(r.url));page.on('request',lambda r:proof['external'].append(r.url) if not (r.url.startswith(base) or r.url.startswith('blob:'+base+'/')) else None)
  page.goto(base+f'/ferry-terminal-review.html?capture=1&baseline={mode}&city={0 if a.no_city else 1}&lite={1 if a.lite else 0}&repair={1 if a.repair else 0}');page.wait_for_function('window.f02Review != null',timeout=120000);print('READY',mode,flush=True)
  if mode==0:
   if a.repair:proof['repairAudit']=page.evaluate('f02Review.repairAudit');print('REPAIR AUDIT',proof['repairAudit'],flush=True)
   proof['audit']=page.evaluate('f02Review.audit()');print('NATIVE AUDIT',proof['audit'],flush=True)
  names=['westApproach','westGate','westGangway','eastFacade','eastFacadeShift'] if mode else ['westApproach','westGate','westAisle','westGangway','westTransfer','eastGangway','eastExit','eastFacade','eastFacadeShift','eastDeck','westDeck']
  if a.quick:names=['westApproach','westGangway','eastFacade','eastFacadeShift']
  if a.names:names=a.names.split(',')
  for name in names:
   result=page.evaluate('(n)=>f02Review.view(n)',name);print('DRAWN',mode,name,result,flush=True);path=out/f'{"baseline" if mode else "candidate"}-{name}.png';data=page.evaluate("document.querySelector('canvas').toDataURL('image/png')");path.write_bytes(base64.b64decode(data.split(',',1)[1]));proof['screens'].append({'mode':mode,'name':name,'file':path.name,'result':result});print('RENDER',mode,name,result,flush=True)
  if mode==0 and a.movement:
   proof['movement']=page.evaluate("""()=>{let V=f02Review,proof=[];V.reset();proof.push(V.advance(V.routeLength('west'),.3,0));V.depart();proof.push(V.advance(30,0,41));proof.push(V.advance(30,0,41));proof.push(V.advance(21,0,0));if(proof[0].stage!=='deck'||proof[1].stage!=='deck'||proof[1].progress!==.5||proof[2].stage!=='east'||proof[3].stage!=='east')throw Error('Traversal failed');proof.push(V.liveDraw());return proof}""");print('MOVEMENT',proof['movement'],flush=True)
  page.close()
 browser.close()
(out/'proof.json').write_text(json.dumps(proof,indent=2));srv.shutdown();print('DONE',proof['errors'],proof['failures'],proof['external'],flush=True)
if proof['errors'] or proof['failures'] or proof['external']:raise SystemExit(2)
if proof['audit']['fail'] or proof['audit']['maxDelta']>.12 or not proof['audit']['bridgeHidden'] or max(proof['audit']['seams'].values())>.01:raise SystemExit(3)
