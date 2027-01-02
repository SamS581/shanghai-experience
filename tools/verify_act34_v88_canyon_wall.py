"""Actual matched UCF1 field viewer: independent optional source-bound local
hemisphere replacement. No global scene sky/skyline or geometry modification."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid')
ap.add_argument('--heading',type=float,default=260)
ap.add_argument('--pitch',type=float,default=4)
ap.add_argument('--size',type=int,nargs=2,default=(480,308))
ap.add_argument('--gain',type=float,default=1.1)
ap.add_argument('--replace',type=float,default=.5)
ap.add_argument('--floor',type=float,default=0.);ap.add_argument('--restore',action='store_true')
ap.add_argument('--scope',choices=['all','west-local'],default='all')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&palaceBake=review&palaceBrick=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&streetCanyon=review'
out={'scope':a.scope,'scopeNote':'Actual matched native west-local with local heritage, source roadway and planar receiver; excludes far city' if a.scope=='west-local' else 'Actual matched full root staged skyline proxy; all source geometry constant','mode':'dusk','station':a.station,'heading':a.heading,'pitch':a.pitch,'gain':a.gain,'replace':a.replace,'floorAmount':a.floor,'errors':[],'failed':[],'external':[],'frames':[],'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v88-canyon-wall.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
   n=p.evaluate("""()=>{const A=act34Review;return {nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),canyon:A.streetCanyonAudit()}}""")
   assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed'] and n['canyon']['requested']
   assert not out['errors'] and not out['failed'] and not out['external'];out['native']=n;out['nativeQualified']=True;save()
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)','dusk')
   prep=p.evaluate("""([gain,replace,floor])=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(12);A.setPalaceBake(true);A.setPalaceBrick(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);return A.prepareStreetCanyon(gain,replace,floor)}""",[a.gain,a.replace,a.floor])
   assert prep['sourceMaterials']>0 and prep['fieldProbes']==1404 and not prep['enabled'] and prep['drawCallsAdded']==0;out['prep']=prep;save()
   if a.scope=='west-local':
    out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','source mapped inland Nanjing context reviewed'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture)||/facade|context|terminus|retail|jialing/i.test(o.name);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   for name,on in [('off',False),('on',True)]+([('restore',False)] if a.restore else []):
    out['runningVariant']=name;save();begin=time.monotonic()
    row=p.evaluate("""([station,look,on])=>{const A=act34Review;A.setStreetCanyon(on);A.resetExactRange();const view=A.select(station,'dusk',.35,look);return {view,canyon:A.streetCanyonAudit(),reflection:A.nanjingReflection35Audit(),sky:A.skylineAudit()};}""",[a.station,[a.heading,a.pitch],on])
    row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});assert abs(row['view']['eyeHeight']-1.65)<.002 and row['canyon']['review']['active']==on
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    if name!='off':
     d=np.abs(np.asarray(Image.open(a.out/'off.png').convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())}
    if name=='restore':assert row['difference']['exact']
    out['frames'].append(row);save();print('V88',name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   out['actualPairQualified']=True;out['runningVariant']=None;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
