#!/usr/bin/env python3
"""Actual matched in-scene stationary scan A/B; root visual slot only."""
import argparse,base64,hashlib,http.server,json,os,threading,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
Q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&inland=review&inlandLOD=review&approachPeople=v61&nearDensity=v65&farNativeLOD=v64&humanLook=v70&midLife=v70&distinctPeople=all&crowdTier=distal512&streetFlow=v79&expandedFlow=1'
def difference(a,b):
 d=np.abs(np.asarray(Image.open(a).convert('RGB')).astype(np.int16)-np.asarray(Image.open(b).convert('RGB')).astype(np.int16))
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk');ap.add_argument('--codec',choices=['source','bc7'],default='source');ap.add_argument('--alias',choices=['stationary_a','stationary_b','all'],default='all');ap.add_argument('--distance',type=int,choices=[3,8],nargs='+',default=[3,8]);ap.add_argument('--size',type=int,nargs=2,default=(480,308));ap.add_argument('--query',default=Q);ap.add_argument('--restore',action='store_true');ap.add_argument('--compare-to',type=Path,help='source-mode result directory for optional actual BC7 parity');ap.add_argument('--count',type=int,choices=[1,2],default=2);a=ap.parse_args()
 a.out.mkdir(parents=True,exist_ok=True)
 out={'scope':'actual west-local V89 source root with optional static scan overlay; native pavers, heritage, street life, continued source context and wet receiver retained; excludes distant river city','mode':a.mode,'codec':a.codec,'size':a.size,'errors':[],'failed':[],'external':[],'frames':[],'visualSelected':False}
 def save():
  t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
 class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}';save()
 try:
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
   page=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});page.set_default_timeout(240000)
   page.on('pageerror',lambda x:out['errors'].append(str(x)));page.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);page.on('requestfailed',lambda r:out['failed'].append(r.url));page.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);page.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((url,'blob:','data:')) else None)
   q=a.query+'&stationaryScans=review&stationaryCodec='+a.codec+'&stationaryCount='+str(a.count)
   page.goto(f'{url}/act34-roam-v90-hsrd-static.html?{q}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle')
   native=page.evaluate("()=>{const A=act34Review;return {scan:A.stationaryScansAudit(),old:A.streetLifeAudit(),distinct:A.distinctPeopleAudit(),nanjing:A.nanjingAudit()};}")
   out['native']=native;save()
   assert native['scan']['requested'] and not native['scan']['error'] and native['scan']['review']['plan']['valid']
   assert not native['scan']['review']['enabled'] and native['scan']['review']['stationaryCount']==a.count and not native['scan']['review']['movingPopulationChanged']
   assert native['distinct']['distinctFlow'] and not native['distinct']['error'] and native['distinct']['review']['population']>0
   assert not native['nanjing']['fail']
   if a.codec=='bc7':assert all(x['textureFormat']==36492 and x['textureColorSpace']=='srgb' for x in native['scan']['review']['actors'])
   assert not out['errors'] and not out['failed'] and not out['external']
   out['scopeVisibility']=page.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','source mapped inland Nanjing context reviewed','optional V61 Nanjing native street life','optional V74 distinct native pedestrians','optional V79 native street flow','optional V90 HSRD stationary incidental people'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   page.evaluate('async m=>{const A=act34Review;await A.prepareAppearanceMode(m);A.setInland(true);A.setInlandLOD(true);A.setStreetLife(true);A.setDistinctPeople(true);return A.select("nanjingMid",m);}',a.mode)
   aliases=['stationary_a','stationary_b'] if a.alias=='all' else [a.alias]
   if a.count==1:aliases=[x for x in aliases if x=='stationary_b']
   assert aliases
   for alias in aliases:
    for distance in a.distance:
     row=[];tag=f'{a.mode}-{alias}-{distance}m';off=None;moving=None
     for name,on in [('off',False),('on',True)]+([('restore',False)] if a.restore else []):
      result=page.evaluate("""([on,alias,distance,mode])=>{const A=act34Review;A.setStationaryScans(on);const view=A.inspectStationaryScans({alias,distance,mode,seconds:0});return {view,scan:A.stationaryScansAudit(),moving:{old:A.streetLifeSnapshot(),distinct:A.distinctPeopleSnapshot()}};}""",[on,alias,distance,a.mode])
      assert abs(result['view']['eyeHeight']-1.65)<.002 and result['scan']['review']['enabled']==on
      if moving is None:moving=result['moving']
      else:assert moving==result['moving'],'Existing moving/standing source crowd changed'
      path=a.out/(tag+'-'+name+'.png');path.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
      result.update(variant=name,alias=alias,distance=distance,file=path.name,sha256=hashlib.sha256(path.read_bytes()).hexdigest(),existingCrowdSnapshotExact=True)
      if off is None:off=path
      else:result['differenceFromOff']=difference(off,path)
      if name=='restore':assert result['differenceFromOff']['exact'],'Restored disabled state not exact'
      out['frames'].append(result);save();row.append(Image.open(path).convert('RGB'));print(tag,name,result.get('differenceFromOff'),flush=True)
     w,h=row[0].size;sheet=Image.new('RGB',(w*2,h+30),'#171b20');sheet.paste(row[0],(0,30));sheet.paste(row[1],(w,30));pen=ImageDraw.Draw(sheet);pen.text((6,7),'Existing native crowd | stationary scan disabled',fill='white');pen.text((w+6,7),'Same crowd + source-native stationary scan',fill='white');sheet.save(a.out/(tag+'-comparison.jpg'),quality=96,subsampling=0)
   if a.compare_to:
    assert a.codec=='bc7'
    old=json.loads((a.compare_to/'report.json').read_text());assert old['codec']=='source' and old['mode']==a.mode and old['size']==list(a.size)
    parity=[]
    for alias in aliases:
     for distance in a.distance:
      tag=f'{a.mode}-{alias}-{distance}m';srcOff=Image.open(a.compare_to/(tag+'-off.png')).convert('RGB');srcOn=Image.open(a.compare_to/(tag+'-on.png')).convert('RGB');cOff=Image.open(a.out/(tag+'-off.png')).convert('RGB');cOn=Image.open(a.out/(tag+'-on.png')).convert('RGB')
      f=np.asarray(srcOff,dtype=np.int16);s=np.asarray(srcOn,dtype=np.int16);g=np.asarray(cOff,dtype=np.int16);c=np.asarray(cOn,dtype=np.int16)
      assert np.array_equal(f,g),'Source vs codec baseline changed'
      visible=np.abs(s-f).max(axis=2)>2;assert visible.sum()>20
      delta=np.abs(s-c);d=delta[visible];r=dict(alias=alias,distance=distance,visibleScanPixels=int(visible.sum()),wholeFrameMAE=float(delta.mean()),scanRegionMAE=float(d.mean()),scanRegionP95MaxChannel=float(np.quantile(d.max(axis=2) if d.ndim==3 else d.max(axis=1),.95)),scanRegionOver8Fraction=float((d.max(axis=1)>8).mean()),sameDisabledFrameExact=True)
      r['passesParityPilot']=r['scanRegionMAE']<=1.5 and r['scanRegionP95MaxChannel']<=5 and r['scanRegionOver8Fraction']<=.02;parity.append(r)
    out['actualCodecParity']=parity;save();assert all(x['passesParityPilot'] for x in parity),'Optional BC7 fails actual visual parity metrics; keep native PNG'
   assert not out['errors'] and not out['failed'] and not out['external']
   page.close();b.close()
  out['actualPairQualified']=True
 finally:server.shutdown();server.server_close();save()
if __name__=='__main__':main()
