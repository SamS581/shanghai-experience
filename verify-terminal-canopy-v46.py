"""One exact optional V46 terminal canopy actual A/B browser page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
import argparse,base64,os,threading,http.server,json,time
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&terminalCanopy=review'
out={'frames':[],'errors':[],'failed':[],'external':[],'comparisons':[]}
def save(): (a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(x-y);return {'pixels':len(x)*len(x[0]),'maeRGBChannel8Bit':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool(np.array_equal(x,y))}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v46-terminal-canopy-review.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=240000)
   p.wait_for_load_state('networkidle')
   out['boot']=p.evaluate('act34TerminalCanopy.status()');save();print('CANOPY BOOT',out['boot'],flush=True)
   c=out['boot']['controller'];assert out['boot']['error'] is None and c['state']=='baseline' and c['activeOriginalPoints']==10 and c['activeSpotlights']==0
   # Compare unchanged native root supports independently.
   p.evaluate("act34TerminalCanopy.setVariant('baseline')")
   out['baselineNative']=p.evaluate('()=>({terminal:act34Review.auditTerminalIntegration(),connector:act34Review.auditConnectorNative()})')
   p.evaluate("act34TerminalCanopy.setVariant('full')")
   out['candidateNative']=p.evaluate('()=>({terminal:act34Review.auditTerminalIntegration(),connector:act34Review.auditConnectorNative()})')
   assert out['baselineNative']==out['candidateNative'] and not out['candidateNative']['terminal']['failed'] and not out['candidateNative']['connector']['failed'];save()
   def shot(label,variant,pose):
    p.evaluate('v=>act34TerminalCanopy.setVariant(v)',variant);p.evaluate('m=>act34TerminalCanopy.setMode(m)',pose[5]);p.evaluate('act34Review.resetExactRange()')
    t=time.monotonic();v=p.evaluate('p=>pudongReview.drawPose(...p)',pose)
    f=a.out/(label+'.png');f.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    st=p.evaluate('act34TerminalCanopy.status()');out['frames'].append({'label':label,'pose':pose,'actual':v,'canopy':st,'seconds':time.monotonic()-t});save();print(label,v,st['controller']['state'],flush=True);return f,v
   def pair(name,pose,variants):
    first,v0=shot(name+'-baseline','baseline',pose)
    for var in variants:
     f1,v1=shot(name+'-'+var,var,pose);assert v0['camera']==v1['camera']
     out['comparisons'].append({'name':name,'variant':var,'pixelStats':image_stats(first,f1),'triangleDelta':v1['triangles']-v0['triangles'],'callDelta':v1['calls']-v0['calls']});save()
   # Actual source supported center path at arc0 and arc6, native eye height.
   pending=[223.70419477852664,591.4260992783112,1.4700004170072236,353.3992625459791,5,'dusk',51,2.2]
   close=[228.13831292877438,587.3839963318682,1.7960869565217393,47.64797516916676,8,'dusk',51,2.2]
   p.evaluate("act34Review.select('nanjingMid','dusk')")
   pair('pending-dusk',pending,['diffuser','full'])
   pair('close-dusk',close,['full'])
   p.evaluate("act34Review.prepareAppearanceMode('day')")
   p.evaluate("act34Review.select('nanjingMid','day')")
   day=close.copy();day[5]='day'
   pair('close-day',day,['full'])
   out['visualStatus']='pending inspection';save();assert not out['errors'] and not out['failed'] and not out['external']
  except Exception:
   out['bootTrace']=p.evaluate('window.act34BootTrace??[]');save();raise
  finally:b.close()
finally:s.shutdown()
