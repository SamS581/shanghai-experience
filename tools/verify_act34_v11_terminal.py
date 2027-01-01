"""Controlled integrated terminal review: both cameras fixed in measured EN; exact repair on/off.
Also test the actual runtime's first-person local terminal/deck state machine."""
from pathlib import Path
import argparse,threading,http.server,json,math,hashlib
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start()
results={}
stations=[
 ('eastFacade',1233.088356330537,828.638697137374,.209090909090909,220,8),
 ('eastFacadeShift',1235.1492364569494,828.8330501784063,.119090909090909,209,8)]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  for variant in ['control','repair']:
   err=[];failed=[];external=[];p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   url=f'http://127.0.0.1:{srv.server_port}/act34-roam-v11.html?terminals=f02'+('&terminalFix=off' if variant=='control' else '')
   p.goto(url);p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   r=results[variant]={'views':{},'native':p.evaluate('act34Review.auditTerminalIntegration()')};print(variant,'native',r['native']['contextOcclusion'],flush=True)
   p.evaluate("act34Review.select('terminalEast','night',1)")
   for name,e,s,dy,az,el in stations:
    r['views'][name]=p.evaluate('c=>pudongReview.drawPose(c[0],c[1],act34Review.deckY+c[2]+1.65,c[3],c[4],"night",51,0)',[e,s,dy,az,el]);p.screenshot(path=str(a.out/f'{variant}-{name}.png'),timeout=180000)
    print(variant,name,flush=True)
   if variant=='repair':
    step={}
    step['start']=p.evaluate("act34Review.roam.startTerminalRoam('west','night')")
    p.keyboard.press('g')
    step['guided']=p.evaluate("act34Review.roam.advanceRoam(43,{},true)")
    assert step['guided']['state']['stage']=='deck',step['guided']
    assert step['guided']['nativeTerminalSupported']
    step['depart']=p.evaluate('act34Review.roam.terminalDepart()');assert step['depart']
    step['mid']=p.evaluate('act34Review.roam.advanceRoam(41,{},true)');assert step['mid']['state']['stage']=='deck' and abs(step['mid']['state']['progress']-.5)<1e-5
    p.screenshot(path=str(a.out/'traversal-mid.png'),timeout=180000)
    step['arrival']=p.evaluate('act34Review.roam.advanceRoam(41.1,{},true)');assert step['arrival']['state']['stage']=='deck' and abs(step['arrival']['state']['progress']-1)<1e-6
    step['look']=p.evaluate('act34Review.roam.look(108.415- act34Review.roam.state().bearing,0)')
    step['exit']=p.evaluate('act34Review.roam.advanceRoam(19,{forward:1},true)');assert step['exit']['state']['stage']=='east',step['exit']
    # Heading remains independent while the guide follows route.
    step['east']=p.evaluate('act34Review.roam.advanceRoam(15,{},true)');assert step['east']['state']['stage']=='east' and step['east']['state']['arc']>18,step['east']
    assert step['east']['nativeTerminalSupported']
    p.screenshot(path=str(a.out/'traversal-east.png'),timeout=180000)
    p.evaluate('act34Review.roam.endLoop()');r['traversal']=step
    print('traversal',[(k,v.get('state',{}).get('stage'),v.get('state',{}).get('progress'),v.get('state',{}).get('arc')) for k,v in step.items() if isinstance(v,dict)],flush=True)
   r.update(errors=err,failedRequests=failed,externalRequests=external);assert not err and not failed and not external,(err,failed,external);p.close()
  b.close()
  diffs={}
  for name,*_ in stations:
   base=np.array(Image.open(a.out/f'control-{name}.png').convert('RGB')).astype('int16');new=np.array(Image.open(a.out/f'repair-{name}.png').convert('RGB')).astype('int16')
   delta=np.abs(new-base);diffs[name]={'changedPixelRatio8':float((delta.max(-1)>8).mean()),'rgbMAE':float(delta.mean()/255)}
  results['diffs']=diffs;print(diffs,flush=True)
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(results,indent=2))
