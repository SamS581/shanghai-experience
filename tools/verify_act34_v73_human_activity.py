# V73 exact fresh-boot V69-vs-human-activity/mid-layer candidate. One page at a time.
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid')
ap.add_argument('--heading',type=float,default=260)
ap.add_argument('--pitch',type=float,default=4)
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--variant',choices=['native','candidate','both'],default='both')
ap.add_argument('--inland-lod',action='store_true')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&palaceBake=review&palaceBrick=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review'
q+='&approachPeople=v61&nearDensity=v65&farNativeLOD=v64&continuationReflect=review&continuationLamps=review&palaceTransom=review'
if a.inland_lod:q+='&inlandLOD=review'
out={'scope':'actual full root fresh construction-time distribution', 'station':a.station,'heading':a.heading,'pitch':a.pitch,'mode':a.mode,'size':a.size,'inlandLOD':a.inland_lod,'frames':[],'errors':[],'failed':[],'external':[],'nativeQualified':False,'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  variants=['native','candidate'] if a.variant=='both' else [a.variant]
  for name in variants:
   candidate=name=='candidate';out['runningVariant']=name;save()
   p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
   requested=[]
   p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
   p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
   p.on('request',lambda r:requested.append(r.url));p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
   try:
    begin=time.monotonic();url=f'http://127.0.0.1:{s.server_port}/act34-roam-v73-human-activity.html?{q}'+('&humanLook=v70&midLife=v70' if candidate else '')
    p.goto(url,wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
    n=p.evaluate('''()=>{const A=act34Review;return {street:A.streetLifeAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),retail61:A.no61RetailAudit(),terminus:A.terminusLODAudit(),inlandLOD:A.inlandLODAudit()}}''')
    assert n['street']['near']['nearDensityV65'] and n['street']['near']['nearHumanLookV70']==candidate and n['street']['far']['midDensityV70']==candidate and n['street']['near']['nativePhoneProps']==int(candidate) and n['street']['near']['nativeToteProps']==2*int(candidate)
    assert n['street']['far']['nativeLODEnabled'] and n['street']['far']['nativeLODLoadError'] is None
    assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed']
    assert n['retail61']['requested'] and not n['retail61']['error'] and n['terminus']['verified']
    assert not a.inland_lod or n['inlandLOD']['verified'] and n['inlandLOD']['lod']['atlasReady']
    assert sum('far-v64-indices.json' in u for u in requested)==1
    out['nativeQualified']=True;out['lastNative']=n;save()
    assert p.evaluate('act34Review.prepareSkyline()');p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
    row=p.evaluate('''([s,m,look,inlandLOD])=>{const A=act34Review;A.setFinish56(true);A.setContinuationReflection(true);A.setContinuationLamps(false);A.setPalaceTransom(false);A.setPalaceGain(12);A.setPalaceBake(true);A.setPalaceBrick(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setNo61Retail(true);A.setJialing(true);A.setTerminusContext(true);A.setTerminusLOD('far');A.setInland(true);if(inlandLOD)A.setInlandLOD(true);A.setWestDuskSky(true);A.setStreetLife(true);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,street:A.streetLifeAudit(),snapshot:A.streetLifeSnapshot(),north:A.northFrontAudit(),inlandLOD:A.inlandLODAudit(),retail61:A.no61RetailAudit(),jialing:A.jialingAudit(),sky:A.westDuskSkyAudit(),terminus:A.terminusLODAudit()}}''',[a.station,a.mode,[a.heading,a.pitch],a.inland_lod])
    row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin,'indexPackRequests':sum('far-v64-indices.json' in u for u in requested)})
    assert row['street']['near']['nearDensityV65'] and row['street']['far']['nativeLODEnabled'] and row['street']['near']['nearHumanLookV70']==candidate and row['street']['far']['midDensityV70']==candidate
    assert abs(row['view']['eyeHeight']-1.65)<.002
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    out['frames'].append(row);save();print('V73 FRAME',name,row['view']['triangles'],row['view']['calls'],row['street']['near']['visibleActors'],row['street']['far']['visibleAdditionalTriangles'],flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   finally:p.close()
  b.close()
 if len(out['frames'])==2:
  x=np.array(Image.open(a.out/'native.png').convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/'candidate.png').convert('RGB')).astype(np.int16);d=np.abs(x-y)
  out['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())};out['actualPairQualified']=True
 else:out['actualSingleQualified']=True
 out['runningVariant']=None;save()
finally:s.shutdown();save()
