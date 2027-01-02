"""Shared localhost-only review server, static app as primary entry."""
from contextlib import contextmanager
from functools import partial
from pathlib import Path
import http.server, threading
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args): pass
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.wasm':'application/wasm','.js':'text/javascript','.glb':'model/gltf-binary','.ktx2':'image/ktx2'}
@contextmanager
def app_server():
    root=Path('dist/app').resolve()
    if not (root/'index.html').is_file(): raise FileNotFoundError('Run npm run build first')
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(root)))
    t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
    try: yield f'http://127.0.0.1:{server.server_port}/'
    finally: server.shutdown();server.server_close();t.join()
