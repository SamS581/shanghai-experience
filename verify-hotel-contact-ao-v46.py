"""One real optional V46 A/B page, only with assigned browser slot."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
import argparse,base64,os,threading,http.server,json,time
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--one',action='store_true');ap.add_argument('--shared-lighting',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&hotelContactAO=review'
if a.shared_lighting:q+='&lighting45=review'
out={'frames':[],'errors':[],'failed':[],'external':[],'sharedLighting':a.shared_lighting}
def save(): (a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(x-y);return {'pixels':len(x)*len(x[0]),'maeRGBChannel8Bit':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool(np.array_equal(x,y))}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v46-hotel-contact-ao-review.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000)
   p.wait_for_load_state('networkidle')
   out['hotelBoot']=p.evaluate('act34HotelContactAO.status()');save();print('AO BOOT',out['hotelBoot'],flush=True)
   c=out['hotelBoot']['controller'];assert out['hotelBoot']['error'] is None and not out['hotelBoot']['screenAOActive'] and c['sourcePin']=='24ead323cb5b20670295e78dcddbd804a00189bd' and c['variants']==['original']*3 and c['bytes']==320844 and c['strength']==0 and c['geometryIdentity'] and c['materialIdentity']
   # Same fixed camera path, source lights and time. No screen AO.
   p.evaluate("act34Review.select('nanjingMid','dusk')")
   def shot(label,strength,pose,restore=False):
    if restore:p.evaluate('act34HotelContactAO.restore()')
    else:p.evaluate('x=>act34HotelContactAO.setStrength(x)',strength)
    p.evaluate('act34Review.resetExactRange()')
    t=time.monotonic();v=p.evaluate('p=>pudongReview.drawPose(...p)',pose)
    raw=p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]");f=a.out/(label+'.png');f.write_bytes(base64.b64decode(raw))
    st=p.evaluate('act34HotelContactAO.status()');assert not st['screenAOActive'];out['frames'].append({'label':label,'pose':pose,'actual':v,'ao':st,'seconds':time.monotonic()-t});save();print(label,v,flush=True);return f,v
   poses={'mid':[-118.06163622111475,-128.04055570477962,1.5380000039935093,80,4,'dusk',51,2.2]}
   if not a.one:poses['close-contact']=[-118.06163622111475,-128.04055570477962,1.5380000039935093,-10,8,'dusk',51,2.2]
   out['comparisons']=[]
   for n,pose in poses.items():
    f0,v0=shot(n+'-zero',0,pose);f1,v1=shot(n+'-local-ao',.65,pose);assert v0['camera']==v1['camera'] and v0['triangles']==v1['triangles'] and v0['calls']==v1['calls']
    out['comparisons'].append({'name':n,'pixelStats':image_stats(f0,f1),'sameGeometryCounters':True});save()
   n=list(poses)[-1];f2,v2=shot(n+'-restored-source',0,poses[n],restore=True);out['zeroVsUnmodifiedSource']=image_stats(a.out/(n+'-zero.png'),f2)
   out['visualStatus']='pending inspection';save();assert not out['errors'] and not out['failed'] and not out['external']
  except Exception:
   out['bootTrace']=p.evaluate('window.act34BootTrace??[]');save();raise
  finally:b.close()
finally:s.shutdown()
