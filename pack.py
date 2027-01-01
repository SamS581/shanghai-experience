"""Bundle the release into one offline HTML file after npm run build."""
from pathlib import Path
src=Path('index.html').read_text()
js=Path('dist/tour.js').read_text().replace('</script','<\\/script')
notice=Path('node_modules/three/LICENSE').read_text()
Path('dist/Shanghai-Dusk-to-Neon.html').write_text(src.replace('<script src="dist/tour.js"></script>',f'<!--{notice}-->\n<script>{js}</script>'))
