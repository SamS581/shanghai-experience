"""Sequential actual HN1/HR2 matched scoped render, shared physical-mode lighting."""
import json,os,sys,threading,functools,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.wasm':'application/wasm','.js':'text/javascript'}
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(Path.cwd())));threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/';out=Path('private-pc1-proofs');out.mkdir(exist_ok=True)
records={};jobs=[('nanjingMid-day','day'),('nanjingMid-dusk','dusk'),('translated','day'),('turret-look','day'),('bund-corner','dusk')]
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for variant in ['baseline','candidate']:
        page=browser.new_page(viewport={'width':640,'height':410});errors=[];failed=[];external=[];requests=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
        page.on('requestfailed',lambda r:failed.append(r.url))
        page.on('request',lambda r:(requests.append(r.url),external.append(r.url) if not r.url.startswith((base,'blob:','data:')) else None))
        query='?pc1=0' if variant=='baseline' else '?pc1=1'
        page.goto(base+'palace-corner-review-pc1.html'+query)
        try:page.wait_for_function('!!window.pc1Review',timeout=90000)
        except Exception:print('early failure',errors,failed,external,flush=True);raise
        audit=page.evaluate('pc1Review.audit()');assert audit['n']==162 and not audit['fail'],audit
        rendered=[]
        for name,mode in jobs:
            try:view=page.evaluate('([n,m])=>pc1Review.render(n,m)',[name,mode])
            except Exception:print('render failure',errors,failed,external,flush=True);raise
            assert abs(view['eyeHeight']-1.65)<1e-6
            page.screenshot(path=str(out/f'{variant}-{name}.png'));rendered.append(view);print(variant,view,flush=True)
        final=page.evaluate('pc1Review.audit()')
        assert not errors and not failed and not external,(errors,failed,external)
        if True:
            assert len(final['probes'])==len(jobs) and all(p['externalEnvironment'] for p in final['probes']),final['probes']
        if True:
            assert all(t['compressed'] for t in final['cleanTextureFormats'].values()),final['cleanTextureFormats'];assert any('basis_transcoder.wasm' in r for r in requests)
        records[variant]=dict(audit=audit,finalAudit=final,rendered=rendered,errors=errors,failed=failed,external=external,requests=[r.replace(base,'<local>/') for r in requests if r.startswith(base)])
        page.close()
    browser.close()
finally:server.shutdown();server.server_close()
(out/'PC1-report.json').write_text(json.dumps(records,indent=2))
names=[x[0] for x in jobs];im=Image.new('RGB',(960,328*len(names)),'#202020');d=ImageDraw.Draw(im)
for i,n in enumerate(names):
 for j,mode in enumerate(['baseline','candidate']):
    p=Image.open(out/f'{mode}-{n}.png').convert('RGB');p.thumbnail((480,308));im.paste(p,(j*480,i*328+20));d.text((j*480+4,i*328+4),mode+' / '+n+' / '+jobs[i][1],fill='white')
im.save(out/'PC1-matched-contact.jpg',quality=92)
