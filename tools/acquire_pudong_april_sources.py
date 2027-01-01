"""Read exact CC0 original reference photos listed in the committed register.
Photos do not belong in public source Git; restore into ignored private-assets.
This only downloads fixed public source URLs, verifies bytes and SHA-256, and
leaves geometry and lighting fit for a separate phase. Reserve views stay held out.
"""
import argparse,hashlib,json,urllib.request
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,default=Path('private-assets/pudong-20260417'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
register=Path(__file__).resolve().parents[1]/'reference/pudong-20260417-source-register.json'
for rec in json.loads(register.read_text()):
    assert rec['license']=='CC0'
    dest=a.out/rec['name']
    def valid(p):return p.exists() and p.stat().st_size==rec['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==rec['sha256']
    if not valid(dest):
        with urllib.request.urlopen(urllib.request.Request(rec['imageURL'],headers={'User-Agent':'Shanghai Dusk to Neon project; public CC0 source calibration'}),timeout=120) as resp: data=resp.read()
        if len(data)!=rec['bytes'] or hashlib.sha256(data).hexdigest()!=rec['sha256']:raise RuntimeError('Source hash mismatch '+rec['name'])
        dest.write_bytes(data)
    assert valid(dest);print(rec['role'],rec['name'],rec['bytes'],rec['sha256'])
