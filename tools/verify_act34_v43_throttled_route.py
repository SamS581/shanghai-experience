"""Cold actual V43 replay with exact high-resolution atlas deliberately held.
Do not use direct state.inspect or teleport to cross/reverse the gate. This
exercises actual route controller/renderer, not a hardware-FPS claim."""
from pathlib import Path
import argparse,threading,http.server,json,subprocess,os,base64
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',required=True,type=Path);ap.add_argument('--from-end',action='store_true');ap.add_argument('--views',action='store_true');ap.add_argument('--candidate',choices=['v43','v44','v46'],default='v43');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
release=threading.Event();requested=threading.Event();transfers=[]
class HeldAtlas(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if self.path.split('?')[0]=='/staged-skyline-assets/skyline-atlas-full-exact.jpg':
   requested.set()
   if not release.wait(600):return self.send_error(504,'Test did not release atlas in time')
  return super().do_GET()
 def send_response(self,code,message=None):
  self.code=code;self.length=0;return super().send_response(code,message)
 def send_header(self,key,value):
  if key.lower()=='content-length':self.length=int(value)
  return super().send_header(key,value)
 def end_headers(self):
  transfers.append({'path':self.path,'status':self.code,'bytes':self.length});return super().end_headers()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),HeldAtlas);threading.Thread(target=srv.serve_forever,daemon=True).start()
out={'candidate':a.candidate,'scope':'full route from street approach' if not a.from_end else 'connector-only from previous land endpoint','steps':[],'errors':[],'failed':[],'external':[]}
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1'
entry='act34-roam-v43-staged.html'
if a.candidate in ('v44','v46'):
 entry='act34-roam-v44-stream-cull.html' if a.candidate=='v44' else 'act34-roam-v46-reversible-seam.html'
 q+='&rangeCull=v1&bankChunks=v1&hdrStream=v1'
heading=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{connectorSample,CONNECTOR_LENGTH}from'./.slice-components-f03b/connector-route.js';import{sampleF05}from'./.slice-components-f05/ferry-side-berth-f05-domain.js';console.log(JSON.stringify({length:CONNECTOR_LENGTH,heading:connectorSample(CONNECTOR_LENGTH).heading,terminalHeading:sampleF05('west',.128,0,-.13,0).heading}));"],text=True))
def save():
 out['httpTransfer']=list(transfers);(a.out/'report.json').write_text(json.dumps(out,indent=2))
