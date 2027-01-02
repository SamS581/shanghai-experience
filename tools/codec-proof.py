"""Executable WebGL2 compressed fixture verification from localhost, no CDN."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from http_review import app_server
with app_server() as base,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':256,'height':256})
    errors=[];external=[];failed=[];requests=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.on('request',lambda r: (requests.append(r.url),external.append(r.url) if not r.url.startswith((base,'blob:','data:')) else None))
    page.on('requestfailed',lambda r:failed.append(r.url))
    page.goto(base+'codec-proof.html')
    try: page.wait_for_function('window.codecProof || window.codecError',timeout=15000)
    except Exception: print('debug',errors,failed,external,requests,flush=True); raise
    result=page.evaluate('window.codecProof');assert result,page.evaluate('window.codecError')
    assert result['postprocessing'] and result['n8ao'],result
    assert 'EXT_meshopt_compression' in result['extensions'] and 'KHR_texture_basisu' in result['extensions'],result
    assert any('basis_transcoder.wasm' in r for r in requests),requests
    assert not errors and not failed and not external,(errors,failed,external)
    Path('review').mkdir(exist_ok=True)
    page.screenshot(path='review/codec-proof.png')
    result.update(errors=errors,failed=failed,external=external,requests=[r.replace(base,'<local>/') for r in requests if r.startswith(base)])
    Path('review/codec-proof.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))
    page.evaluate('finishCodecProof()');browser.close()
