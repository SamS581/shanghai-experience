"""Rehydration guard for the older exact source runtime, not a network fetch."""
import argparse,hashlib,json
from pathlib import Path
a=argparse.ArgumentParser();a.add_argument('source_runtime',type=Path);a.add_argument('pins',type=Path);p=a.parse_args()
r=json.loads(p.pins.read_text());fail=[]
for name,sha in r['sourceRequired'].items():
 f=p.source_runtime/name
 if not f.is_file() or hashlib.sha256(f.read_bytes()).hexdigest()!=sha:fail.append(name)
assert not fail,fail
print('exact prior source pin count',len(r['sourceRequired']))
