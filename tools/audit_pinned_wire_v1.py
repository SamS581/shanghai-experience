from pathlib import Path
import json, hashlib, collections
root=Path('../dusk-combined');manifest=json.load(open(root/'reference/texture-source-sharing-v1-verified.json'))
report={}
for v in ('v39-full','v42-full'):
 d=json.load(open(root/'private-review'/v/'report.json')); bypath={r['path'].split('?')[0].lstrip('/'):r['contentLength'] for r in d['httpTransfer'] if r['status']==200}
 groups=collections.defaultdict(list)
 for e in manifest:
  p=root/e['path'];data=p.read_bytes()
  assert len(data)==e['bytes'] and hashlib.sha256(data).hexdigest()==e['sha256']
  groups[e['sha256']].append(e)
 pairs=[]; savings=0
 for h,es in groups.items():
  observed=[e for e in es if e['path'] in bypath]
  for e in observed: assert e['bytes']==bypath[e['path']]
  if len(observed)>1:
   save=sum(e['bytes'] for e in observed[1:]);savings+=save;pairs.append({'sha256':h,'observedAliases':[e['path'] for e in observed],'declaredDuplicateBytes':save})
 hdr=[dict(path=k,bytes=n) for k,n in bypath.items() if k.startswith('private-assets/lighting-v30/derived/') and k.endswith('.hdr')]
 # Actual V39 & V42 boot mode is dusk. Day/night probes are noncurrent only,
 # but currently eagerly converted and need new mode-ready staging before deferral.
 report[v]={'actualDeclaredBytes':d['httpTransferDeclaredBytes'],'requestRecords':len(d['httpTransfer']),'manifestEntries':len(manifest),'uniqueManifestHashes':len(groups),'duplicateManifestBytes':savings,'duplicateGroups':pairs,'nonCurrentHDRs':[x for x in hdr if any(m+'-relative.hdr' in x['path'] for m in ['day','night'])],'potentialNonCurrentHDRBytes':sum(x['bytes'] for x in hdr if any(m+'-relative.hdr' in x['path'] for m in ['day','night'])),'actualTopAssets':sorted([dict(path=k,bytes=n) for k,n in bypath.items()],key=lambda x:-x['bytes'])[:18]}
Path('pinned-wire-v1-native-audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({v:{k:x[k] for k in ['actualDeclaredBytes','requestRecords','manifestEntries','uniqueManifestHashes','duplicateManifestBytes','potentialNonCurrentHDRBytes']} for v,x in report.items()},indent=2))

