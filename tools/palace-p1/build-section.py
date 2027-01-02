"""Rebuild only inside the disposable P2 source restore."""
from pathlib import Path
import sys,shutil,hashlib,subprocess
r=Path(sys.argv[1]).resolve()
def edit(s,k,v):
 assert s.count(k)==1,k
 return s.replace(k,v)
folder=r/'palace-p2'
shutil.copy('section.mjs',folder)
s="""import {section,stations} from './section.mjs'
export function subScope(o,fn){
 const was=inside
 if((o.portal||o.index>=2&&o.index<=6)&&new URLSearchParams(location.search).get('palaceP2')==='1')inside=true
 try{return fn()}finally{inside=was}
}
"""+Path('native.mjs').read_text()
s=edit(s,'prior.max.x>1.8','prior.max.x>stations[5]+2.31')
s=edit(s,'prior.min.y<.21','prior.min.y<.179')
s=edit(s,'scene.add(group);','const stretch=section(group,opening.glass);scene.add(group);')
s=edit(s,'function mode(m){','function mode(m){stretch.mode(m);')
s=edit(s,'const audit={interior','const audit={stations,interior')
(folder/'native.mjs').write_text(s)
v=(r/'palace-retail-v41.js').read_text()
assert hashlib.sha256(v.encode()).hexdigest()=='fcd8e62421041774ded091c6a57dc8be48ec65bbee0ae0e2fd050ef0df42d63d'
imp="import {subScope} from './palace-p2/native.mjs'\n"
v=edit(v,'  b(bronze,x,y(.075)','  subScope(o,()=>{\n  b(bronze,x,y(.075)')
a=v.index('   glyphSign(')
b=v.index('  }else{',a)
sign=v[a:b]
v=v[:a]+v[b:]
v=edit(v,'  // Source HDR','  });if(o.omega){\n'+sign+'  }\n  // Source HDR')
(r/'retail-section.js').write_text(imp+v)
s=(r/'approach-p2.js').read_text()
if not s.startswith(imp):
 s=edit(s,'palace-retail-v41.js','retail-section.js')
 s=edit(s,'for(let k of [-1,1]){box(f,bronze,o.x+k*w*.23','subScope(o,()=>{for(let k of [-1,1]){box(f,bronze,o.x+k*w*.23')
 s=edit(s,';}box(f,peaceBase,o.x,o.lo*.5',';}});box(f,peaceBase,o.x,o.lo*.5')
 (r/'approach-p2.js').write_text(imp+s)
s=Path('native-test.mjs').read_text()
s=edit(s,'Math.abs(v.x)<1.81','(Math.abs(v.x)<1.81||slot.audit.stations.some((x,i)=>Math.abs(v.x-x)<(i===5?2.25:1.68)))')
s=edit(s,'v.y>=.21','v.y>=.179')
s=edit(s,'low-.3','low-.19')
s=edit(s,'slot.set(false);',"""for(const [i,x] of slot.audit.stations.entries()){
 for(const off of [-.82,.29,.87]){
  ray.set(new T.Vector3(x+off,1.94,2).applyMatrix4(axis),new T.Vector3(0,0,-1).transformDirection(axis))
  const hits=ray.intersectObjects([next.wgroup,group],true)
  assert.equal(hits[0].object.material.userData.heritageMaterial,'palaceGlassV37')
  const behind=hits.find(h=>h.object.material!==hits[0].object.material)
  assert.ok(behind.object.name==='Palace section'&&behind.distance<2.84)
 }
}
for(const m of group.children.filter(m=>m.name==='Palace section')){
 const p=m.geometry.attributes.position
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
  assert.ok(slot.audit.stations.some((a,k)=>Math.abs(x-a)<(k===5?2.3:1.675)&&y>=(k===5?.18:.3)&&y<2.7))
  assert.ok(z<-.1&&z>-.84)
 }
}
assert.equal(changed,10904)
slot.set(false);""")
(r/'section-test.mjs').write_text(s)
s=Path('route-gate.mjs').read_text().replace('Math.abs(v.x)<2.1','v.x>=-2.1&&v.x<=36')
(r/'section-route.mjs').write_text(s)
subprocess.run(['node_modules/.bin/esbuild','palace-p2.js','--bundle','--format=esm','--minify','--outfile=staged-dist/palace-p3.js'],cwd=r,check=True)
(r/'palace-p3.html').write_text(edit((r/'palace-p2.html').read_text(),'palace-p2.js','palace-p3.js'))
