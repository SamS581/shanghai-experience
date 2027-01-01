"""Capture real browser framebuffer screenshots of the private skyline diagnostic.
Run from repo root after esbuild and restoring the private GLB(s).
"""
import argparse,http.server,os,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--meshopt',action='store_true');ap.add_argument('--context',action='store_true');ap.add_argument('--citiface',action='store_true');ap.add_argument('--night',action='store_true');ap.add_argument('--nightpanels',action='store_true');ap.add_argument('--riverheroes',action='store_true');ap.add_argument('--atmosphere',action='store_true');ap.add_argument('--planting',action='store_true');ap.add_argument('--architecture',action='store_true');ap.add_argument('--ifcpanels',action='store_true');ap.add_argument('--projectedcharts',action='store_true');ap.add_argument('--multicharts',action='store_true');ap.add_argument('--skyfit',action='store_true');ap.add_argument('--waterstudy',action='store_true');ap.add_argument('--daybalance',action='store_true');ap.add_argument('--out',type=Path,default=Path('review/pudong'));ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
qs='?'+('&'.join(x for x,on in [('meshopt',a.meshopt),('context',a.context),('citiface',a.citiface),('nightpanels',a.nightpanels),('riverheroes',a.riverheroes),('atmosphere',a.atmosphere),('planting',a.planting),('architecture',a.architecture),('ifcpanels',a.ifcpanels),('projectedcharts',a.projectedcharts),('multicharts',a.multicharts),('skyfit',a.skyfit),('waterstudy',a.waterstudy),('daybalance',a.daybalance)] if on)) if a.meshopt or a.context or a.citiface or a.nightpanels or a.riverheroes or a.atmosphere or a.planting or a.architecture or a.ifcpanels or a.projectedcharts or a.multicharts or a.skyfit or a.waterstudy or a.daybalance else ''
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start()
results={};errors=[];modelRequests=[]
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']);p=browser.new_page(viewport={'width':1000,'height':600});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None);p.on('request',lambda r:modelRequests.append(r.url.rsplit('/',1)[-1]) if '.glb' in r.url else None);p.goto(f'http://127.0.0.1:{server.server_port}/pudong-preview.html{qs}');p.wait_for_function('!!window.pudongReview',timeout=90000)
    for station,mode,look in ([('native','night',None),('reveal','night',None),('citi','night',None),('citi','night',[110,15]),('ferry','night',None)] if a.night else [('native','day',None),('native','dusk',None),('reveal','day',None),('south','day',None),('ferry','day',None),('ferry','day',[72,14]),('reveal','dusk',None),('ferry','dusk',None)]):
        key=f'{station}-{mode}'+('-east' if look else '');results[key]=p.evaluate('([s,m,l])=>pudongReview.draw(s,m,l)',[station,mode,look]);p.screenshot(path=str(a.out/f'{key}.png'),timeout=120000);print(key,results[key],flush=True);assert results[key]['triangles']>100000
    browser.close()
finally:
 server.shutdown();(a.out/'report.json').write_text(json.dumps({'views':results,'browserErrors':errors,'modelRequests':modelRequests},indent=2)+'\n')
assert not errors,errors
assert modelRequests==['pudong-architectural-heroes-meshopt.glb' if a.architecture else 'pudong-CP1424-web-meshopt.glb' if a.meshopt else 'pudong-CP1424-web-candidate.glb'],modelRequests
