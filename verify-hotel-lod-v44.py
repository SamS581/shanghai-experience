"""One real optional V44 WebGL page. Run only with explicit browser slot."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
import argparse,base64,os,threading,http.server,json,time
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--native-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&hotelLOD=review'
out={'frames':[],'errors':[],'failed':[],'external':[]}
def save(): (a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(x-y);return {'pixels':len(x)*len(x[0]),'maeRGBChannel8Bit':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool(np.array_equal(x,y))}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v44-hotel-lod-review.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000)
   p.wait_for_load_state('networkidle')
   out['hotelBoot']=p.evaluate('act34HotelLOD.status()');save();print('HOTEL BOOT',out['hotelBoot'],flush=True)
   assert out['hotelBoot']['error'] is None and out['hotelBoot']['controller']['activeTriangles']==398523
   out['originalRoute']=p.evaluate('()=>{act34HotelLOD.setPolicy("original");return {nanjing:act34Review.nanjingAudit(),connector:act34Review.auditConnectorNative(),terminal:act34Review.auditTerminalIntegration()}}')
   out['nearRoute']=p.evaluate('()=>{act34HotelLOD.setPolicy("near");return {nanjing:act34Review.nanjingAudit(),connector:act34Review.auditConnectorNative(),terminal:act34Review.auditTerminalIntegration()}}')
   assert out['originalRoute']==out['nearRoute']
   assert not out['nearRoute']['nanjing']['fail'] and not out['nearRoute']['connector']['failed'] and not out['nearRoute']['terminal']['failed']
   save()
   if a.native_only:return_value=True
   else:
    def shot(label,policy,pose):
     p.evaluate('m=>act34HotelLOD.setPolicy(m)',policy)
     p.evaluate('act34Review.resetExactRange()')
     t=time.monotonic();v=p.evaluate('p=>pudongReview.drawPose(...p)',pose)
     raw=p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]");f=a.out/(label+'.png');f.write_bytes(base64.b64decode(raw))
     st=p.evaluate('act34HotelLOD.status()');out['frames'].append({'label':label,'pose':pose,'actual':v,'lod':st,'seconds':time.monotonic()-t});save();print(label,v,st['controller']['active'],flush=True);return f,st
    # exact V42 camera coordinates, same V44 source and same settled dusk capture
    p.evaluate("act34Review.select('nanjingMid','dusk')")
    near=[-118.06163622111475,-128.04055570477962,1.5380000039935093,80,4,'dusk',51,2.2]
    n0,_=shot('near-original','original',near);n1,st=shot('near-exact','near',near);assert st['controller']['active']=='near'
    out['nearPixelComparison']=image_stats(n0,n1);save()
    assert p.evaluate('act34HotelLOD.prepareFar()')
    p.evaluate("act34Review.select('nanjingMid','dusk')")
    far=[12.55,-132.59,1.65,-97.53744346725809,10,'dusk',51,2.2]
    f0,_=shot('bund-original','original',far);f1,st=shot('bund-far','auto',far);assert st['controller']['active']=='far'
    out['farPixelComparison']=image_stats(f0,f1)
    out['farTriangleDelta']=out['frames'][-2]['actual']['triangles']-out['frames'][-1]['actual']['triangles']
    out['farCallsDelta']=out['frames'][-2]['actual']['calls']-out['frames'][-1]['actual']['calls']
    out['visualStatus']='pending human inspection of actual images'
    save()
   assert not out['errors'] and not out['failed'] and not out['external'];save()
  except Exception:
   out['bootTrace']=p.evaluate('window.act34BootTrace??[]');save();raise
  finally: b.close()
finally:s.shutdown()
