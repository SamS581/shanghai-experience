#!/usr/bin/env python3
"""Build a metric reference for the Bund and ferry, separate from the authored tour.

Input: previous public ODbL map extract (exact pinned commit in docs). No photos.
This is a calibration and geometry source, not a fully surveyed route or renderer.
"""
import argparse, hashlib, json, math
from pathlib import Path

ORIGIN=(31.23970,121.48613)
N=111125.0
E=111320.0*math.cos(math.radians(ORIGIN[0]))
# OSM nodes are terminal reference points, NOT surveyed vessel berths.
PIERS={'jinling':(31.2346608,121.4889614,530696825,9),
       'dongchang':(31.2319107,121.4986053,530695728,13)}
# Last node of OSM East Nanjing Road pedestrian way 177993351 toward the river.
NANJING=(31.2408932,121.4853085)
HERO={'40778038':'Oriental Pearl Tower','10691100':'Shanghai World Financial Center',
      '165792123':'Shanghai Tower','376075961':'Jin Mao Tower'}

def project(lat,lon): return [(lon-ORIGIN[1])*E,(ORIGIN[0]-lat)*N]
def interpolate(rows,z):
    if not rows[0][0]<=z<=rows[-1][0]: raise ValueError(f'Outside shoreline calibration: {z}')
    for a,b in zip(rows,rows[1:]):
        if a[0]<=z<=b[0]:
            t=(z-a[0])/(b[0]-a[0]); return [a[i]+t*(b[i]-a[i]) for i in [1,2]]
    raise ValueError('Invalid shoreline')
def center(ring): return [sum(p[i] for p in ring)/len(ring) for i in (0,1)]
def distance(a,b): return math.hypot(a[0]-b[0],a[1]-b[1])
def bearing(a,b): return (math.degrees(math.atan2(b[0]-a[0],-(b[1]-a[1])))+360)%360

def build_map(source):
    d=json.loads(source)
    if tuple(d['origin'])!=ORIGIN: raise ValueError('Unexpected map origin')
    p={k:dict(en=project(lat,lon),lat=lat,lon=lon,osmNode=id,osmVersion=v) for k,(lat,lon,id,v) in PIERS.items()}
    nx,nz=project(*NANJING)
    # 3 m landward of mapped river edge is a proposed eye station, not an actual surveyed point.
    ax=interpolate(d['shoreline'],nz)[0]-3
    anchor=[ax,nz]
    # South-facing authored route has x west and z north; this is a rotation, not a reflection.
    # Place reference anchor at authored route s=320.
    to_scene=lambda en: [anchor[0]-en[0],-320-(en[1]-anchor[1])]
    context=[]
    for bank in ('west','east'):
        for b in d[bank]:
            c=center(b['ring']); context.append(dict(id=b['id'],name=b['name'],bank=bank,ring=b['ring'],height=b['height'],heightSource=b['heightSource'],center=c,sceneCenter=to_scene(c)))
    heroes=[]
    for b in context:
        if b['id'] not in HERO: continue
        # Pearl axis should come from independent observed landmark geometry, not podium centroid.
        c=b['center']
        if b['id']=='40778038': c=[883.4889083593732,-251.6992518569958]
        if b['id']=='10691100': c=[1647.0633197205877,341.4848492851639]
        if b['id']=='165792123': c=[1449.2581495901632,453.854439966249]
        if b['id']=='376075961': c=[1520.4867706260507,269.6925888964793]
        heroes.append(dict(id=b['id'],name=HERO[b['id']],roofOrAxisXZ=c,footprintCenter=b['center'],publishedOrMappedHeight=b['height'],heightSource=b['heightSource'],sceneXZ=to_scene(c)))
    stations={'reveal':anchor,'south_walk': [interpolate(d['shoreline'],nz+150)[0]-3,nz+150],
              'jinling_terminal':p['jinling']['en'],'dongchang_terminal':p['dongchang']['en']}
    a,b=p['jinling']['en'],p['dongchang']['en']; stations['ferry_midpoint']=[(a[i]+b[i])*.5 for i in (0,1)]
    views={name:[dict(id=h['id'],bearingDeg=round(bearing(pos,h['roofOrAxisXZ']),3),distanceM=round(distance(pos,h['roofOrAxisXZ']),3)) for h in heroes] for name,pos in stations.items()}
    return dict(schema=1,crs='local equirectangular metres: east, south',origin=ORIGIN,sourceSha256=hashlib.sha256(source).hexdigest(),
        mapLicense='OpenStreetMap contributors, ODbL 1.0; https://www.openstreetmap.org/copyright',shoreline=d['shoreline'],
        frame=dict(anchorEN=anchor,anchorSceneXZ=[0,-320],axis='scene x = west; scene z = north'),
        nanjingPedestrianEndEN=[nx,nz],piers=p,context=context,heroes=heroes,stations=stations,stationViews=views,
        crossing=dict(straightTerminalDistanceM=distance(a,b),bearingDeg=bearing(a,b),durationAuthoredS=82,averageCompressedSpeedMps=distance(a,b)/82,reportedRealJourneyS=600,
                      limitation='Terminal-to-terminal chord, not final navigation route or physical service speed. Actual docking requires separate berth survey.'),
        revealToJinlingChordM=distance(anchor,a),limitations=['OSM footprints and estimated heights are not detailed facades.','Hero axes are historical public numeric calibration, not surveyed bases; verify with fresh holdouts.','Do not stretch or shrink geographic space to fit authored route.','Local grade is unknown; camera is 1.65 m above separately modeled support.'])

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('map',type=Path); ap.add_argument('output',type=Path); args=ap.parse_args()
    model=build_map(args.map.read_bytes()); args.output.parent.mkdir(exist_ok=True,parents=True)
    args.output.write_text(json.dumps(model,ensure_ascii=False,separators=(',',':'))+'\n')
    print(json.dumps({k:model[k] for k in ('frame','crossing','revealToJinlingChordM','stationViews')},indent=2))
if __name__=='__main__': main()
