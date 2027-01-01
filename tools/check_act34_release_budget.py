#!/usr/bin/env python3
"""Fail closed on actual full-scene report, not proxy/isolated measurements."""
import argparse, json, math
from pathlib import Path
CAPS={'triangles':1_000_000,'calls':250,'coldDeclaredBytes':12*1024**2,'estimatedTextureBytes':300*1024**2}
def evaluate(report):
    issues=[]
    def require(name, value, cap):
        if not isinstance(value,(int,float)) or isinstance(value,bool) or not math.isfinite(value) or value<0:
            issues.append({'gate':name,'status':'missing or invalid','value':value,'cap':cap})
        elif value>cap:
            issues.append({'gate':name,'status':'over budget','value':value,'cap':cap,'ratio':round(value/cap,3)})
    if report.get('nativeOnly') is not False or report.get('scope')!='all':
        issues.append({'gate':'full-scene scope','status':'not qualified'})
    frames=report.get('frames') or []
    if not frames: issues.append({'gate':'actual rendered frames','status':'missing'})
    for i,frame in enumerate(frames):
        v=frame.get('view') or {}; name=f"{i}:{v.get('name','?')}/{v.get('mode','?')}"
        for key in ('triangles','calls'): require(name+'/'+key,v.get(key),CAPS[key])
    for key in ('errors','failed','external'):
        if key not in report or report[key]: issues.append({'gate':key,'status':'nonempty or missing'})
    require('cold HTTP declared bytes',report.get('httpTransferDeclaredBytes'),CAPS['coldDeclaredBytes'])
    # Entire scene inventory is an upper-bound reference estimate including
    # hidden assets, not a precise GPU allocation. A texture-sharing subsystem
    # estimate covers only the participating pool and cannot substitute for it.
    inventory=report.get('resourceBudget') or {}
    require('full referenced texture inventory (conservative)',inventory.get('estimatedReferencedTextureBytes'),CAPS['estimatedTextureBytes'])
    required={('nanjingStart','dusk'),('nanjingMid','dusk'),('nanjingMid','day')}
    observed={(f.get('view',{}).get('name'),f.get('view',{}).get('mode')) for f in frames}
    if not required.issubset(observed):
        issues.append({'gate':'required baseline actual frames','status':'missing','frames':sorted(required-observed)})
    return {'qualifiedForRelease':False,'eligibleForHardwareAndVisualReview':not issues,'issues':issues,
        'limitations':['Declared uncompressed HTTP response lengths are a local cold-load estimate.','Whole-scene referenced texture inventory includes hidden assets and duplicates; this is a conservative flag, not allocated VRAM.','No hardware timing, visual approval, complete route or four-mood proof is inferred.']}
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__); parser.add_argument('report',type=Path); parser.add_argument('--json',type=Path)
    args=parser.parse_args(); result=evaluate(json.loads(args.report.read_text()))
    output=json.dumps(result,indent=2); print(output)
    if args.json: args.json.write_text(output+'\n')
    raise SystemExit(0 if result['eligibleForHardwareAndVisualReview'] else 1)
