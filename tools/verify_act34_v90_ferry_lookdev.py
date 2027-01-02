"""V90 optional FCV1 real browser A/B, root only. No browser invoked by author.
Keep FC1, FRo1, FR1 active in all variants; compare only FCV1. Full scope
retains real city/river; vessel-local scope is not exterior proof.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--mode',choices=['day','dusk','night'],default='day');ap.add_argument('--scope',choices=['vessel-local','all'],default='vessel-local');ap.add_argument('--pose',choices=['lower','upper','roof','both'],default='both');ap.add_argument('--size',type=int,nargs=2,default=(480,308));ap.add_argument('--museum',action='store_true');ap.add_argument('--reflection',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
if a.reflection and a.scope!='all':ap.error('Reflection proof requires --scope all; no city reflection claim in local scope')
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&ferryCabin=review'
poses={'lower':{'level':'lower','x':-1.85,'z':-7.65,'progress':.35,'mode':a.mode,'target':[-4.0,-3.0],'pitch':-4},'upper':{'level':'upper','x':0,'z':-2.0,'progress':.35,'mode':a.mode,'target':[2.9,4.0],'pitch':2},'roof':{'level':'upper','x':0,'z':-2.0,'progress':.35,'mode':a.mode,'target':[0,4],'pitch':42}};selected=['lower','upper'] if a.pose=='both' else [a.pose]
out={'scope':a.scope,'scopeNote':'vessel + local sky/lights; intentionally no distant city/river, no reflection claim' if a.scope=='vessel-local' else 'full native root staged/full skyline; actual city/river retain visibility, cube capture explicitly omits recursive reflectors and native glass only','museum':a.museum,'requestedReflection':a.reflection,'mode':a.mode,'poses':{k:poses[k] for k in selected},'errors':[],'failed':[],'external':[],'frames':{},'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v90-ferry-lookdev.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle');n=p.evaluate('''()=>{const A=act34Review;return {museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit(),lookdev:A.ferryCabinLookdevAudit(),terminal:A.auditTerminalIntegration()};}''');out['native']=n;save()
   assert n['lookdev']['requested'] and n['lookdev']['review'] is None
   assert n['museum']['requested'] and not n['museum']['error'] and n['museum']['review']['cases']==2 and n['museum']['review']['standingIntrusions']==0
   assert n['ring']['requested'] and not n['ring']['error'] and n['ring']['review']['sourceRangeUnique'] and n['ring']['review']['upperPathIntrusions']==0
   assert n['upholstery']['requested'] and not n['upholstery']['error'] and n['upholstery']['review']['lowerTriangles']==11040
   assert n['roof']['requested'] and not n['roof']['error'] and not n['terminal']['failed'];assert not out['errors'] and not out['failed'] and not out['external']
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   if a.scope=='all':
    p.evaluate('()=>act34Review.prepareSkyline()');out['skyline']=p.evaluate('()=>act34Review.skylineAudit()');save()
   if a.scope=='vessel-local':
    out['visibility']=p.evaluate('''()=>{const R=pudongReview;return R.scene.children.map(o=>{const keep=o.isLight||o.name==='Shanghai Ferry 11 contemporary candidate F04'||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}''');save()
   p.evaluate('''museum=>{const A=act34Review;A.setFerryMuseum(museum);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''',a.museum)
   out['prepared']=p.evaluate('museum=>act34Review.prepareFerryCabinLookdev(museum)',a.museum);assert not out['prepared']['enabled'];assert not out['prepared']['routeChanged'] and out['prepared']['geometryChanged'] is False;save()
   for name in selected:
    pose=poses[name];rows=[];out['frames'][name]=rows;baseline=None
    def render(label,on):
     out['runningVariant']=f'{name}:{label}';save();row=p.evaluate('''([pose,on])=>{const A=act34Review;A.setFerryCabinLookdev(on);const view=A.inspectFerryMuseum(pose);return {view,review:A.ferryCabinLookdevAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit()};}''',[pose,on]);assert abs(row['view']['actualEyeHeight']-1.65)<.002 and row['view']['nativeTerminalSupported'];assert row['review']['review']['enabled']==on;assert row['museum']['review']['enabled']==a.museum;assert all(row[k]['review']['enabled'] for k in ['ring','upholstery','roof']);img=a.out/(name+'-'+label+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row['variant']=label;row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
     if baseline is not None:
      d=np.abs(np.asarray(Image.open(baseline).convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())}
     rows.append(row);save();print('V90 FCV1',name,label,row.get('difference'),flush=True);assert not out['errors'] and not out['failed'] and not out['external'];return img,row
    baseline,_=render('off',False);_,row=render('on-field-clear-glass',True);assert not row['review']['review']['reflectionReady']
    if a.reflection:
     out['capture']=p.evaluate('deck=>act34Review.captureFerryCabinLookdev(deck)',pose['level']);save()
     if out['capture'].get('success'):
      _,ref=render('on-actual-cube-reflection',True);assert ref['review']['review']['reflectionReady'];out.setdefault('reflectionQualified',{})[name]=True
     else:out.setdefault('reflectionQualified',{})[name]=False
    _,restore=render('restore',False);assert restore['difference']['exact'],restore['difference'];assert not restore['review']['review']['reflectionReady']
   p.evaluate('()=>act34Review.disposeFerryCabinLookdev()');assert p.evaluate('()=>act34Review.ferryCabinLookdevAudit().review') is None
   out['actualPairQualified']=True;out['runningVariant']=None;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
