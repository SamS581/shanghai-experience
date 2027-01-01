"""Matched native HN1/HB1 actual WebGL2 scoped proof; no external resources."""
import json,os,sys,threading,functools,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.js':'text/javascript','.glb':'model/gltf-binary','.ktx2':'image/ktx2'}
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path.cwd())));threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/';out=Path('private/hb1-v3/actual-proof');out.mkdir(exist_ok=True)
modes=['baseline','plain','compressed'] if '--compression-only' not in sys.argv else ['plain','compressed']
records={}
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for variant in modes:
        page=browser.new_page(viewport={'width':640,'height':410});errors=[];failed=[];external=[];requests=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.on('requestfailed',lambda r:failed.append(r.url))
        page.on('request',lambda r:(requests.append(r.url),external.append(r.url) if not r.url.startswith((base,'blob:','data:')) else None))
        query={'baseline':'?hero=0','plain':'?hero=1&plain=1','compressed':'?hero=1'}[variant]
        page.goto(base+'hero-hotel-review-hb1.html'+query);page.wait_for_function('!!window.hb1Review',timeout=90000)
        audit=page.evaluate('hb1Review.audit()');assert audit['n']==162 and not audit['fail'],audit
        rendered=[]
        for name,mode in [('peaceEntry','dusk'),('door-near','dusk'),('door-translated','dusk'),('door-oblique','day')]:
            view=page.evaluate('([n,m])=>hb1Review.render(n,m)',[name,mode]);assert abs(view['eyeHeight']-1.65)<1e-6
            page.screenshot(path=str(out/f'{variant}-{name}.png'));rendered.append(view);print(variant,view,flush=True)
        assert not errors and not failed and not external,(errors,failed,external)
        if variant=='compressed':assert any('basis_transcoder.wasm' in r for r in requests)
        records[variant]=dict(audit=audit,rendered=rendered,errors=errors,failed=failed,external=external,requests=[r.replace(base,'<local>/') for r in requests if r.startswith(base)])
        page.close()
    browser.close()
finally:server.shutdown();server.server_close()
(out/'HB1-actual-report.json').write_text(json.dumps(records,indent=2))
# Contact sheet genuine framebuffer only; selected source surface still subject to visual gate.
names=['peaceEntry','door-near','door-translated','door-oblique'];im=Image.new('RGB',(480*len(modes),328*len(names)),'#202020');d=ImageDraw.Draw(im)
for i,n in enumerate(names):
 for j,mode in enumerate(modes):
    p=Image.open(out/f'{mode}-{n}.png').convert('RGB');p.thumbnail((480,308));im.paste(p,(j*480,i*328+20));d.text((j*480+4,i*328+4),mode+' / '+n,fill='white')
im.save(out/'HB1-matched-contact.jpg',quality=92)
