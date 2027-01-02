"""Pack deterministic source-native FCV1 visibility fields. No source pixels."""
import argparse,json,zlib,base64,hashlib
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('directory',type=Path);p.add_argument('output',type=Path);a=p.parse_args()
r={"format":"FCV1 source native geometric directional view factor v1","dims":[19,41,5,2,6],"fieldHeight":2460,"xRange":[-4.5,4.5],"zRange":[-10,10],"levelY":[[-2.60,-2.02,-1.43,-.84,-.25],[.12,.70,1.28,1.86,2.44]],"axisOrder":["+X","-X","+Z","-Z","+Y","-Y"],"channelOrder":["exteriorSky","exteriorLower","interiorAlbedoWeightedBounce","distanceWeightedVisibility"],"directionsPerVoxel":128,"weights":"Fibonacci uniform sphere, local-axis cosine weight; 26mm ray epsilon; opaque native triangle BVH; 0.85m contact distance","sourcePin":"V89 source F04/F06 + FC1, FRo1, FR1 active; FM1 separately on/off","fields":{}}
for n in ['off','on']:
 b=(a.directory/('field-'+n+'.bin')).read_bytes();s=json.loads((a.directory/('native-'+n+'.json')).read_text());assert len(b)==186960;r['fields'][n]={'sha256':hashlib.sha256(b).hexdigest(),'byteLength':len(b),'triangles':s['triangles'],'sourceGeometrySHA256':s['sourceGeometrySHA256'],'encoding':'zlib-deflate-base64','base64':base64.b64encode(zlib.compress(b,9)).decode()}
a.output.write_text(json.dumps(r,separators=(',',':'))+'\n')
