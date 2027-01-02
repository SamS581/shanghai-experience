"""Generate V46 optional local reflection diagnostic without touching parent entry."""
from pathlib import Path
import hashlib
p=Path('act34-roam-v46-reversible-seam.js');s=p.read_bytes()
assert hashlib.sha256(s).hexdigest()=='834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7'
s="import {loadLocalFacadeReflectionTextures,installLocalFacadeReflection} from './heritage-local-reflection-v46.js';\n"+s.decode()
mark='const cornerPC1Core=';assert s.count(mark)==1
s=s.replace(mark,"""let localFacadeReflection=null,localFacadeReflectionError=null;
if(query.get('localreflection')==='v46'&&useHR2B&&hr2b){
 let localTextures=null;try{localTextures=await loadLocalFacadeReflectionTextures();
 localFacadeReflection=installLocalFacadeReflection(wgroup,localTextures,{enabled:true});
 window.addEventListener('beforeunload',()=>localFacadeReflection?.dispose(),{once:true});}catch(e){if(localTextures)for(const t of Object.values(localTextures))t.dispose();localFacadeReflectionError=String(e);console.warn('Optional local reflection fallback retained',e);}
}
"""+mark)
mark='function drawWithProbe(...args){';assert s.count(mark)==1
s=s.replace(mark,mark+'localFacadeReflection?.setMode(args[5]);')
mark='window.act34Review={';assert s.count(mark)==1
s=s.replace(mark,mark+'localFacadeReflectionAudit:()=>localFacadeReflection?.audit()??{enabled:false,error:localFacadeReflectionError},setLocalFacadeReflection:on=>localFacadeReflection?.setEnabled(on),')
Path('act34-roam-v46-local-reflection.js').write_text(s)
html=Path('act34-roam-v46-reversible-seam.html').read_text();assert 'act34-roam-v46-reversible-seam.js' in html
Path('act34-roam-v46-local-reflection.html').write_text(html.replace('act34-roam-v46-reversible-seam.js','act34-roam-v46-local-reflection.js'))
