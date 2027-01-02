from pathlib import Path
import hashlib
assert hashlib.sha256(Path('private/insert.glb').read_bytes()).hexdigest()=='2f62b2ba0ea8a0ee21a8d8c46cc36f44fc078af428b579cbb8303b6098e5c6dd'
s=Path('native-pack.py').read_text().split("with ZipFile(p/'PalaceP2-source.zip'")[0]
s=s.replace('PalaceP2-overlay','PalaceP3-overlay').replace('palace-p2','palace-p3').replace('palace-p3/insert.glb','palace-p2/insert.glb').replace('NATIVE.md','SECTION.md')
exec(s)
