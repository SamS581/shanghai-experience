"""Make an owner-private offline diagnostic. The GLB contains user-photo derivatives.
Do not commit either the source asset or the packed output to public Git.
"""
import argparse,base64,json
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('glb',type=Path);ap.add_argument('destination',type=Path);ap.add_argument('--context',action='store_true');ap.add_argument('--citi-panel',type=Path);ap.add_argument('--night-panels',type=Path);ap.add_argument('--planting',type=Path);ap.add_argument('--river-heroes',action='store_true');ap.add_argument('--atmosphere',action='store_true');a=ap.parse_args()
html=Path('pudong-preview.html').read_text();js=Path('dist/pudong-preview.js').read_text();uri='data:model/gltf-binary;base64,'+base64.b64encode(a.glb.read_bytes()).decode('ascii');old='<script src="dist/pudong-preview.js" type="module"></script>';assert old in html
panel=';window.PUDONG_CITI_ATLAS_URL='+json.dumps('data:image/jpeg;base64,'+base64.b64encode(a.citi_panel.read_bytes()).decode('ascii')) if a.citi_panel else ''
panel+=(';window.PUDONG_NIGHT_PANELS_URL='+json.dumps('data:image/jpeg;base64,'+base64.b64encode(a.night_panels.read_bytes()).decode('ascii'))) if a.night_panels else ''
panel+=(';window.PUDONG_BANK_PLANTING_URL='+json.dumps('data:application/json;base64,'+base64.b64encode(a.planting.read_bytes()).decode('ascii'))) if a.planting else ''
panel+=';window.PUDONG_RIVER_HEROES='+json.dumps(a.river_heroes)+';window.PUDONG_ATMOSPHERE='+json.dumps(a.atmosphere)
html=html.replace(old,'<script>window.PUDONG_PRIVATE_GLB_URL='+json.dumps(uri)+';window.PUDONG_CONTEXT_TRIAL='+json.dumps(a.context)+panel+'</script><script type="module">'+js.replace('</script','<\\/script')+'</script>');a.destination.write_text(html)
