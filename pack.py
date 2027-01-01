"""Bundle the release into one offline HTML file after npm run build."""
from pathlib import Path
src=Path('index.html').read_text()
js=Path('dist/tour.js').read_text().replace('</script','<\\/script')
notice=Path('node_modules/three/LICENSE').read_text()+'\n'+Path('reference/LICENSE.md').read_text()+'\nMap database: https://github.com/SamS581/shanghai-experience/blob/main/reference/bund-frame.json'
Path('dist/Shanghai-Dusk-to-Neon.html').write_text(src.replace('<script src="dist/tour.js"></script>',f'<!--{notice}-->\n<script>{js}</script>'))
