from pathlib import Path
import json,io,hashlib
import numpy as np
from PIL import Image
root=Path('../dusk-combined');r=json.load(open(root/'private-review/v44-stream-cull-one/report.json'))
sha=lambda b:hashlib.sha256(b).hexdigest()
out=Path('lossless-png-candidates');out.mkdir(exist_ok=True)
rows=[]
for t in r['httpTransfer']:
 p=t['path'].split('?')[0].lstrip('/')
 if t['status']!=200 or not p.endswith('.png') or ('source' in p and '-depth' in p):continue
 raw=(root/p).read_bytes();assert len(raw)==t['contentLength'];im=Image.open(io.BytesIO(raw))
 if im.mode not in ['RGB','RGBA','L','LA'] or 'gamma' in im.info or 'srgb' in im.info:
  rows.append(dict(path=p,status='not considered: bit depth/mode/gamma metadata',mode=im.mode,infoKeys=list(im.info)));continue
 # Preserve ICC when available, preserve invisible RGB in RGBA too.
 kwargs={'lossless':True,'method':6,'exact':True}
 if 'icc_profile' in im.info:kwargs['icc_profile']=im.info['icc_profile']
 if im.mode in ['L','LA']:source=im.convert('RGB' if im.mode=='L' else 'RGBA')
 else:source=im
 mem=io.BytesIO();source.save(mem,'WEBP',**kwargs);data=mem.getvalue();got=Image.open(io.BytesIO(data)).convert(source.mode)
 assert np.array_equal(np.asarray(source),np.asarray(got))
 rec=dict(path=p,sha256=sha(raw),bytes=len(raw),mode=im.mode,dimensions=list(im.size),decodedPixelSHA256=sha(np.asarray(source).tobytes()),candidateBytes=len(data),candidateSHA256=sha(data),savingBytes=len(raw)-len(data),infoKeys=list(im.info),status='larger; preserve original encoding')
 if rec['savingBytes']>128 and len(data)<len(raw)*.99:
  path=out/(Path(p).stem+'.webp');path.write_bytes(data);rec['candidate']=str(path);rec['status']='native exact decoded pixels candidate; browser color/alpha/decode proof required'
 rows.append(rec)
Path('v44-png-lossless-native.json').write_text(json.dumps({'scope':'Exact own/private source PNG decoded pixel native comparisons only; preserve calibrated depth files and metadata; not selected until browser actual texture decode and framebuffer parity.','rows':rows},indent=2)+'\n')
print(json.dumps(rows,indent=2))

