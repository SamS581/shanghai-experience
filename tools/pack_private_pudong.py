"""Make an owner-private offline diagnostic. The GLB contains user-photo derivatives.
Do not commit either the source asset or the packed output to public Git.
"""
import argparse,base64,json
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('glb',type=Path);ap.add_argument('destination',type=Path);ap.add_argument('--context',action='store_true');a=ap.parse_args()
html=Path('pudong-preview.html').read_text();js=Path('dist/pudong-preview.js').read_text();uri='data:model/gltf-binary;base64,'+base64.b64encode(a.glb.read_bytes()).decode('ascii');old='<script src="dist/pudong-preview.js" type="module"></script>';assert old in html
html=html.replace(old,'<script>window.PUDONG_PRIVATE_GLB_URL='+json.dumps(uri)+';window.PUDONG_CONTEXT_TRIAL='+json.dumps(a.context)+'</script><script type="module">'+js.replace('</script','<\\/script')+'</script>');a.destination.write_text(html)