def angle_diff(a,b):return abs((a-b+180)%360-180)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=browser.new_page(viewport={'width':640,'height':410});p.set_default_timeout(240000)
  p.on('pageerror',lambda e:out['errors'].append(str(e)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{srv.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{srv.server_port}/{entry}?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
   out['coldSkyline']=p.evaluate('act34Review.skylineAudit()');assert not out['coldSkyline']['stage']['ready']
   out['beforeGeo']=p.evaluate('pudongReview.resourceBudgetAudit()')
   out['connector']=p.evaluate('act34Review.auditConnectorNative()');out['terminal']=p.evaluate('act34Review.auditTerminalIntegration()');assert not out['connector']['failed'] and not out['terminal']['failed']
   out['start']=p.evaluate("s=>act34Review.roam.startLandRoam(s,'dusk')",'end' if a.from_end else 'streetApproach')
   assert requested.wait(15),'lazy atlas request missing'
   out['lookBack']=p.evaluate('act34Review.roam.look(180,0)');assert angle_diff(out['lookBack']['bearing'],out['start']['bearing']+180)<1e-5
   p.evaluate('act34Review.roam.setGuide(true)')
   for i in range(10):
    st=p.evaluate('act34Review.roam.advanceRoam(100,{},false)');out['steps'].append(st);save()
    assert angle_diff(st['bearing'],out['lookBack']['bearing'])<1e-5,st
    if st['area']=='connector' and abs(st['arc']-heading['length'])<.02:break
   out['pendingGate']=p.evaluate('act34Review.roam.state()');assert out['pendingGate']['area']=='connector' and abs(out['pendingGate']['arc']-heading['length'])<.02,out['pendingGate']
   assert out['pendingGate']['blockedMoves']==0 and not p.evaluate('act34Review.skylineAudit().stage.ready') and not release.is_set();save()
   # Manual reverse still works while the high-resolution stream is pending.
   back=(heading['heading']+180)%360
   p.evaluate('b=>act34Review.roam.look(b-act34Review.roam.state().bearing,0)',back)
   p.evaluate('act34Review.roam.setGuide(false)')
   out['pendingReverse']=p.evaluate('act34Review.roam.advanceRoam(.7,{forward:1},false)')
   assert out['pendingReverse']['area']=='connector' and out['pendingReverse']['arc']<out['pendingGate']['arc']-.2,out['pendingReverse'];save()
   p.evaluate('act34Review.roam.setGuide(true)')
   out['pendingHold']=p.evaluate('act34Review.roam.advanceRoam(2,{},false)');assert out['pendingHold']['area']=='connector' and abs(out['pendingHold']['arc']-heading['length'])<.02;save()
   if a.views:
    out['pendingView']=p.evaluate('act34Review.roam.drawRoam()');assert out['pendingView']['nativeConnectorSupported'] and abs(out['pendingView']['actualEyeHeight']-1.65)<.002
    (a.out/'pending.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")));save()
   # Release exactly one held asset. Atomic readiness must not change camera/state.
   release.set();assert p.evaluate('act34Review.prepareSkyline()')
   out['ready']=p.evaluate('act34Review.skylineAudit()');assert out['ready']['stage']['ready']
   out['afterReadyState']=p.evaluate('act34Review.roam.state()')
   for k in ('area','arc','lateral','bearing','pitch'):assert out['afterReadyState'][k]==out['pendingHold'][k],k
   save()
   out['terminalCross']=p.evaluate('act34Review.roam.advanceRoam(.15,{},false)')
   assert out['terminalCross']['area']=='terminal' and out['terminalCross']['stage']=='west' and angle_diff(out['terminalCross']['bearing'],back)<1e-5,out['terminalCross'];save()
   # User steers along actual terminal centerline opposite its local tangent;
   # the terminal turns >125 degrees from the final connector segment.
   terminalBack=(heading['terminalHeading']+180)%360
   p.evaluate('b=>act34Review.roam.look(b-act34Review.roam.state().bearing,0)',terminalBack)
   p.evaluate('act34Review.roam.setGuide(false)')
   out['reverseSeam']=p.evaluate('act34Review.roam.advanceRoam(.7,{forward:1},false)')
   assert out['reverseSeam']['area']=='connector' and angle_diff(out['reverseSeam']['bearing'],terminalBack)<1e-5,out['reverseSeam'];save()
   if a.candidate=='v46':
    # Same held movement cannot oscillate across a sharp-turn seam.
    out['heldReverse']=p.evaluate('act34Review.roam.advanceRoam(.2,{forward:1},false)')
    assert out['heldReverse']['area']=='connector' and abs(out['heldReverse']['arc']-heading['length'])<.02 and out['heldReverse']['reverseTurnHold']
    p.evaluate('b=>act34Review.roam.look(b-act34Review.roam.state().bearing,0)',back)
    out['steeredAway']=p.evaluate('act34Review.roam.advanceRoam(.4,{forward:1},false)')
    assert out['steeredAway']['area']=='connector' and out['steeredAway']['arc']<heading['length']-.2 and not out['steeredAway']['reverseTurnHold'];save()
   p.evaluate('act34Review.roam.setGuide(true)')
   out['recross']=p.evaluate('act34Review.roam.advanceRoam(2,{},false)')
   assert out['recross']['area']=='terminal' and out['recross']['stage']=='west',out['recross'];save()
   if a.views:
    out['afterView']=p.evaluate('act34Review.roam.drawRoam()');assert out['afterView']['nativeTerminalSupported'] and abs(out['afterView']['actualEyeHeight']-1.65)<.002
    (a.out/'after.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
   out['afterGeo']=p.evaluate('pudongReview.resourceBudgetAudit()')
   for key in ['meshObjects','uniqueGeometries','logicalTriangles','geometryBufferBytes']:assert out['beforeGeo'][key]==out['afterGeo'][key],key
   out['cityRequests']=[t for t in transfers if 'skyline-atlas-lod-2048.glb' in t['path'] or 'pudong-architectural-heroes-meshopt.glb' in t['path']]
   assert len(out['cityRequests'])==1 and out['ready']['stage']['source']=='separate-atlas'
   assert not out['errors'] and not out['failed'] and not out['external']
   out['qualified']=True
  finally:release.set();save();p.close()
  browser.close()
finally:release.set();srv.shutdown();save()
