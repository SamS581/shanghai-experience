"""Original V52 or opt-in insertion. Run inside a scratch V52 restore."""
import json,math,threading,base64,sys,http.server,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
new='--insert' in sys.argv
paired='--paired' in sys.argv
assert not paired or new
q=Path('tools/verify_act34_v52_peace_warm.py').read_text().split("q='")[1].split("'")[0]
entry='palace-p2.html' if new else 'act34-roam-v52-peace-warm.html'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
scoped='--west' in sys.argv
r={'scopedWest':scoped,'entry':entry,'errors':[],'views':[]}
def save():(out/'audit.json').write_text(json.dumps(r,indent=2))
def error(m):r['errors'].append(str(m));print(str(m)[:350],flush=True);save()
def pose(u,d):
 l=math.hypot(68.27,15.32);ex=-68.27/l;sy=15.32/l
 e=-85.93-.16*68.27+ex*u-sy*d;s=-119.46+.16*15.32+sy*u+ex*d
 return [e,s,1.52,math.degrees(math.atan2(sy*d-ex*u,ex*d+sy*u))%360,math.degrees(math.atan2(1.,math.hypot(u,d)))]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
 p=b.new_page(viewport={'width':560,'height':360} if paired else {'width':740,'height':480});p.set_default_timeout(360000)
 p.on('pageerror',error);p.on('console',lambda m:error(m.text) if m.type=='error' else None)
 p.on('requestfailed',lambda t:error(t.url));p.on('response',lambda t:error(t.url) if t.status>=400 else None)
 p.on('request',lambda t:error(t.url) if not t.url.startswith(('data:','blob:',f'http://127.0.0.1:{srv.server_port}/')) else None)
 p.goto(f'http://127.0.0.1:{srv.server_port}/{entry}?{q}'+('&palaceP2=1' if new else ''),wait_until='domcontentloaded')
 p.wait_for_function('!!window.act34Review');p.wait_for_load_state('networkidle')
 r['native']=p.evaluate('''()=>{let a=act34Review;return {connector:a.auditConnectorNative(),terminal:a.auditTerminalIntegration(),nanjing:a.nanjingAudit(),bay:window.p2?.audit}}''')
 n=r['native'];save();print('native',n['bay'] if 'bay' in n else 'original',flush=True)
 assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail'] and not r['errors']
 if scoped:
  r['scope']=p.evaluate('''()=>{let keep=[];for(const o of pudongReview.scene.children){
    if(o.isLight||['heritage-geometry','heritage-ground-prototype','source-informed central axis lighting row','P2 retail only','OSM provisional west-bank context'].includes(o.name)||o.material?.uniforms?.pureSkyTexture)keep.push(o.name)
    else o.visible=false
   }return keep}''')
  assert 'heritage-geometry' in r['scope'] and 'heritage-ground-prototype' in r['scope']
  if new:assert 'P2 retail only' in r['scope']
 else:assert p.evaluate('act34Review.prepareSkyline()')
 print('scene ready',flush=True)
 for mode in ['dusk','day']:
  p.evaluate('m=>act34Review.prepareAppearanceMode(m)',mode)
  for i,(u,d) in enumerate([(0,6.2),(3.3,4.1),(-4.6,8.75)]):
   if mode=='day' and i==2:continue
   coord=pose(u,d);print('select',mode,i,flush=True)
   if paired:
    if i==2:continue
    coord[2]=1.5380000039935111
   for active in ([False,True] if paired else [True,False,True] if new and mode=='dusk' and i==0 else [new]):
    res=p.evaluate('''([c,m,on])=>{const a=act34Review;window.p2?.set(on);a.resetExactRange();a.setPeaceGain(96);a.setPeaceBake(true);a.landStations.palaceTest=c;
    let v=a.select('palaceTest',m,.35);if(Math.abs(v.eyeHeight-1.65)>.001){c[2]+=1.65-v.eyeHeight;v=a.select('palaceTest',m,.35)}return v}''',[coord,mode,active])
    assert abs(res['eyeHeight']-1.65)<.002
    name=mode+str(i)+('-restore' if new and not active else '')
    data=base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL().split(',')[1]"))
    f=out/(name+'.png')
    if new and not paired and name=='dusk0' and len(r['views'])==2:assert f.read_bytes()==data
    f.write_bytes(data)
    r['views'].append(dict(name=name,coords=coord,view=res));save();print(name,res['eyeHeight'],flush=True)
 p.evaluate("act34Review.prepareAppearanceMode('dusk')")
 r['walk']=p.evaluate("""()=>{let a=act34Review.roam;a.startLandRoam('nanjingStart','dusk');a.setGuide(true);return a.advanceRoam(64,{},false)}""")
 save();print(r['walk'],flush=True);assert not r['walk']['blockedMoves'] and r['walk']['distanceM']>82 and not r['errors']
 b.close()
srv.shutdown()
