"""Image-space evidence only; not a vessel survey or route model."""
import json, math, sys
from pathlib import Path
from statistics import median
# Manual landmarks on The Paper #859 1024x683. These do not identify
# any person, nor use their body as a measuring scale.
OBS={
 "sourceSize":[1024,683],
 "mapPlane":[[326,230],[688,227],[689,519],[326,519]],
 # approximate endpoints on clearly visible straight top handrail segment
 "railLeft":[[89,268],[253,397]],
 "railRight":[[757,411],[897,306]],
 "ceilingLeft":[[0,16],[355,226]],
 "ceilingRight":[[1023,28],[668,226]],
 "landmarkErrorPx":5,
}
def extent(a,b): return math.hypot(b[0]-a[0],b[1]-a[1])
def slope(a,b): return abs((b[1]-a[1])/(b[0]-a[0]))
def slope_interval(a,b,e):
 dx,dy=abs(b[0]-a[0]),abs(b[1]-a[1])
 return ((dy-2*e)/(dx+2*e),(dy+2*e)/(dx-2*e))
def intersect(a,b,c,d):
 x1,y1=a;x2,y2=b;x3,y3=c;x4,y4=d
 den=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4)
 t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/den
 return (x1+t*(x2-x1),y1+t*(y2-y1))
def report():
 p=OBS["mapPlane"]; e=OBS["landmarkErrorPx"]
 width=median([extent(p[0],p[1]),extent(p[3],p[2])]);height=median([extent(p[0],p[3]),extent(p[1],p[2])])
 ratio=width/height
 li=slope_interval(*OBS["railLeft"],e);ri=slope_interval(*OBS["railRight"],e)
 # Enclosing visible projection range, plus weak near-frontal
 # assumption. Real stair can be oblique or turn above ceiling.
 s0,s1=min(li[0],ri[0]),max(li[1],ri[1])
 # These chosen hypotheses form a sensitivity illustration ONLY.
 ceiling=[2.20,2.60];rise=[2.50,3.00]
 mapW=[(width-2*e)/(height+2*e)*ceiling[0],(width+2*e)/(height-2*e)*ceiling[1]]
 run=[rise[0]/s1,rise[1]/s0]
 term=[mapW[0]/2+run[0],mapW[1]/2+run[1]]
 # Existing interpreted model clearance, not measured physical landings
 halfBeam=5.22;body=.20;landing=.8
 centralX=ratio*2.44/2;centralSlope=median([slope(*OBS["railLeft"]),slope(*OBS["railRight"])])
 straightX=centralX+2.72/centralSlope
 return {"observations":OBS,"mapWidthPixels":width,"mapHeightPixels":height,
 "mapWidthHeightRatio":ratio,"perspectiveLongitudinalVP":intersect(*OBS["ceilingLeft"],*OBS["ceilingRight"]),
 "railProjectedSlope":[slope(*OBS["railLeft"]),slope(*OBS["railRight"])],
 "railProjectedSlopeIntervals":[li,ri],
 "illustrativeAssumedCeilingM":ceiling,"illustrativeAssumedRiseM":rise,
 "illustrativeMapWidthM":mapW,"illustrativeStraightRunM":run,"illustrativeEndCenterAbsXM":term,
 "illustrativeMedianEndCenterAbsXM":straightX,"nativeUpperHalfBeamM":halfBeam,
 "nativeBodyMarginM":body,"illustrativeLandingWidthM":landing,
 "maxStraightEndCenterWithLandingM":halfBeam-body-landing,
 "centralHypothesisOutboardLandingM":halfBeam-body-straightX,
 "allowNativeRouteMutation":False,"reason":"Upper stair termination, direction change and clear landing not independently observed; perspective values cannot resolve full 3D route."}
if __name__=="__main__":
 r=report()
 assert 1.20<r["mapWidthHeightRatio"]<1.30
 assert r["illustrativeEndCenterAbsXM"][0]<r["maxStraightEndCenterWithLandingM"]<r["illustrativeEndCenterAbsXM"][1]
 assert r["centralHypothesisOutboardLandingM"]<.8
 print(json.dumps(r,indent=2))
