"""Generate isolated PCV1 review from exact parent V75; do not modify root."""
from pathlib import Path
import hashlib
p=Path('act34-roam-v75-palace-display.js');raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='d3f240d348845de7632f24ab856dce68b726bf88fb0f684915615447830be9a6'
s="import {preparePeaceCentralVestibule} from './peace-central-vestibule-v75.js';\n"+raw.decode()
mark="function drawWithProbe(...args){";assert s.count(mark)==1
s=s.replace(mark,"let peaceVestibule=null,peaceVestibuleError=null;\n"+mark)
mark='wgroup.userData.setNanjingHotelMode?.(args[5]);';assert s.count(mark)==1
s=s.replace(mark,mark+'peaceVestibule?.setMode(args[5]);')
mark="const exactRangeCull=";assert s.count(mark)==1
s=s.replace(mark,"""if(query.get('peaceVestibule')==='review'){try{peaceVestibule=preparePeaceCentralVestibule({heritageGroup:wgroup,worldEN,enabled:false,mode:'dusk'});window.addEventListener('beforeunload',()=>peaceVestibule?.dispose(),{once:true});}catch(e){peaceVestibuleError=String(e);console.warn('Optional PCV1 unavailable; source retained',e);}}
"""+mark)
mark='window.act34Review={';assert s.count(mark)==1
s=s.replace(mark,mark+"""peaceVestibuleAudit:()=>({requested:query.get('peaceVestibule')==='review',error:peaceVestibuleError,review:peaceVestibule?.audit()??null}),setPeaceVestibule:on=>{if(!peaceVestibule||peaceVestibuleError)throw Error('Verified PCV1 unavailable');peaceVestibule.setEnabled(on);exactRangeCull?.reset();return peaceVestibule.audit();},""")
Path('act34-roam-v75-peace-vestibule.js').write_text(s)
html=Path('act34-roam-v75-palace-display.html').read_text();assert 'act34-roam-v75-palace-display.js' in html
Path('act34-roam-v75-peace-vestibule.html').write_text(html.replace('act34-roam-v75-palace-display.js','act34-roam-v75-peace-vestibule.js'))
