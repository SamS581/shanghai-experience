from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import json,argparse
p=argparse.ArgumentParser();p.add_argument('--browser',default='/tmp/chromium');p.add_argument('--out',default='private/v4-proofs');p.add_argument('--sites',nargs='*',default=['streetcentral','streetsouth']);p.add_argument('--variants',type=int,nargs='+',default=[3,5]);p.add_argument('--eyes',type=int,nargs='+',default=[0,1]);p.add_argument('--installation',choices=['0','1'],default='1');args=p.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler);Thread(target=server.serve_forever,daemon=True).start();url='http://127.0.0.1:'+str(server.server_port)
records=json.loads((out/'views.json').read_text()) if (out/'views.json').exists() else []
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for site in args.sites:
  for eye in args.eyes:
   for variant in args.variants:
    file=f'{site}-{eye}-v{variant}'+('-no-installation' if args.installation=='0' else '')+'.png'
    if (out/file).exists() and any(r['file']==file for r in records):continue
    page=b.new_page(viewport={'width':1024,'height':768});errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None);page.goto(f'{url}/heritage-preview.html?site={site}&eye={eye}&variant={variant}&wet=1&installation={args.installation}')
    try:page.wait_for_function('window.renderOK===true',timeout=90000)
    except:print('ERRORS',errors,flush=True);raise
    file=f'{site}-{eye}-v{variant}'+('-no-installation' if args.installation=='0' else '')+'.png';page.screenshot(path=out/file,timeout=120000);record={'file':file,**page.evaluate('window.stats'),'errors':errors};records.append(record);(out/'views.json').write_text(json.dumps(records,indent=2));print(record,flush=True);page.close()
    assert not errors,errors
 b.close()
server.shutdown()
