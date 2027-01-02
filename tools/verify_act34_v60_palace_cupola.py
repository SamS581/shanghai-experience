"""Actual optional V60 Palace source-native Cupola geometry A/B. Only run with explicit
exclusive browser slot. One pair by default; --restore adds exact reverse toggle.
All root geometry/lighting/near-eye camera unchanged; no global visual quality claim.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, base64, hashlib, http.server, json, os, threading, time
from PIL import Image
import numpy as np

ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart','reveal','revealShift','crossing'],default='nanjingMid')
ap.add_argument('--pitch',type=float,default=None)
ap.add_argument('--fraction',type=float,default=.85)
ap.add_argument('--target-height',type=float,default=15.)
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--restore',action='store_true')
ap.add_argument('--native-only',action='store_true')
ap.add_argument('--scope',choices=['all','west-local'],default='all')
ap.add_argument('--gains',type=float,nargs='+',default=[24])
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
import math
source=json.load(open('reference/nanjing-hotel-approach-hn1.json'))['palace']
target=[-82.6,-118.5,32.4]
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&palaceBake=review&palaceBrick=review&cupola=review&lighting45=review'
pins=json.load(open('reference/palace-upper-light-v2-pins.json'))
for name,sz,sha in [(pins['texture'],pins['textureBytes'],pins['sha256']),(pins['uv'],pins['uvBytes'],pins['uvSHA256'])]:
 p=Path('palace-light-v2-assets')/name;data=p.read_bytes()
 assert len(data)==sz and hashlib.sha256(data).hexdigest()==sha
out={'scope':a.scope,'scopeNote':'west-local retains exact local source pavement, heritage, lights, sky and real planar receiver but excludes far city; not full-scene validation' if a.scope=='west-local' else 'full native root','station':a.station,'mode':a.mode,'targetWorldEN':target,'targetFraction':a.fraction,
     'errors':[],'failed':[],'external':[],'frames':[],'nativeQualified':False,'visualSelected':False}
transfers=[]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_response(self,code,message=None):
  self.status_code=code;self.content_length=0;return super().send_response(code,message)
 def send_header(self,k,v):
  if k.lower()=='content-length':self.content_length=int(v)
  return super().send_header(k,v)
 def end_headers(self):
  transfers.append({'path':self.path,'status':self.status_code,'bytes':self.content_length})
  return super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=s.serve_forever,daemon=True).start()
def save():
 out['transfer']=transfers;(a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 d=np.abs(np.asarray(Image.open(x).convert('RGB')).astype(np.int16)-np.asarray(Image.open(y).convert('RGB')).astype(np.int16))
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)))
  p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url))
  p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v60-palace-cupola.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('''()=>{const A=act34Review;return {cupola:A.cupolaAudit(),bake:A.palaceBakeAudit(),brick:A.palaceBrickAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),skyline:A.skylineAudit()}}''')
   n=out['native'];assert n['bake']['enabled']==False and n['bake']['targetMeshes']==3 and n['bake']['sourceTriangles']==79736 and n['bake']['unchangedGeometry']
   assert n['cupola']['baselineRestored'] and n['cupola']['suppressedNativeTriangles']==1752 and n['cupola']['candidateTriangles']==8008
   assert n['brick']['baselineRestored'] and n['brick']['sourceTriangles']==10676 and n['brick']['checkedEdges']>=32000
   assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail']
   assert not out['errors'] and not out['failed'] and not out['external']
   coords=p.evaluate('s=>act34Review.landStations[s]',a.station);de=target[0]-coords[0];ds=target[1]-coords[1];dy=target[2]-coords[2];look=[math.degrees(math.atan2(de,-ds))%360,a.pitch if a.pitch is not None else math.degrees(math.atan2(dy,math.hypot(de,ds)))];out['view']=look;out['nativeCameraEN']=coords[:3];out['nativeQualified']=True;save();print('V60 PALACE CUPOLA NATIVE BOOT',look,flush=True)
   if not a.native_only:
    if a.scope=='west-local':
     out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
    else:assert p.evaluate('act34Review.prepareSkyline()')
    p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
    for i,on in enumerate([False,True]+([False] if a.restore else [])):
     gain=24;brick=True
     enabled=gain>0
     out['runningGain']=gain;out['runningBrick']=brick;save();start=time.monotonic()
     row=p.evaluate('''([s,m,look,on,gain,brick])=>{const A=act34Review;A.setPalaceBrick(brick);A.setPalaceGain(gain);A.setPalaceBake(true);A.setCupola(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,cupola:A.cupolaAudit(),bake:A.palaceBakeAudit(),brick:A.palaceBrickAudit(),range:A.exactRangeAudit()}}''',[a.station,a.mode,look,on,gain,brick])
     row['enabled']=bool(on);row['brickEnabled']=brick;row['gain']=gain;row['softwareWallSeconds']=time.monotonic()-start
     assert row['cupola']['enabled']==on and row['cupola']['nonTargetsUnchanged'] and (on or row['cupola']['baselineRestored'])
     assert row['bake']['enabled'] and row['bake']['unchangedGeometry'] and row['bake']['normalizedGain']==(gain or 6)
     assert row['brick']['enabled']==brick and row['brick']['unchangedGeometry'] and (brick or row['brick']['baselineRestored'])
     assert abs(row['view']['eyeHeight']-1.65)<.002
     img=a.out/f'frame-{i}.png';img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     if i:row['difference']=image_stats(a.out/'frame-0.png',img)
     if i and not on:assert row['difference']['exact']
     out['frames'].append(row);out['runningGain']=None;save();print('V60 PALACE CUPOLA FRAME',i,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    if a.restore:assert (out['frames'][0]['view']['triangles'],out['frames'][0]['view']['calls'])==(out['frames'][-1]['view']['triangles'],out['frames'][-1]['view']['calls'])
    # Candidate must affect actual image to pass; perceptual selection remains separate.
    assert not out['frames'][1]['difference']['exact']
    out['actualPairQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
