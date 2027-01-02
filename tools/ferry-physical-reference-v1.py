"""Reference image-space gasket evidence; no original photograph pixels emitted.
Exact source hashes are required for measurements. No image fetch is performed.
"""
import argparse,hashlib,json
from pathlib import Path
from statistics import median
from PIL import Image
SOURCES={
 'above08': {'size':[1672,941],'sha256':'af482e4ddcadf6febb719af71a6478f3a19fa29e5aa1f20215fab3fa70ca1adc','scaledSize':[840,473],'samples':[[80,392],[100,394],[125,398],[155,402],[250,412],[310,418]],'darkThresholdMeanRGB':40},
 'above09': {'size':[1672,941],'sha256':'6f3af42259fce800c7e0b1f050ca8cb7275bf36c401d62591f084d5aa3e352a4','scaledSize':[840,473],'samples':[[580,86],[650,94],[700,99]],'darkThresholdMeanRGB':120}}
p=argparse.ArgumentParser();p.add_argument('image_dir',type=Path);args=p.parse_args();out={}
for name,s in SOURCES.items():
 path=args.image_dir/(name+'.img');b=path.read_bytes();assert hashlib.sha256(b).hexdigest()==s['sha256'];im=Image.open(path).convert('RGB');assert list(im.size)==s['size'];rows=[]
 for x,y in s['samples']:
  X=round(x*im.width/s['scaledSize'][0]);Y=round(y*im.height/s['scaledSize'][1]);dark=[]
  for yy in range(Y-13,Y+14):
   i=median([sum(im.getpixel((xx,yy)))/3 for xx in range(X-2,X+3)])
   if i<s['darkThresholdMeanRGB']:dark.append(yy)
  assert dark and dark==list(range(min(dark),max(dark)+1));rows.append({'imageCenterPx':[X,Y],'darkVerticalBandPx':len(dark)})
 out[name]={'source':s,'samples':rows,'medianDarkVerticalBandPx':median([r['darkVerticalBandPx'] for r in rows])}
print(json.dumps({'measurements':out,'limitations':'Uncalibrated image-space vertical dark-band sample, not perpendicular rectification or measured physical gasket width. Source dark gasket visibly narrow, pale broad casing and ledge distinct. No photos or pixel patches included.'},indent=2))
