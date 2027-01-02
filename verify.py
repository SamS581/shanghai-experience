"""Render fixed viewpoints. Use --corner to inspect Act 1 in more detail."""
import base64
import http.server
import os
from pathlib import Path
import sys
import threading
from playwright.sync_api import sync_playwright

if len(sys.argv)>1 and sys.argv[1] not in ('--corner','--shops'):
    import argparse
    from tools.phase0 import run
    parser=argparse.ArgumentParser()
    modes=parser.add_mutually_exclusive_group(required=True)
    modes.add_argument('--development',action='store_true')
    modes.add_argument('--release','--extended',action='store_true')
    args=parser.parse_args()
    run('development' if args.development else 'release')
    sys.exit(0)

corner = '--corner' in sys.argv
views = [(0,0,.51,.342)]
shops = '--shops' in sys.argv
if shops:
    views = [(0,6,-1.03,.12),(0,12,-1.57,.14),(0,29,-1.9,.05),(0,50,-.97,.18),(0,16,.22,-.38)]
elif corner:
    views.extend([(0,14,.91,.41),(0,31,1.53,.32),(0,4,.02,.1)])
else:
    views.extend([(1,132,-.49,.12),(2,260,0,.2),(2,353,-.87,.17),
                  (2,425,.87,.12),(3,490,0,.17),(4,565,.6,.48),(5,657,3.14,-.46)])
server = http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
Path('review').mkdir(exist_ok=True)
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),
                                 args=['--no-sandbox','--enable-unsafe-swiftshader'])
    w,h = (1040,585) if corner or shops else (800,450)
    page = browser.new_page(viewport={'width':w,'height':h})
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('console',lambda m: print(m.text[:550],flush=True) if m.type=='error' else None)
    page.on('pageerror',lambda e: print(e,flush=True))
    page.goto('http://127.0.0.1:%s/?review'%server.server_port)
    page.wait_for_function('!!window.review',timeout=20000)
    page.evaluate('review.start()')
    for i,s,yaw,pitch in views:
        counts=page.evaluate('''([i,s,a,b])=>{
            review.goto(i)
            Object.assign(review.p,{s,boat:i===3?41:review.p.boat})
            review.look(a,b)
            review.draw()
            return review.renderer.info.render
        }''',[i,s,yaw,pitch])
        print(s,counts,flush=True)
        assert counts['triangles']>0
        data=page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]")
        prefix='shop' if shops else 'corner' if corner else 'route'
        Path(f'review/{prefix}-{s}.jpg').write_bytes(base64.b64decode(data))
    browser.close()
server.shutdown()
assert not errors,errors
