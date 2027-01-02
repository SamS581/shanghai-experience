#!/usr/bin/env python3
"""Compose exact independent optional review adapters into a one-boot lab.
No production entry/selection changes. All input adapters and hooks fail closed.
Use actual paired rendering before qualifying any co-enabled candidate.
"""
from pathlib import Path
import argparse, hashlib
PINS = {
 'act34-roam-v89-ferry-cabin.js':'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd',
 'act34-roam-v89-peace-planar.js':'78caa581d181fa2bb1605013a0995d6feb23ce2745a9de889041c519bf75da1b',
 'act34-roam-v89-dusk-shaft.js':'a3cae27329525dcffc0c57b6007448b675c85662d0e83365af8ee56b01ca29f0',
 'act34-roam-v89-reflection-review.js':'67ed3e77eaa96210b1d223f0836a9ba57769adf5b7fb6246bfa65f89ef1e0aee',
 'act34-roam-v90-ferry-lookdev.js':'76dc7e939d2e51c6d3699eb7c0104394b03da422a0c1c69ca0b9a90292e37a20',
 'act34-roam-v89-ferry-cabin.html':'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59',
}
BASE='act34-roam-v89-ferry-cabin'
OUT='act34-roam-v90-environment-lab'
API="window.act34BootTrace.push('review exposed');window.act34Review={"
def pinned(root, name):
 data=(root/name).read_bytes()
 if hashlib.sha256(data).hexdigest()!=PINS[name]: raise ValueError(f'Exact adapter pin changed: {name}')
 return data.decode()
def once(s,old,new):
 if s.count(old)!=1: raise ValueError(f'Unique adapter hook invalid: {old[:90]}')
 return s.replace(old,new,1)
def between(s,left,right):
 if s.count(left)!=1 or s.count(right)!=1: raise ValueError(f'Invalid source boundary: {left[:90]}, {right[:90]}')
 i=s.index(left)+len(left); j=s.index(right,i)
 return s[i:j]
def compose(root):
 base=pinned(root,BASE+'.js')
 a=pinned(root,'act34-roam-v89-peace-planar.js')
 d=pinned(root,'act34-roam-v89-dusk-shaft.js')
 r=pinned(root,'act34-roam-v89-reflection-review.js')
 f=pinned(root,'act34-roam-v90-ferry-lookdev.js')
 html=pinned(root,BASE+'.html')
 # Start with exact PRP1 repair, preserving primary/aux camera identity, scope,
 # strict stale camera check and UCF/retail ownership guards.
 imports=[
  "import {prepareFerryCabinLookdev} from './ferry-cabin-lookdev-v1.js';",
  "import {attachPalaceDuskShaftV1} from './palace-dusk-shaft-v1.js';",
  "import {installReflectionFootprintV89} from './reflection-footprint-v89.js';",
 ]
 for text, src in zip(imports,[f,d,r]):
  if src.count(text)!=1 or text in a: raise ValueError('Adapter import mismatch')
 a='\n'.join(imports)+'\n'+a
 # Extract source additions, not independently rewritten implementations.
 draw='function drawWithProbe(...args){'
 assert base.count(draw)==1
 fc_mode=between(f,draw,'streetCanyon?.setMode(args[5]);')
 dv_mode=between(d,draw,'streetCanyon?.setMode(args[5]);')
 assert fc_mode=='ferryCabinLookdev?.setMode(args[5]);'
 assert dv_mode=='duskShaft?.setMode(args[5]);'
 a=once(a,draw,draw+fc_mode+dv_mode)
 # Ferry lifecycle and upstream ownership checks.
 left='const ferryCabinRequested='
 right='const ferryPassengers=await buildF07Passengers'
 a=once(a,right,left+between(f,left,right)+right)
 old='ferry.vessel.updateMatrixWorld(true);terminals?.setProgress(t);return pose}'
 new='ferry.vessel.updateMatrixWorld(true);ferryCabinLookdev?.update();terminals?.setProgress(t);return pose}'
 assert f.count(new)==1
 a=once(a,old,new)
 for name in ('setFerryUpholstery','setFerrySkylight','setFerryMuseum','setFerryRing'):
  hook=name+':on=>{'
  assert f.count(hook+'blockCabinUpstream();')==1
  a=once(a,hook,hook+'blockCabinUpstream();')
 # Dusk relative source field, strictly optional and only denoised V85.
 left='const duskShaftRequested='
 right='if(R.physicalLighting30){'
 a=once(a,right,left+between(d,left,right)+right)
 # Reflection review registration; exact receiver pin + existing mutual-hide.
 left='let reflectionV89=null;'
 a=once(a,API,left+between(r,left,API)+API)
 # The source candidate APIs prepend disjoint named exports to the same API.
 # Each is taken verbatim up to the original first property.
 first='ferryUpholsteryAudit:'
 fields=[between(f,API,first),between(d,API,first),between(r,API,first)]
 a=once(a,API,API+''.join(fields))
 # Avoid uninstrumented third-camera explicit captures while R2 is installed;
 # captures take place first, followed by profiling or optimization.
 a=once(a,"function capturePeacePlanar(){","function capturePeacePlanar(){if(reflectionV89)throw Error('Dispose R2 before explicit PRP1 planar capture');")
 a=once(a,"function captureCabinLookdev(deck='upper'){","function captureCabinLookdev(deck='upper'){if(reflectionV89)throw Error('Dispose R2 before explicit FCV1 cube capture');")
 # Do not silently select any mode. Every candidate must be requested + enabled.
 for s in ("query.get('peacePlanar')==='review'","query.get('duskShaft')==='review'","query.get('ferryCabin')==='review'","query.get('reflection89')!=='review'"):
  if a.count(s)<1: raise ValueError('Missing explicit candidate query')
 for s in ('preparePeacePlanar','prepareCabinLookdev','prepareReflectionV89','setDuskShaft','blockCabinUpstream','applyPeacePlanarScope'):
  if a.count(s)<2: raise ValueError(f'Missing candidate lifecycle: {s}')
 html=once(html,BASE+'.js',OUT+'.js')
 (root/(OUT+'.js')).write_text(a)
 (root/(OUT+'.html')).write_text(html)
 print('one-boot environment lab',hashlib.sha256(a.encode()).hexdigest(),len(a.encode()))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);args=p.parse_args();compose(args.root)
