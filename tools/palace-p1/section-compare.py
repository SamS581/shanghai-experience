from pathlib import Path
s=Path('compare.py').read_text().replace('P2','P3').replace('2x5','2x6').replace('P3test-final.log','P3test.log')
s=s.replace('assert A[',"""assert len(A['views'])==6 and len(B['views'])==8
assert B['native']['bay']['oldTriangles']==10904
assert A[""")
exec(s)
