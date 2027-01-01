"""Read-only native ray audit of thin strokes seen in V22 cargo sky.
No geometry mutation or asset selection. Match known V22 raster camera exactly.
"""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.parent.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&bootonly=1'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v22.html?{q}',wait_until='domcontentloaded',timeout=200000);p.wait_for_function('!!window.act34Review',timeout=240000)
  # Known camera from actual V22 report. Need no full render (native static scan).
  result=p.evaluate("""async() => {
   const T=await import('/node_modules/three/build/three.module.js');
   const R=pudongReview, cam=R.camera, scene=R.scene;
   cam.position.set(-558.2179886264634,1.52,-1102.9083518257983);
   cam.fov=51;cam.updateProjectionMatrix();
   const az=28.013040519635883*Math.PI/180,el=5*Math.PI/180;
   cam.lookAt(cam.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));
   scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);
   const visible=[];
   scene.traverseVisible(o=>{if(o.isMesh)visible.push(o);});
   const results=[];
   for(const [x,y] of [[66,22],[67,22],[70,22],[65,100],[64,100],[68,100],[62,155],[63,155],[64,155],[67,155],[60,155],[66,72],[62,123]]){
    const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((x+.5)/640*2-1,1-(y+.5)/410*2),cam);
    const hits=ray.intersectObjects(visible,false).slice(0,8).map(h=>({distance:h.distance,point:h.point.toArray(),faceIndex:h.faceIndex,object:h.object.name,type:h.object.type,material:Array.isArray(h.object.material)?h.object.material.map(m=>m.name):h.object.material.name,opacity:h.object.material.opacity,ancestors:[h.object.parent?.name,h.object.parent?.parent?.name],uv:h.uv?.toArray()}))
    results.push({x,y,hits});
   }
   return {camera:cam.position.toArray(),visibleMeshes:visible.length,results,scope:'Native fixed camera projection only. Does not move dynamic ferry from boot position; distant static geometry valid.'};
  }""")
  result['errors']=errors;a.out.write_text(json.dumps(result,indent=2));assert not errors
  p.close();b.close()
finally:s.shutdown()
