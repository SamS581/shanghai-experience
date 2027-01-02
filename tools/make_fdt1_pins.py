"""Generate lightweight exact runtime manifest from source-native atlas proof.
No heavy geometry or photo payload belongs in GitHub."""
import argparse,json,hashlib
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('atlas',type=Path);p.add_argument('native_pins',type=Path);p.add_argument('output',type=Path)
a=p.parse_args()
r=json.loads((a.atlas/'atlas.json').read_text())
d={row['id']:row['matches'][0]['normalMode'] for row in json.loads(a.native_pins.read_text()) if len(row['matches'])==1}
pins={k:r[k] for k in ('schema','nativeSourceSceneSha256','sourceFrame','atlas','views','sourceReceiverIds','sourceReceivers')}
assert len(d)==14
for q in pins['sourceReceivers']:
 q['normalMode']=d[q['id']]
 assert q['normalMode'] in ('normalize','raw-direct')
for k in ('geometry','transport'):
 q=pins['atlas'][k];data=(a.atlas/q['name']).read_bytes()
 assert hashlib.sha256(data).hexdigest()==q['sha256'] and len(data)==q['bytes']
assert pins['atlas']['tileWidth']==384 and pins['atlas']['tileHeight']==192
a.output.parent.mkdir(exist_ok=True,parents=True);a.output.write_text(json.dumps(pins,indent=2)+'\n')
