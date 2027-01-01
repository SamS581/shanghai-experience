"""Reproduce the offline material bundle from versioned Poly Haven sources."""
from pathlib import Path
import base64, concurrent.futures, hashlib, json, subprocess
root=Path(__file__).parent
manifest=json.loads((root/'sources.json').read_text())
cache=root/'cache'
cache.mkdir(exist_ok=True)
def fetch(pair):
    key,item=pair
    path=cache/(key+'.jpg')
    if not path.exists():
        data=subprocess.check_output(['curl','-fLsS','--max-time','60','--retry','2',
            '-A','Shanghai-Dusk-to-Neon/0.3 (student visual study)',item['url']])
    else:
        data=path.read_bytes()
    if len(data)!=item['size'] or hashlib.md5(data).hexdigest()!=item['md5']:
        raise ValueError(f'Unexpected asset bytes for {key}')
    if not path.exists():
        path.write_bytes(data)
    px='512' if key.endswith('Rough') else '1024'
    quality='83' if key.endswith('Diffuse') else '76'
    contents=subprocess.check_output(['convert',str(path),'-resize',px+'x'+px,
        '-strip','-quality',quality,'webp:-'])
    print(key,len(contents),flush=True)
    return key,'data:image/webp;base64,'+base64.b64encode(contents).decode()
with concurrent.futures.ThreadPoolExecutor(4) as pool:
    maps=dict(pool.map(fetch,manifest.items()))
(root/'maps.js').write_text('export default '+json.dumps(maps)+'\n')
