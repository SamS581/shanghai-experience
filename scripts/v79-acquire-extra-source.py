"""Extract the eight additional distinct pinned native models from the verified
Rocketbox v0.3.1 medium release. Run from repo root with path to the archive.
If missing, retrieve via the original V74 bootstrap documented at that checkpoint.
"""
import json,sys,hashlib,zipfile
from pathlib import Path
archive=Path(sys.argv[1]);p=json.load(open('v79-extra-source-pins.json'))
def sha(b):return hashlib.sha256(b).hexdigest()
assert sha(archive.read_bytes())==p['archiveSHA256']
out=Path('v79-extra-native-assets');out.mkdir(exist_ok=True)
with zipfile.ZipFile(archive) as z:
 for model in p['models'].values():
  b=z.read(model['file']);assert len(b)==model['bytes'] and sha(b)==model['sha256']
  (out/model['file']).write_bytes(b)
 for name in ['CREDITS.md','LICENSE-ROCKETBOX.md']:(out/name).write_bytes(z.read(name))
(out/'LICENSE-CONVERSION.md').write_bytes(Path('v74-native-assets/LICENSE-CONVERSION.md').read_bytes())
