"""Actual single source face; only after exclusive browser slot.
Each stage and completed face is written atomically, before starting another.
No missing faces, no full-cube/PMREM claims, no material selection.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--face',type=int,choices=[4,0],default=4)
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
plan=json.load(open('reference/native-storefront-probe-palace-witness-v1.json'));n=512
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&rangeCull=v1&bankChunks=v1&hdrStream=v1&captureNativeFace=v1'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
out={'source':'V46 b6bed052','mode':'dusk','anchor':plan['anchor'],'sourceSpan':plan['sourceSpan'],'size':n,'face':a.face,'stages':[],'errors':[],'failed':[],'external':[],'captured':False,'selected':False}
def write(name,data):
 tmp=a.out/(name+'.tmp');tmp.write_bytes(data);os.replace(tmp,a.out/name)
 return {'path':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
def save():write('report.json',(json.dumps(out,indent=2)+'\n').encode())
def stage(name,fn):
 out['runningStage']=name;save();begin=time.monotonic();result=fn()
 out['stages'].append({'name':name,'elapsedSeconds':time.monotonic()-begin,'result':result});out['runningStage']=None;save();return result
save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   def boot():
    p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v46-native-probe-face.html?{q}',wait_until='domcontentloaded')
    p.wait_for_function('!!window.captureNativeStorefrontFace',timeout=180000);p.wait_for_load_state('networkidle');return True
   stage('boot',boot);stage('resources',lambda:p.evaluate("nativeFaceStage('resources')"));mode=stage('mode',lambda:p.evaluate("nativeFaceStage('mode')"));assert mode['pose']['viewerRasterSkipped'] and mode['pose']['exactSourceTextureEager']
   out['runningStage']='face';save();begin=time.monotonic();c=p.evaluate('opts=>captureNativeStorefrontFace(opts)',{'face':a.face,'size':n})
   color=base64.b64decode(c['encoded']);raw=base64.b64decode(c['raw']);assert len(color)==n*n*4 and len(raw)==n*n*8
   out['color']=write(f'face-{a.face}.rgbe',color);out['raw']=write(f'face-{a.face}.rgba16f',raw)
   out['audit']=c['audit'];out['faceSeconds']=time.monotonic()-begin;out['runningStage']=None;out['captured']=True;save()
   rgb=np.frombuffer(color,np.uint8).reshape(n,n,4);linear=rgb[:,:,:3].astype(np.float32)*np.exp2(rgb[:,:,3:].astype(np.float32)-136);linear[rgb[:,:,3]==0]=0
   vis=np.clip(np.power(linear/(1+linear),1/2.2)*255,0,255).astype(np.uint8);Image.fromarray(vis[::-1]).save(a.out/'actual-face.png')
   if c['depth'] is not None:
    data=base64.b64decode(c['depth']);assert len(data)==n*n*4;out['depth']=write(f'face-{a.face}-depth.rgba8',data);save()
    d=np.frombuffer(data,np.uint8).reshape(n,n,4).astype(np.int32);metres=(d[:,:,0]*65536+d[:,:,1]*256+d[:,:,2])/1000.;mask=d[:,:,3]==255
    depthVis=np.clip(np.log1p(metres)/np.log1p(160)*255,0,255).astype(np.uint8);depthVis[~mask]=0;Image.fromarray(depthVis[::-1]).save(a.out/'actual-depth.png')
    checks=[]
    for w in plan['witnessChecks'][str(n)]:
     if w['face']!=a.face:continue
     x,y=w['x'],w['y'];got=float(metres[y,x]) if mask[y,x] else None;err=abs(got-w['expectedDepthM']) if got is not None else None
     checks.append({**w,'actualDepthM':got,'absoluteErrorM':err,'within35cm':err is not None and err<=.35})
    out['witness']={'count':len(checks),'passCount':sum(x['within35cm'] for x in checks),'gate':bool(checks) and all(x['within35cm'] for x in checks),'checks':checks,'limits':'Depth witness only: genuine intervening occluders invalidate support.'}
   else:out['witness']={'gate':False,'reason':c['audit'].get('depthError','Missing depth')}
   save()
   assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close()
  b.close()
finally:s.shutdown()
