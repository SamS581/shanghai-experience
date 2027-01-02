import base64,json,sys,threading,http.server,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
q=Path('tools/verify_act34_v89_ferry_cabin.py').read_text().split("q='")[1].split("'")[0]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
audit={'frames':{},'errors':[]}
def error(m):
 print(str(m)[:800],flush=True);audit['errors'].append(str(m))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':560,'height':350});p.set_default_timeout(420000)
 p.on('console',lambda m:error(m.text) if m.type=='error' else None)
 p.on('pageerror',error);p.on('requestfailed',lambda t:error(t.url));p.on('response',lambda t:error(t.url) if t.status>=400 else None)
 p.on('request',lambda t:error(t.url) if not t.url.startswith(('data:','blob:',f'http://127.0.0.1:{srv.server_port}/')) else None)
 p.goto(f'http://127.0.0.1:{srv.server_port}/{sys.argv[2]}.html?{q}&riverR7=review',wait_until='domcontentloaded')
 p.wait_for_function('!!window.act34Review')
 def save():(out/'audit.json').write_text(json.dumps(audit,indent=2))
 n=p.evaluate("""()=>{const A=act34Review,mat=pudongReview.water.material;return {museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit(),terminal:A.auditTerminalIntegration(),connector:A.auditConnectorNative(),nanjing:A.nanjingAudit(),flags:['f09Enable','f10Enabled','currentR3','riverV4Phase'].map(k=>!!mat.uniforms[k]),pyramid:mat.uniforms.mirrorSampler.value.generateMipmaps}}""")
 audit['native']=n;save();print('V89 native',n['flags'],flush=True)
 assert all(n['flags']) and n['pyramid'] and not audit['errors']
 for k in ['museum','ring','upholstery','roof']:assert n[k]['requested'] and not n[k]['error']
 assert not n['terminal']['failed'] and not n['connector']['failed'] and not n['nanjing']['fail']
 p.evaluate('()=>act34Review.prepareSkyline()')
 station='ferryWest' if '--rail' in sys.argv else 'ferryEast'
 for mode in ['night','dusk']:
  p.evaluate('m=>act34Review.prepareAppearanceMode(m)',mode)
  for state in [0,1,2] if mode=='night' else [0,1]:
   print('draw',mode,state,flush=True)
   rec=p.evaluate("""([station,mode,state])=>{
     riverR7.value=state===1?1:0
     const v=act34Review.select(station,mode,.35,station==='ferryWest'?[28,-4]:[78,2])
     const u=pudongReview.water.material.uniforms
     return {v,wake:u.f09Enable.value,spectrum:u.f10Enabled.value,phase:u.riverV4Phase.value,enabled:u.currentR3.value}
    }""",[station,mode,state])
   assert abs(rec['v']['eyeHeight']-1.65)<.002 and rec['spectrum']==int(mode=='dusk') and rec['wake']
   name=mode+str(state)
   audit['frames'][name]=rec
   data=base64.b64decode(p.evaluate("pudongReview.renderer.domElement.toDataURL().split(',')[1]"))
   (out/(name+'.png')).write_bytes(data);save()
   if state:
    assert (data==(out/(mode+'0.png')).read_bytes())==(state==2)
    assert rec['v']['camera']==audit['frames'][mode+'0']['v']['camera']
   assert not audit['errors']
 b.close()
srv.shutdown()
