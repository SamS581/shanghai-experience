"""Offline r188 native textured cubemap capture; requires a granted browser slot.
Do not enable runtime reflection until orientation and visibility/depth gates pass.
One probe/mood per run. Uses separately compiled V46 capture diagnostic.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,math
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--kind',choices=['peace','palace'],default='palace')
ap.add_argument('--index',type=int,default=0)
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--size',type=int,choices=[256,512],default=512)
ap.add_argument('--raw',action='store_true',help='Save lossless native HalfFloat GL faces as private source master')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
plan=json.load(open('reference/native-storefront-probe-plan-v1.json'))
if (a.kind,a.index,a.mode)!=('palace',0,'dusk'):ap.error('First proof pinned to Palace x40 dusk; defer all other probes.')
selected=next(x for x in plan['sourceProbePlan'] if x['kind']==a.kind)['selected'][a.index];anchor=selected['anchor']
witness=json.load(open('reference/native-storefront-probe-palace-witness-v1.json'));assert witness['anchor']==anchor and witness['sourceSpan']==selected['sourceSpan']
def inspect_cube_color_depth(rgbe,depth):
 # Real browser raster texture bytes; tone map only for this diagnostic
 # contact sheet, not in stored radiance. Flip GL rows for conventional PNG.
 n=a.size;pixels=np.frombuffer(rgbe,np.uint8).reshape(6,n,n,4)
 rgb=pixels[:,:,:,:3].astype(np.float32)*np.exp2(pixels[:,:,:,3:].astype(np.float32)-136)
 rgb[pixels[:,:,:,3]==0]=0
 # Neutral simple Reinhard inspection; not the production camera tone mapper.
 display=np.clip(np.power(rgb/(1+rgb),1/2.2)*255,0,255).astype(np.uint8)
 d=np.frombuffer(depth,np.uint8).reshape(6,n,n,4).astype(np.int32)
 metres=(d[:,:,:,0]*65536+d[:,:,:,1]*256+d[:,:,:,2])/1000.
 mask=(d[:,:,:,3]==255)
 labels=['+X','-X','+Y','-Y','+Z','-Z']
 sheet=Image.new('RGB',(3*n,4*(n+24)),(16,16,16));draw=ImageDraw.Draw(sheet)
 for face in range(6):
  col=face%3;row=face//3
  p=(col*n,row*(n+24));draw.text((p[0]+4,p[1]+4),labels[face]+' native HDR (inspection tone map)',fill='white')
  sheet.paste(Image.fromarray(display[face,::-1]),(p[0],p[1]+24))
  p=(col*n,(row+2)*(n+24));draw.text((p[0]+4,p[1]+4),labels[face]+' radial depth 0–160m',fill='white')
  vis=np.clip(np.log1p(metres[face])/math.log1p(160)*255,0,255).astype(np.uint8);vis[~mask[face]]=0
  sheet.paste(Image.fromarray(vis[::-1]).convert('RGB'),(p[0],p[1]+24))
 sheet.save(a.out/'native-probe-contact.png')
 comparisons=[]
 for c in witness['witnessChecks'][str(n)]:
  f,x,y=c['face'],c['x'],c['y'];got=float(metres[f,y,x]) if mask[f,y,x] else None
  err=abs(got-c['expectedDepthM']) if got is not None else None
  comparisons.append({**c,'actualDepthM':got,'absoluteErrorM':err,'within35cm':err is not None and err<=.35})
 return {'checks':comparisons,'passCount':sum(x['within35cm'] for x in comparisons),'count':len(comparisons),'gate':all(x['within35cm'] for x in comparisons),'limits':'Source-only first opaque rays vs actual full-scene native written depth. Full scene occlusion can legitimately invalidate samples and must fallback. Actual color quality/PMREM parity not established.'}
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&captureNativeProbe=v1'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
out={'sourcePlan':selected,'sourceKind':a.kind,'mode':a.mode,'size':a.size,'errors':[],'failed':[],'external':[],'captured':False,'selected':False}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)))
  p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url))
  p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v46-native-probe-capture.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.captureNativeStorefrontProbe',timeout=180000)
   p.wait_for_load_state('networkidle');save()
   c=p.evaluate('opts=>captureNativeStorefrontProbe(opts)',{'anchor':anchor,'size':a.size,'mode':a.mode,'includeRaw':a.raw})
   out['audit']=c['audit'];raw=base64.b64decode(c['encoded']);assert len(raw)==6*a.size*a.size*4
   (a.out/'native.rgbe').write_bytes(raw);out['bytes']=len(raw);out['sha256']=hashlib.sha256(raw).hexdigest()
   if c['depth'] is not None:
    depth=base64.b64decode(c['depth']);assert len(depth)==6*a.size*a.size*4
    (a.out/'native-depth.rgba8').write_bytes(depth);out['depthBytes']=len(depth);out['depthSHA256']=hashlib.sha256(depth).hexdigest();out['sourceDepthWitness']=inspect_cube_color_depth(raw,depth)
   else:out['sourceDepthWitness']={'gate':False,'error':c['audit'].get('depthError','Missing depth'), 'limits':'Color-only capture; no visibility or material selection.'}
   if a.raw:
    out['masterFaces']=[]
    for i,face in enumerate(c['raw']):
     raw=base64.b64decode(face);assert len(raw)==a.size*a.size*8;name=f'face-{i}.rgba16f'
     (a.out/name).write_bytes(raw);out['masterFaces'].append({'path':name,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest()})
   assert not out['errors'] and not out['failed'] and not out['external']
   out['captured']=True;save();print('Actual capture written; orientation/PMREM/visibility/translated proof REQUIRED',flush=True)
  finally:save();p.close()
  b.close()
finally:s.shutdown()
