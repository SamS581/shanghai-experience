import base64,json,sys,threading,http.server,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
q=Path('tools/verify_act34_v52_peace_warm.py').read_text().split("q='")[1].split("'")[0]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
audit={'frames':{},'errors':[]}
def error(m):
 print(str(m)[:800],flush=True);audit['errors'].append(str(m))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':960,'height':600});p.set_default_timeout(240000)
 p.on('console',lambda m:error(m.text) if m.type=='error' else None)
 p.on('pageerror',error);p.on('requestfailed',lambda t:error(t.url));p.on('response',lambda t:error(t.url) if t.status>=400 else None)
 p.on('request',lambda t:error(t.url) if not t.url.startswith(('data:','blob:',f'http://127.0.0.1:{srv.server_port}/')) else None)
 p.goto(f'http://127.0.0.1:{srv.server_port}/pearl-review.html?{q}',wait_until='domcontentloaded')
 p.wait_for_function('!!window.pudongReview')
 for mode,station,bearing,pitch,fov in [('night','reveal',82.6,14,33),('night','south',72.9,13.8,33),('dusk','reveal',94,11,38),('day','south',73,13,33)]:
  for state in [0,1,2] if mode=='night' and station=='reveal' else [0,1]:
   key=mode+'-'+station
   rec=p.evaluate("""([mode,station,bearing,pitch,fov,state])=>{
     const r=pudongReview,[e,s,h]=r.stations[station]
     pearlPower.value=state===1?1:0
     const v=r.drawPose(e,s,h,bearing,pitch,mode,fov,4.2)
     return {...v,e,s,h,bearing,pitch,fov,quaternion:r.camera.quaternion.toArray()}
    }""",[mode,station,bearing,pitch,fov,state])
   assert rec['h']==1.65
   if state:assert audit['frames'][key]['camera']==rec['camera'] and audit['frames'][key]['quaternion']==rec['quaternion']
   audit['frames'][key]=rec
   png=base64.b64decode(p.evaluate("pudongReview.renderer.domElement.toDataURL().split(',')[1]"))
   (out/f'{key}-{state}.png').write_bytes(png)
   print(key,state,len(png),flush=True)
   (out/'audit.json').write_text(json.dumps(audit,indent=2))
   if state==2 or (state and mode=='day'):assert png==(out/f'{key}-0.png').read_bytes()
   assert not audit['errors']
 b.close()
srv.shutdown()
