"""Produce simplified native lettering contours from locally installed OFL fonts.
Font binaries never stored in git. Geometry is typeset text, not copied brand artwork.
"""
from pathlib import Path
import math,json
from fontTools.ttLib import TTFont,TTCollection
from fontTools.pens.basePen import BasePen
class FlattenPen(BasePen):
    def __init__(self,gs):super().__init__(gs);self.contours=[];self.cur=[];self.last=(0,0)
    def _moveTo(self,p):
        if self.cur:self.contours.append(self.cur)
        self.cur=[p];self.last=p
    def _lineTo(self,p):self.cur.append(p);self.last=p
    def _curveToOne(self,p1,p2,p3):
        p0=self.last
        for j in range(1,7):
            t=j/6;u=1-t;self.cur.append(tuple(u*u*u*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t*t*t*p3[k] for k in (0,1)))
        self.last=p3
    def _qCurveToOne(self,p1,p2):
        p0=self.last
        for j in range(1,6):
            t=j/5;u=1-t;self.cur.append(tuple(u*u*p0[k]+2*u*t*p1[k]+t*t*p2[k] for k in (0,1)))
        self.last=p2
    def _closePath(self):
        if len(self.cur)>=3:self.contours.append(self.cur)
        self.cur=[]
    def _endPath(self):self._closePath()
def contains(poly,p):
    x,y=p;inside=False
    for i,(a,b) in enumerate(zip(poly,poly[1:]+poly[:1])):
        if (a[1]>y)!=(b[1]>y):
            if x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:inside=not inside
    return inside
def area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def phrase(font,text,extra=0):
    gs=font.getGlyphSet();cm=font.getBestCmap();shapes=[];offset=0
    for c in text:
        glyph=cm[ord(c)];pen=FlattenPen(gs);gs[glyph].draw(pen)
        cs=[]
        for poly in pen.contours:
            p=[(x+offset,y) for x,y in poly]
            p=[a for i,a in enumerate(p) if i==0 or math.dist(a,p[i-1])>.05]
            if len(p)>2 and abs(area(p))>1:cs.append(p)
        parents=[]
        for i,p in enumerate(cs):
            cand=[j for j,q in enumerate(cs) if j!=i and abs(area(q))>abs(area(p)) and contains(q,p[0])]
            parents.append(min(cand,key=lambda j:abs(area(cs[j]))) if cand else None)
        def depth(i):
            d=0
            while parents[i] is not None:d+=1;i=parents[i]
            return d
        for i,p in enumerate(cs):
            if depth(i)%2==0:shapes.append(dict(outer=p,holes=[q for j,q in enumerate(cs) if parents[j]==i and depth(j)%2==1]))
        offset+=gs[glyph].width+extra
    allpts=[p for sh in shapes for q in [sh['outer']]+sh['holes'] for p in q];x0=min(x for x,y in allpts);x1=max(x for x,y in allpts);y0=min(y for x,y in allpts);y1=max(y for x,y in allpts)
    def normalize(q):return [[round((x-x0)/(x1-x0)-.5,6),round((y-y0)/(y1-y0)-.5,6)] for x,y in q]
    return [dict(outer=normalize(sh['outer']),holes=[normalize(q) for q in sh['holes']]) for sh in shapes]
latin=TTFont('/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf')
cjk=TTCollection('/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc').fonts[2]
assert cjk['name'].getDebugName(1)=='Noto Serif CJK SC'
output=dict(license='Liberation Serif and Noto Serif CJK SC OFL; rendered glyph contours for authored site text',english=phrase(latin,'PEACE HOTEL',extra=8),chinese=phrase(cjk,'和平饭店',extra=125))
Path('reference/peace-hr2-glyphs.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
