"""Single exact V70 candidate browser review. Root slot approval required.
Native OFF -> explicit actual HDR capture -> lower-only ON -> exact OFF restore.
No capture on startup or per frame. Never select by metrics without visual review.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid');ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk');ap.add_argument('--region',choices=['eastRetail','all'],default='eastRetail');ap.add_argument('--heading',type=float);ap.add_argument('--pitch',type=float);ap.add_argument('--size',type=int,nargs=2,default=(640,410));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&palaceBake=review&palaceBrick=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review'
q+='&continuationLamps=review&palaceTransom=review&peaceLowerProbe=review&peaceProbeRegion='+a.region
out={'scope':'actual full native V74 root; explicit one-mode 128 HDR probe; no scene scope hiding except reflex/transients during capture','station':a.station,'mode':a.mode,'region':a.region,'errors':[],'failed':[],'external':[],'frames':[],'visualSelected':False}
def save():
 tmp=a.out/'report.json.tmp';tmp.write_text(json.dumps(out,indent=2));os.replace(tmp,a.out/'report.json')
def compare(x,y):
 aa=np.asarray(Image.open(x).convert('RGBA')).astype(np.int16);bb=np.asarray(Image.open(y).convert('RGBA')).astype(np.int16);d=np.abs(aa-bb)
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v74-peace-local-probe.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate("""()=>{const A=act34Review;return {probe:A.peaceLowerProbeAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit()};}""")
   pr=out['native']['probe'];assert not pr['active'] and not pr['error'] and pr['sourceTriangles']==1190 and pr['upperTriangles']==1008 and pr['lowerTriangles']==(24 if a.region=='eastRetail' else 182)
   assert not out['native']['connector']['failed'] and not out['native']['terminal']['failed'] and not out['native']['nanjing']['fail'];save()
   assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
   coords=p.evaluate('s=>act34Review.landStations[s]',a.station);look=coords[3:5]
   if a.heading is not None:look[0]=a.heading
   if a.pitch is not None:look[1]=a.pitch
   out['cameraEN']=coords[:3];out['look']=look
   p.evaluate("""()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(12);A.setPalaceBake(true);A.setPalaceBrick(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);}""")
   for name,on in [('off',False),('on',True),('restore',False)]:
    if name=='on':
     t=time.monotonic();out['actualCapture']=p.evaluate('mode=>act34Review.capturePeaceLowerProbe(mode)',a.mode);out['actualCaptureWallSeconds']=time.monotonic()-t;save()
     if not out['actualCapture']['success']:raise RuntimeError('Actual native HDR capture failed closed: '+str(out['actualCapture']))
    row=p.evaluate("""([s,m,look,on])=>{const A=act34Review;A.setPeaceLowerProbe(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,probe:A.peaceLowerProbeAudit(),resource:pudongReview.resourceBudgetAudit()};}""",[a.station,a.mode,look,on])
    assert abs(row['view']['eyeHeight']-1.65)<.002
    assert row['probe']['active']==on and row['probe']['sourceGeometryUnchanged'] and row['probe']['upperUsesOriginalMaterial']
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['variant']=name;row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    if name!='off':row['difference']=compare(a.out/'off.png',img)
    if name=='restore':assert row['difference']['exact']
    out['frames'].append(row);save();print('V74 PEACE GLASS',name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   assert out['frames'][0]['view']['camera']==out['frames'][1]['view']['camera']==out['frames'][2]['view']['camera']
   assert (out['frames'][0]['view']['triangles'],out['frames'][0]['view']['calls'])==(out['frames'][-1]['view']['triangles'],out['frames'][-1]['view']['calls'])
   out['actualPairQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
