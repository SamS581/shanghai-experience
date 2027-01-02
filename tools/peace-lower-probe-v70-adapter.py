"""Generate opt-in V70 diagnostic from exact root entry, without editing root."""
from pathlib import Path
import hashlib
p=Path('act34-roam-v70-continuation-reflect.js');raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='f71e2644ae268a28a11988d952efd8a2a2397923daa4f0203cbfe56639bf56ae'
s="import {createPeaceLowerProbe,peaceLowerProbeAnchor} from './peace-lower-probe-v70.js';\n"+raw.decode()
mark='function drawWithProbe(...args){';assert s.count(mark)==1
s=s.replace(mark,"""let peaceLocalProbe=null,peaceLocalProbeError=null,peaceLocalProbeCurrentMode=null;
function drawWithProbe(...args){peaceLocalProbeCurrentMode=args[5];peaceLocalProbe?.setMode(args[5]);""")
mark="window.act34BootTrace.push('review exposed');window.act34Review={";assert s.count(mark)==1
s=s.replace(mark,"""if(query.get('peaceLowerProbe')==='review'&&hr2b&&useHR2B){
 try{
   const grade=wgroup.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='peace').grade,region=query.get('peaceProbeRegion')==='all'?'all':'eastRetail',anchor=region==='all'?hr2b.getProbeAnchor():peaceLowerProbeAnchor(worldEN,grade,region);
   peaceLocalProbe=createPeaceLowerProbe({renderer:R.renderer,scene,group:wgroup,worldEN,anchor,grade,region,hidden:[R.water,mirror,traffic.group,people.group,streetLife?.group,ferryPassengers?.group,riverTraffic?.group,modernWake?.group,ribbon,ferry?.vessel]});
   if(peaceLocalProbeCurrentMode)peaceLocalProbe.setMode(peaceLocalProbeCurrentMode);
   window.addEventListener('beforeunload',()=>peaceLocalProbe?.dispose(),{once:true});
 }catch(e){peaceLocalProbeError=String(e);console.warn('Optional lower Peace local reflection unavailable; native fallback preserved',e);}
}
"""+mark+"""peaceLowerProbeAudit:()=>peaceLocalProbe?.audit()??{active:false,error:peaceLocalProbeError},setPeaceLowerProbe:on=>peaceLocalProbe?.setEnabled(on)??false,capturePeaceLowerProbe:mode=>{if(!peaceLocalProbe||mode!==peaceLocalProbeCurrentMode)throw Error('Actual selected Peace mood must be rendered first');return peaceLocalProbe.capture(mode);},""")
Path('act34-roam-v70-lower-probe.js').write_text(s)
html=Path('act34-roam-v70-continuation-reflect.html').read_text();assert 'act34-roam-v70-continuation-reflect.js' in html
Path('act34-roam-v70-lower-probe.html').write_text(html.replace('act34-roam-v70-continuation-reflect.js','act34-roam-v70-lower-probe.js'))
