"""Run against the V12 checkout with restored V7 textures and V6 source controls."""
import http.server,json,os,subprocess,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('private/bank12')
out.mkdir(exist_ok=True,parents=True)
src=Path('heritage-preview.js').read_text()
src=src.replace('createHeritage(scene,{','createHeritage(scene,{bankRelief:P.has("relief"),')
src=src.replace('const manager=T.DefaultLoadingManager;',"""
window.view12=(e,s,h,ty,fov)=>{
 const grade=h?street.grade(s)+.04:0
 camera.position.copy(worldEN(e,s,grade+1.65))
 camera.lookAt(worldEN(-43,h?184:190,ty))
 camera.fov=fov;camera.updateProjectionMatrix()
 r.render(scene,camera)
 return {eye:camera.position.toArray(),grade,triangles:r.info.render.triangles}
}
const manager=T.DefaultLoadingManager;""")
src=src.replace('window.setTimeout(()=>{if(!done){r.render(scene,camera);done=true;window.renderOK=true;}},4000);','')
subprocess.run(['node_modules/.bin/esbuild','--bundle','--minify','--outfile=dist/heritage.js'],input=src.encode(),check=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[];report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
 for mode in ['after','before']:
  p=b.new_page(viewport={'width':1440,'height':900})
  p.on('pageerror',lambda e:(print(e,flush=True),errors.append(str(e))))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  p.on('console',lambda m:print(m.text[:260],flush=True) if m.type=='error' else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/heritage-preview.html?variant=7&site=hsbc&wet=0&installation=0'+('&relief' if mode=='after' else ''))
  p.wait_for_function('window.renderOK===true',timeout=240000)
  report[mode]=[]
  for i,pose in enumerate([[42,186,0,15,40],[50,210,0,15,36],[36,162,0,14,41],[-31,184,1,5.8,72]]):
   row=p.evaluate('p=>view12(...p)',pose);report[mode].append(row)
   assert abs(row['eye'][1]-row['grade']-1.65)<1e-6 and row['triangles']>50000
   if mode=='before':assert row['eye']==report['after'][i]['eye']
   p.screenshot(path=str(out/f'{i}-{mode}.jpg'),quality=96)
   print(mode,i,row,flush=True)
  p.close()
 b.close()
srv.shutdown()
assert not errors,errors
(out/'poses.json').write_text(json.dumps(report,indent=2))
