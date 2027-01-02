"""Matched cached-reflection water draws. One rebuild per R6 draw."""
from pathlib import Path
s=Path(__file__).with_name('review.py').read_text().split(' for mode,station')[0]
exec(s+'''
 rec=p.evaluate(Path(__file__).with_name("benchmark.js").read_text())
 assert not audit["errors"] and not rec["glError"]
 (out/"cost.json").write_text(json.dumps(rec,indent=2))
 print(rec,flush=True)
 b.close()
srv.shutdown()
''')
