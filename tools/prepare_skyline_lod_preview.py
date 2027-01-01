#!/usr/bin/env python3
"""Pin the exact scoped east preview and expose internal material pairs only for LOD review."""
import pathlib,hashlib,argparse
p=argparse.ArgumentParser();p.add_argument('--source',type=pathlib.Path,default=pathlib.Path('pudong-preview-v31.js'));p.add_argument('--out',type=pathlib.Path,default=pathlib.Path('skyline-lod-preview-exact.js'));a=p.parse_args()
b=a.source.read_bytes();assert hashlib.sha256(b).hexdigest()=='09afbd850c2147ab69bf456bb8f58695e44ccb222e9d922a9c4b213b7ec96ee3'
a.out.write_bytes(b+b'\nwindow.skylineLODInternal={g,materialPairs};\n')
