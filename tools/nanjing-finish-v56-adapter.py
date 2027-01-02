"""Independent reversible V56 paving review generated from exact V54.
Do not modify the source V54 entry, material or private assets."""
from pathlib import Path
import hashlib
root=Path('act34-roam-v54-peace-sampled.js')
data=root.read_bytes()
assert hashlib.sha256(data).hexdigest()=='4736395811d949db60fbdabd8b6ddd51bb567468d25017cd90d567eb578a831a'
for name,sha in [('nanjing-paving-v35.js','038e731752ef7051b94b371a65aee761b1502fbdc5bb8ce9fa01468cebe8793e'),('nanjing-reflection-v35.js','bc667ecc7b827373aafb081b57ab7a8b7fde3c31dc1bfeddbb09416ca8d0f7ab'),('nanjing-approach-v40.js','b7928a160ba7090e2811fcf39093418e8f3878ae753e6729a2c6ce184a6981b4')]:
 assert hashlib.sha256(Path(name).read_bytes()).hexdigest()==sha,name
s="import {patchNanjingFinish56} from './nanjing-paving-v56.js';\n"+data.decode()
needle="const wetFilm47=query.get('wetfilm47')==='review'&&nanjingPaving33&&nanjingReflection35?patchWetFilm47(nanjing.floor,mirror,{enabled:false}):null;"
assert s.count(needle)==1
s=s.replace(needle,needle+"""
const finish56=query.get('finish56')==='review'?(()=>{
 if(wetFilm47||pavingMode!=='v35'||query.get('nanjingreflect')!=='v35'||!nanjing||!nanjingPaving33||!nanjingReflection35)throw Error('V56 expects exact active V35 and no V47 patch');
 return patchNanjingFinish56(nanjing.floor,mirror,{enabled:false});
})():null;
""")
needle="window.act34Review={"
assert s.count(needle)==1
s=s.replace(needle,needle+"setFinish56:on=>{if(!finish56)throw Error('V56 review not enabled');finish56.setEnabled(on);return finish56.audit();},finish56Audit:()=>finish56?.audit()??null,")
Path('act34-roam-v56-paving-finish.js').write_text(s)
html=Path('act34-roam-v54-peace-sampled.html').read_text();assert html.count('act34-roam-v54-peace-sampled.js')==1
Path('act34-roam-v56-paving-finish.html').write_text(html.replace('act34-roam-v54-peace-sampled.js','act34-roam-v56-paving-finish.js'))
