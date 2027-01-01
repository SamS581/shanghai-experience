"""Extract and subset locally installed OFL Noto Serif CJK SC for authored glyph meshes only.
The font binary is a local scratch input, never a Git or deliverable file.
"""
from pathlib import Path
from fontTools.ttLib import TTCollection
from fontTools import subset
import sys
src='/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc'
out=Path(sys.argv[1]);out.parent.mkdir(parents=True,exist_ok=True)
font=TTCollection(src).fonts[2]
assert font['name'].getDebugName(1)=='Noto Serif CJK SC'
s=subset.Subsetter();s.populate(text='Fairmont 和平饭店');s.subset(font);font.save(out)
