"""Actual root water shader and F09 V2 integration, explicitly river-only scope."""
from pathlib import Path
import argparse,base64,http.server,json,threading
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&infiniteSky=1&bootonly=1'
r={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in [False,True]:
   key='candidate' if candidate else 'baseline';res=r[key]={'errors':[],'failed':[],'external':[],'scope':'actual root V26 integrated water/ferry/sky only, both city banks and costly reflectors/actors disabled equally'}
   p=b.new_page(viewport={'width':560,'height':364});p.on('pageerror',lambda e:res['errors'].append(str(e)));p.on('console',lambda m:res['errors'].append(m.text) if m.type=='error' else None);p.on('requestfailed',lambda e:res['failed'].append(e.url));p.on('response',lambda e:res['failed'].append(e.url) if e.status>=400 else None);p.on('request',lambda e:res['external'].append(e.url) if not e.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
   try:
    p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v26.html?{q}'+('&wake=f09v2' if candidate else ''),wait_until='domcontentloaded',timeout=200000);p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle',timeout=60000)
    p.evaluate("""() => {const R=pudongReview;for(const o of R.scene.children){let keep=o===R.water||o.name==='infinite world-direction sky background'||o.isDirectionalLight||o.isHemisphereLight||o.name==='Shanghai Ferry 11 contemporary candidate F04'||o.name==='F04 waterline wake study'||o.name==='F08 authored Huangpu longitudinal traffic';if(!keep)o.visible=false;}}""")
    res['setup']=p.evaluate("act34Review.select('ferryWest','dusk',.5,[282,-18])")
    res['view']=p.evaluate("async()=>{const R=pudongReview,T=await import('/node_modules/three/build/three.module.js'),v=R.scene.getObjectByName('Shanghai Ferry 11 contemporary candidate F04'),native=act34Review.modernDeckFloor('upper',.35,12.37);if(!v||!native.valid)throw Error('Missing actual aft-deck support');const pos=v.localToWorld(new T.Vector3(.35,0,12.37)),eye=native.y+1.65,e=12.550708083330177-pos.x,s=-452.5943499999389-pos.z,heading=-v.rotation.y*180/Math.PI;const x=R.drawPose(e,s,eye,heading,-29,'dusk',51);return {...x,worldEN:[e,s,eye],eyeHeight:eye-native.y,native,heading};}");assert abs(res['view']['eyeHeight']-1.65)<.002
    res['sky']=p.evaluate('pudongReview.infiniteSkyAudit()');assert res['sky']['renderCalls']>0
    if candidate:
     res['wake']=p.evaluate('act34Review.wakeAudit()');assert res['wake']['active'] and not res['wake']['oldWakeVisible'] and not any(any(a) for a in res['wake']['cargoOldVisible']) and res['wake']['currentSeconds']==41 and not res['wake']['domain']['invalid']
    (a.out/f'{key}-aft.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
    print('ACTUAL',key,res['view']['worldEN'],flush=True);assert not res['errors'] and not res['failed'] and not res['external'],res['errors']
   finally:(a.out/'report.json').write_text(json.dumps(r,indent=2));p.close()
  b.close()
  assert r['baseline']['view']['worldEN']==r['candidate']['view']['worldEN']
finally:s.shutdown()
