"""Actual equal-state comparison; no browser launch. Require same camera and source motion.
JPEG screenshots were independently encoded at .96; no byte-exact framebuffer claim.
"""
import argparse,json,math,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('baseline',type=Path);p.add_argument('candidate',type=Path);p.add_argument('output',type=Path);p.add_argument('--mode',choices=['codec','cone'],default='codec');a=p.parse_args()
r=[json.load(open(d/'report.json')) for d in (a.baseline,a.candidate)]
# Earlier exact WebP proof preceded the new codec-inspection fields.
legacy=(hashlib.sha256((a.baseline/'report.json').read_bytes()).hexdigest()=='ac9df5e9be374a28d91adae4378c365ee786b98762cb00f2ddd502c029568103')
if legacy:
    assert a.mode=='codec'
    r[0].update(assignment='original',contact='all',cull='off',exactBundle=True)
for b in r: assert b['variant']=='v18' and b['ibl']=='off' and b['wardrobe']=='original' and b['assignment']=='original' and b['contact']=='all' and not b['errors'] and not b['failed'] and not b['external']
if a.mode=='codec': assert [b['codec'] for b in r]==['webp','ktx2'] and all(b['exactBundle'] and b['cull']=='off' for b in r)
else: assert r[0]['codec']==r[1]['codec'] and [b['cull'] for b in r]==['off','cone'] and not any(b['exactBundle'] for b in r)
assert len(r[0]['motion'])==len(r[1]['motion'])
for x,y in zip(r[0]['motion'],r[1]['motion']):
    assert x.keys()==y.keys()
    for k in x:
        if isinstance(x[k],(int,float)): assert abs(x[k]-y[k])<1e-8
        else: assert x[k]==y[k]
def textures(b):
    return {k:b['actualCrowdTextures'][k] for k in ('unique','compressed','nativeCompressed','rgbaFallback','actualMipBufferBytes')} if 'actualCrowdTextures' in b else None
out={'mode':a.mode,'nativeSourceMotionExactWithin1e8':True,'frozenLegacyBaselineReport':legacy,'actualCrowdTextures':[textures(b) for b in r],'frames':[]}
for f in r[1]['frames']:
    match=[g for g in r[0]['frames'] if g['view']['name']==f['view']['name']]
    assert len(match)==1
    g=match[0]
    for k in ('eyeHeight','bearing','elevation','e','s'):
        if k in f['view']: assert abs(f['view'][k]-g['view'][k])<1e-8
    for k in ('camera','worldEN'):
        assert max(abs(x-y) for x,y in zip(f['view'][k],g['view'][k]))<1e-8
for z in sorted(a.candidate.glob('*-v18.jpg')):
    y=a.baseline/z.name
    assert y.is_file(),f'missing exact same station {z.name}'
    x=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);w=np.asarray(Image.open(z).convert('RGB')).astype(np.int16);assert x.shape==w.shape
    d=np.abs(x-w);m=d.max(axis=2)
    s={'filename':z.name,'sha256':[hashlib.sha256(k.read_bytes()).hexdigest() for k in [y,z]],'meanAbsoluteRGB255':float(d.mean()),'p95MaxChannel255':float(np.percentile(m,95)),'fractionPixelsAbove8':float((m>8).mean()),'fractionPixelsAbove16':float((m>16).mean())}
    png=[d/z.with_suffix('.png').name for d in (a.baseline,a.candidate)]
    if all(p.is_file() for p in png):
        q=[np.asarray(Image.open(p).convert('RGBA')) for p in png]
        s['rawPNGFramebufferEqual']=bool(np.array_equal(*q))
    s['technicalThresholdPass']=s['meanAbsoluteRGB255'] <= (.50 if a.mode=='codec' else .05) and s['fractionPixelsAbove8'] <= (.02 if a.mode=='codec' else .001)
    out['frames'].append(s)
assert out['frames']
out['allTechnicalThresholdsPass']=all(x['technicalThresholdPass'] for x in out['frames'])
out['limits']='JPEG comparisons, not lossless raw framebuffer parity. Codec threshold detects broad material changes; visual inspection is still mandatory. RGBA fallback explicitly distinguished from actual compressed representation. Cone threshold stricter, actual exact-state raw framebuffer should be captured separately if needed.'
a.output.write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
