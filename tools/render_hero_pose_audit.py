"""Actual WebGL at the conditional camera estimates; not exact camera-calibrated rendering.
Use the same candidate-fitted physical pose for prior and architectural model.
Lens residual radial warp deliberately not applied to geometry or frames.
"""
from pathlib import Path
import argparse,threading,http.server,json,math,os
import numpy as np
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--audit',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));ap.add_argument('--variants',nargs='+',choices=['prior','architecture','ifc','local','multi','weather'],default=['prior','architecture']);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
audit=json.loads(a.audit.read_text());server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=server.serve_forever,daemon=True).start()
def config(v):
 s,u,y,yaw,pitch,roll,fmul,dx,dy,k=v['camera_fit'];ya,pi,ro=np.deg2rad([yaw,pitch,roll]);forward=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);right=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(forward,right)
 if down[1]>0:down=-down
 right,down=right*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-right*np.sin(ro)
 return dict(cameraSourceENY=v['camera_elevation_sourceENY'],rotationWorldToCamera=np.stack([right,down,forward]).tolist(),focal=v['focal_px'],centre=v['centre'],width=1200,height={2:749,3:736,4:673}[v['view']],radialUnapplied=v['radial_k'])
errors=[];results={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
  for variant in a.variants:
   p=b.new_page(viewport={'width':1200,'height':749});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
   q='meshopt&context&nightpanels&riverheroes&atmosphere&planting'+('&architecture' if variant!='prior' else '')+('&ifcpanels' if variant in ['ifc','local','multi','weather'] else '')+('&projectedcharts' if variant in ['local','multi','weather'] else '')+('&multicharts' if variant in ['multi','weather'] else '')+('&skyfit&waterstudy' if variant=='weather' else '')
   p.goto(f'http://127.0.0.1:{server.server_port}/pudong-preview.html?{q}');p.wait_for_function('!!window.pudongReview',timeout=120000)
   for v in audit['variants']['architecture']:
    c=config(v);p.set_viewport_size({'width':c['width'],'height':c['height']})
    p.evaluate('([w,h])=>{pudongReview.renderer.setSize(w,h);pudongReview.composer.setSize(w,h);pudongReview.camera.aspect=w/h;}',[c['width'],c['height']])
    key=f'{variant}-view{v["view"]}';out=p.evaluate('(c)=>pudongReview.drawPhysicalCamera(c,"night")',c);p.screenshot(path=str(a.out/(key+'.png')),timeout=180000);print(key,out,flush=True);results[key]={'camera':c,'renderer':out}
   p.close()
  b.close()
finally:
 server.shutdown();(a.out/'report.json').write_text(json.dumps({'views':results,'errors':errors},indent=2))
assert not errors and len(results)==6
