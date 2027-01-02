"""Actual two optional source-native vessel changes, same pose and source root.
Local vessel-only scope is not verification of skyline or water reflection.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--feature',choices=['museum','ring'],default='museum')
ap.add_argument('--mode',choices=['day','dusk','night'],default='day')
ap.add_argument('--scope',choices=['vessel-local','all'],default='vessel-local')
ap.add_argument('--size',type=int,nargs=2,default=(480,308))
ap.add_argument('--restore',action='store_true')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&ferryMuseum=review&ferryRing=review'
pose={'level':'lower','x':-1.85,'z':-7.65,'progress':.35,'mode':a.mode,'target':[0,-4.9],'pitch':1} if a.feature=='museum' else {'level':'upper','x':4.42,'z':3.8,'progress':.35,'mode':a.mode,'target':[5.2,0.5],'pitch':-4}
out={'scope':a.scope,'scopeNote':'vessel, local lights/sky only, no distant geography or water/reflection claim' if a.scope=='vessel-local' else 'full native root staged proxy','feature':a.feature,'mode':a.mode,'pose':pose,'errors':[],'failed':[],'external':[],'frames':[],'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v84-ferry-museum.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   n=p.evaluate("""()=>{const A=act34Review;return {museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),terminal:A.auditTerminalIntegration()};}""");out['native']=n;save()
   assert n['museum']['requested'] and not n['museum']['error'] and n['museum']['review']['cases']==2 and n['museum']['review']['standingIntrusions']==0
   assert n['ring']['requested'] and not n['ring']['error'] and n['ring']['review']['sourceRangeUnique'] and n['ring']['review']['upperPathIntrusions']==0
   assert not n['terminal']['failed'];assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   if a.scope=='vessel-local':
    out['visibility']=p.evaluate("""()=>{const R=pudongReview;return R.scene.children.map(o=>{const keep=o.isLight||o.name==='Shanghai Ferry 11 contemporary candidate F04'||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   for name,on in [('off',False),('on',True)]+([('restore',False)] if a.restore else []):
    out['runningVariant']=name;save()
    row=p.evaluate("""([pose,feature,on])=>{const A=act34Review;A.setFerryMuseum(feature==='museum'&&on);A.setFerryRing(feature==='ring'&&on);const view=A.inspectFerryMuseum(pose);return {view,museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit()};}""",[pose,a.feature,on])
    assert abs(row['view']['actualEyeHeight']-1.65)<.002 and row['view']['nativeTerminalSupported']
    assert row['museum']['review']['enabled']==(a.feature=='museum' and on) and row['ring']['review']['enabled']==(a.feature=='ring' and on)
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['variant']=name;row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    if name!='off':
     d=np.abs(np.asarray(Image.open(a.out/'off.png').convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16))
     row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())}
    if name=='restore':assert row['difference']['exact']
    out['frames'].append(row);save();print('V84',a.feature,name,row.get('difference'),flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   out['actualPairQualified']=True;out['runningVariant']=None;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
