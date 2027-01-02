"""Private deterministic review/source runtime checkpoint; never commit the ZIP.
Pack a restored review worktree, excluding dependency caches and test proofs.
The restore action verifies all bytes and fails closed before touching output.
"""
import argparse, hashlib, json, os, pathlib, tempfile, zipfile
P=pathlib.Path
EXCLUDED={'.git','.codex','.aws','node_modules','private-review','__pycache__','.pytest_cache'}
MANIFEST='CHECKPOINT-FILES.json'
def sha(b):return hashlib.sha256(b).hexdigest()
def safe(name):
    p=pathlib.PurePosixPath(name)
    return bool(p.parts) and not p.is_absolute() and '..' not in p.parts and not any(x in EXCLUDED for x in p.parts)
def pack(root,out,revision,exclude_top=(),only_top=()):
    assert not out.is_relative_to(root)
    rows=[]
    exclude_top=set(exclude_top);only_top=set(only_top)
    for name in exclude_top|only_top:
        if len(pathlib.PurePosixPath(name).parts)!=1 or not safe(name):raise ValueError('invalid root partition: '+name)
    if exclude_top & only_top:raise ValueError('overlapping root partition')
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
        def add(name,data):
            info=zipfile.ZipInfo(name,date_time=(2020,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
            z.writestr(info,data,compresslevel=5)
        for f in sorted(root.rglob('*')):
            name=f.relative_to(root).as_posix()
            if not safe(name) or not f.is_file() or f.is_symlink() or name==MANIFEST:continue
            top=pathlib.PurePosixPath(name).parts[0]
            if top in exclude_top or (only_top and top not in only_top):continue
            data=f.read_bytes();rows.append({'path':name,'bytes':len(data),'sha256':sha(data)});add(name,data)
        report={'schema':1,'rootRevision':revision,'purpose':'Private byte-exact optional review worktree, not release or original photo archive','partition':{'excludeTop':sorted(exclude_top),'onlyTop':sorted(only_top)},'files':rows}
        add(MANIFEST,json.dumps(report,indent=2).encode())
    verify(out,None)
    return {'archive':out.name,'bytes':out.stat().st_size,'sha256':sha(out.read_bytes()),'rootRevision':revision,'files':rows}
def verify(src,dest):
    with zipfile.ZipFile(src) as z:
        manifest=json.loads(z.read(MANIFEST))
        rows=manifest['files'];names=[i.filename for i in z.infolist()]
        expected=[r['path'] for r in rows]
        if len(set(names))!=len(names) or len(set(expected))!=len(expected) or set(names)!=set(expected)|{MANIFEST}:
            raise ValueError('unexpected or duplicate archive entries')
        for r in rows:
            name=r['path']
            if not safe(name):raise ValueError(name)
            data=z.read(name)
            if len(data)!=r['bytes'] or sha(data)!=r['sha256']:raise ValueError('invalid archive payload: '+name)
            if dest is not None:
                p=dest/name
                if p.exists() and (not p.is_file() or sha(p.read_bytes())!=r['sha256']):raise ValueError('conflict: '+name)
                for parent in [p,*p.parents]:
                    if parent.is_symlink():raise ValueError('symlink output: '+str(parent))
        if dest is not None:
            for r in rows:
                p=dest/r['path'];p.parent.mkdir(parents=True,exist_ok=True)
                if not p.exists():p.write_bytes(z.read(r['path']))
        return {'files':len(rows),'rootRevision':manifest['rootRevision']}
if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('mode',choices=['pack','verify','restore']);a.add_argument('archive',type=P)
    a.add_argument('--exclude-top',action='append',default=[]);a.add_argument('--only-top',action='append',default=[]);a.add_argument('--root',type=P);a.add_argument('--revision');a.add_argument('--manifest',type=P);a.add_argument('--sha256')
    args=a.parse_args();archive=args.archive.resolve()
    if args.mode=='pack':
        if not (args.root and args.revision and args.manifest):a.error('pack requires --root, --revision and --manifest')
        result=pack(args.root.resolve(),archive,args.revision,args.exclude_top,args.only_top);args.manifest.write_text(json.dumps(result,indent=2))
        print(json.dumps({k:v if k!='files' else len(v) for k,v in result.items()}))
    else:
        if not args.sha256 or sha(archive.read_bytes())!=args.sha256:raise ValueError('provide matching external checkpoint SHA256')
        if args.mode=='restore' and not args.root:a.error('restore requires --root')
        print(json.dumps(verify(archive,args.root.resolve() if args.mode=='restore' else None)))
