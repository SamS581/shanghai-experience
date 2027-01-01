"""Generate exact native depth/material visibility masks at conditional source poses.
Not an exact surveyed camera, nor a rendering quality milestone. These masks
strictly constrain source color projection to actual visible 3D geometry.
"""
import argparse,json,threading,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--audit',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default='/tmp/chromium');ap.add_argument('--depth-only',action='store_true');ap.add_argument('--view',type=int,default=2);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
import numpy as np
vals=json.loads(a.audit.read_text())['variants']['architecture']
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1200,'height':749});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None)
 p.goto(f'http://127.0.0.1:{srv.server_port}/pudong-preview.html?meshopt&context&nightpanels&riverheroes&atmosphere&planting&architecture');p.wait_for_function('!!window.pudongReview',timeout=120000)
 for v in vals:
  # identical source camera formula to evaluation and render audit.
  n=v['view'];
  if a.depth_only and n!=a.view:continue
  s,u,y,yaw,pitch,roll,fmul,dx,dy,k=v['camera_fit'];ya,pi,ro=np.deg2rad([yaw,pitch,roll]);fw=np.array([np.sin(ya)*np.cos(pi),np.sin(pi),np.cos(ya)*np.cos(pi)]);right=np.array([-np.cos(ya),0,np.sin(ya)]);down=np.cross(fw,right)
  if down[1]>0:down=-down
  right,down=right*np.cos(ro)+down*np.sin(ro),down*np.cos(ro)-right*np.sin(ro)
  h={2:749,3:736,4:673}[n];c=dict(cameraSourceENY=v['camera_elevation_sourceENY'],rotationWorldToCamera=np.stack([right,down,fw]).tolist(),focal=v['focal_px'],centre=v['centre'],width=1200,height=h,radialUnapplied=v['radial_k'])
  p.set_viewport_size({'width':1200,'height':h});p.evaluate('([w,h])=>{pudongReview.renderer.setSize(w,h);pudongReview.composer.setSize(w,h);pudongReview.camera.aspect=w/h;}',[1200,h])
  p.evaluate('(c)=>pudongReview.photoDepth(c)' if a.depth_only else '(c)=>pudongReview.photoCoverage(c)',c)
  # Canvas only: no text/HUD; browser screenshots preserve the actual framebuffer.
  p.locator('canvas').screenshot(path=str(a.out/(f'view{n}-'+('depth.png' if a.depth_only else 'coverage.png'))),timeout=180000)
  (a.out/f'view{n}-camera.json').write_text(json.dumps(c,indent=2))
  print('coverage',n,flush=True)
 b.close()
srv.shutdown();assert not errors,errors
